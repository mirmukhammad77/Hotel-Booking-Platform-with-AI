import {Injectable} from '@nestjs/common';
import {Prisma} from '../../generated/prisma/client.ts';
import {PrismaService} from '../prisma/prisma.service.ts';
import {HotelSort, QueryHotelDto} from './dtos/query-hotel.dto.ts';
import {HotelRoomFilterDto} from './dtos/hotel-room-filter.dto.ts';

type AvailableRoom = {
    id: string;
    hotelId: string;
    availableUnits: number;
};

const sortOrders: Record<HotelSort, Prisma.Sql> = {
    [HotelSort.Newest]: Prisma.sql`h."createdAt" DESC`,
    [HotelSort.PriceAsc]: Prisma.sql`MIN(ar."nightlyPriceMinor") ASC`,
    [HotelSort.PriceDesc]: Prisma.sql`MIN(ar."nightlyPriceMinor") DESC`,
    [HotelSort.StarsAsc]: Prisma.sql`h.stars ASC`,
    [HotelSort.StarsDesc]: Prisma.sql`h.stars DESC`,
    [HotelSort.NameAsc]: Prisma.sql`h.name ASC`,
    [HotelSort.NameDesc]: Prisma.sql`h.name DESC`,
};

@Injectable()
export class HotelRepository{
    constructor(private prisma: PrismaService) {}

    create(data: Prisma.HotelUncheckedCreateInput) {
        return this.prisma.hotel.create({data});
    }

    findAll(query: QueryHotelDto) {
        return this.prisma.$transaction(async (tx) => {
            const rooms = this.matchingRooms(query);
            const [count] = await tx.$queryRaw<{total: number}[]>`
                ${rooms}
                SELECT COUNT(DISTINCT "hotelId")::integer AS total FROM available_rooms
            `;
            const matches = await tx.$queryRaw<{id: string}[]>`
                ${rooms}
                SELECT h.id
                FROM hotels h
                JOIN available_rooms ar ON ar."hotelId" = h.id
                GROUP BY h.id
                ORDER BY ${sortOrders[query.sort]}, h.id ASC
                LIMIT ${query.limit} OFFSET ${(query.page - 1) * query.limit}
            `;

            return {
                data: await this.loadHotels(tx, matches.map((hotel) => hotel.id), query),
                total: count.total,
            };
        }, {isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead});
    }

    findOne(id: string, query: HotelRoomFilterDto) {
        return this.prisma.$transaction(async (tx) => {
            const hotel = await tx.hotel.findUnique({where: {id}, select: {id: true}});
            if (!hotel) return null;

            const [result] = await this.loadHotels(tx, [id], query);
            return result;
        }, {isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead});
    }

    private async loadHotels(tx: Prisma.TransactionClient, ids: string[], query: HotelRoomFilterDto) {
        if (!ids.length) return [];

        const rooms = await tx.$queryRaw<AvailableRoom[]>`
            ${this.matchingRooms(query, ids)}
            SELECT id, "hotelId", "availableUnits" FROM available_rooms
        `;
        const availableUnits = new Map(rooms.map((room) => [room.id, room.availableUnits]));
        const hotels = await tx.hotel.findMany({
            where: {id: {in: ids}},
            include: {
                roomTypes: {
                    where: {id: {in: rooms.map((room) => room.id)}},
                    orderBy: [{nightlyPriceMinor: 'asc'}, {id: 'asc'}],
                },
            },
        });
        const hotelsById = new Map(hotels.map((hotel) => [hotel.id, hotel]));

        return ids.map((id) => {
            const hotel = hotelsById.get(id)!;
            return {
                ...hotel,
                minNightlyPriceMinor: hotel.roomTypes[0]?.nightlyPriceMinor ?? null,
                roomTypes: hotel.roomTypes.map((room) => ({
                    ...room,
                    availableUnits: availableUnits.get(room.id)!,
                })),
            };
        });
    }

    private matchingRooms(query: HotelRoomFilterDto & {city?: string; stars?: number}, hotelIds?: string[]) {
        const filters = [Prisma.sql`rt."totalUnits" > 0`];
        if (query.city !== undefined) filters.push(Prisma.sql`LOWER(h.city) = LOWER(${query.city})`);
        if (query.stars !== undefined) filters.push(Prisma.sql`h.stars = ${query.stars}`);
        if (query.guests !== undefined) filters.push(Prisma.sql`rt.capacity >= ${query.guests}`);
        if (query.minPriceMinor !== undefined) filters.push(Prisma.sql`rt."nightlyPriceMinor" >= ${query.minPriceMinor}`);
        if (query.maxPriceMinor !== undefined) filters.push(Prisma.sql`rt."nightlyPriceMinor" <= ${query.maxPriceMinor}`);
        if (hotelIds) filters.push(Prisma.sql`h.id IN (${Prisma.join(hotelIds.map((id) => Prisma.sql`${id}::uuid`))})`);

        // Clip reservations to the stay, then find peak simultaneous occupancy.
        // Grouping changes by date lets checkout and check-in share the same day.
        const reservedUnits = query.checkIn && query.checkOut ? Prisma.sql`(
            WITH reservations AS (
                SELECT b."checkIn", b."checkOut", b.units
                FROM bookings b
                WHERE b."roomTypeId" = rt.id
                  AND b."checkIn" < ${query.checkOut}::date
                  AND b."checkOut" > ${query.checkIn}::date
                  AND (b.status = 'confirmed' OR (b.status = 'pending' AND b."expiresAt" > CURRENT_TIMESTAMP))
            ), events AS (
                SELECT GREATEST("checkIn", ${query.checkIn}::date) AS day, units AS change FROM reservations
                UNION ALL
                SELECT LEAST("checkOut", ${query.checkOut}::date) AS day, -units AS change FROM reservations
            ), occupancy AS (
                SELECT SUM(SUM(change)) OVER (ORDER BY day) AS units FROM events GROUP BY day
            )
            SELECT COALESCE(MAX(units), 0)::integer FROM occupancy
        )` : Prisma.sql`0`;

        return Prisma.sql`
            WITH matching_rooms AS (
                SELECT rt.id, rt."hotelId", rt."nightlyPriceMinor",
                       (rt."totalUnits" - ${reservedUnits})::integer AS "availableUnits"
                FROM room_types rt
                JOIN hotels h ON h.id = rt."hotelId"
                WHERE ${Prisma.join(filters, ' AND ')}
            ), available_rooms AS (
                SELECT * FROM matching_rooms WHERE "availableUnits" > 0
            )
        `;
    }
}
