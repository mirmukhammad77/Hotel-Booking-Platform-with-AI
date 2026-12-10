import 'reflect-metadata';
import 'dotenv/config';
import {randomUUID} from 'node:crypto';
import {PrismaPg} from '@prisma/adapter-pg';
import {plainToInstance} from 'class-transformer';
import {PrismaClient} from '../src/generated/prisma/client.ts';
import type {Prisma} from '../src/generated/prisma/client.ts';
import {QueryHotelDto} from '../src/modules/hotels/dtos/query-hotel.dto.ts';
import {HotelRepository} from '../src/modules/hotels/hotel.repository.ts';
import {HotelService} from '../src/modules/hotels/hotel.service.ts';
import type {PrismaService} from '../src/modules/prisma/prisma.service.ts';

const prisma = new PrismaClient({
    adapter: new PrismaPg({connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 5000, options: '-c timezone=UTC'}),
});
const stay = {checkIn: '2035-01-10', checkOut: '2035-01-13'};

async function withCatalog(run: (fixture: Awaited<ReturnType<typeof createCatalog>>) => Promise<void>) {
    const rollback = new Error('Roll back catalog test fixtures');
    try {
        await prisma.$transaction(async (tx) => {
            await run(await createCatalog(tx));
            throw rollback;
        }, {timeout: 15000});
    } catch (error) {
        if (error !== rollback) throw error;
    }
}

async function createCatalog(tx: Prisma.TransactionClient) {
    const city = `Catalog test ${randomUUID()}`;
    const owner = await tx.user.create({data: {
        email: `${randomUUID()}@example.test`, password: 'test-fixture', username: 'Catalog test owner',
    }});
    const hotelData = {ownerId: owner.id, city, description: 'Test hotel', address: 'Test street',
        currency: 'UZS', timeZone: 'Asia/Tashkent', checkInTime: new Date('1970-01-01T14:00:00Z')};
    const roomData = {capacity: 2, areaSqm: 20, totalUnits: 2};
    const soldOut = await tx.hotel.create({data: {...hotelData, name: 'A Budget', stars: 2,
        roomTypes: {create: {...roomData, name: 'Standard', nightlyPriceMinor: 1000}},
    }, include: {roomTypes: true}});
    const available = await tx.hotel.create({data: {...hotelData, name: 'B Central', stars: 4,
        roomTypes: {create: [
            {...roomData, name: 'Standard', nightlyPriceMinor: 2000, totalUnits: 3},
            {...roomData, name: 'Family', nightlyPriceMinor: 5000, capacity: 4},
        ]},
    }, include: {roomTypes: true}});
    await tx.hotel.create({data: {...hotelData, name: 'C No rooms', stars: 3}});
    const premium = await tx.hotel.create({data: {...hotelData, name: 'D Premium', stars: 5,
        roomTypes: {create: {...roomData, name: 'Suite', nightlyPriceMinor: 9000, capacity: 4, totalUnits: 1}},
    }, include: {roomTypes: true}});
    const standard = available.roomTypes.find((room) => room.name === 'Standard')!;
    const family = available.roomTypes.find((room) => room.name === 'Family')!;
    const future = new Date(Date.now() + 15 * 60 * 1000);
    const past = new Date(Date.now() - 60 * 1000);
    const booking = {checkIn: new Date(stay.checkIn), checkOut: new Date(stay.checkOut), expiresAt: future};
    await tx.booking.createMany({data: [
        {...booking, roomTypeId: soldOut.roomTypes[0].id, units: 2, status: 'confirmed', expiresAt: past,
            checkIn: new Date('2035-01-09'), checkOut: new Date('2035-01-14')},
        {...booking, roomTypeId: standard.id, units: 2, status: 'confirmed', checkOut: new Date('2035-01-11')},
        {...booking, roomTypeId: standard.id, units: 2, status: 'confirmed', checkIn: new Date('2035-01-11')},
        {...booking, roomTypeId: family.id, units: 1, status: 'pending'},
        {...booking, roomTypeId: family.id, units: 2, status: 'cancelled'},
        {...booking, roomTypeId: family.id, units: 2, status: 'completed'},
        {...booking, roomTypeId: family.id, units: 2, status: 'expired'},
        {...booking, roomTypeId: family.id, units: 2, status: 'pending', expiresAt: past},
        {...booking, roomTypeId: family.id, units: 2, status: 'confirmed',
            checkIn: new Date('2035-01-08'), checkOut: new Date(stay.checkIn)},
        {...booking, roomTypeId: family.id, units: 2, status: 'confirmed',
            checkIn: new Date(stay.checkOut), checkOut: new Date('2035-01-15')},
        {...booking, roomTypeId: premium.roomTypes[0].id, units: 1, status: 'pending', expiresAt: past},
    ]});

    const repository = new HotelRepository({
        $transaction: (work: (client: Prisma.TransactionClient) => Promise<unknown>) => work(tx),
    } as unknown as PrismaService);
    return {service: new HotelService(repository), city, soldOut, available, premium};
}

describe('Hotel catalog database integration', () => {
    afterAll(async () => prisma.$disconnect());

    it('filters and paginates distinct hotels using matching room prices', async () => {
        await withCatalog(async ({service, city, available}) => {
            const result = await service.findAll(plainToInstance(QueryHotelDto, {
                city: city.toUpperCase(), sort: 'price_asc', page: 2, limit: 1,
            }));
            expect(result.meta).toEqual({page: 2, limit: 1, total: 3, totalPages: 3});
            expect(result.data.map((hotel) => hotel.id)).toEqual([available.id]);
            expect(result.data[0].minNightlyPriceMinor).toBe(2000);
            const empty = await service.findAll(plainToInstance(QueryHotelDto, {city, page: 10, limit: 1}));
            expect(empty.data).toEqual([]);
            expect(empty.meta.total).toBe(3);
        });
    });

    it('calculates peak occupancy across adjacent reservations and ignores inactive holds', async () => {
        await withCatalog(async ({service, city, available, premium}) => {
            const result = await service.findAll(plainToInstance(QueryHotelDto, {city, ...stay, sort: 'price_asc'}));
            expect(result.data.map((hotel) => hotel.id)).toEqual([available.id, premium.id]);
            expect(result.data[0].roomTypes.map((room) => [room.name, room.availableUnits])).toEqual([
                ['Standard', 1], ['Family', 1],
            ]);
            expect(result.data[1].roomTypes[0].availableUnits).toBe(1);
        });
    });

    it('applies guests and price limits to the same room type', async () => {
        await withCatalog(async ({service, city, available}) => {
            const result = await service.findAll(plainToInstance(QueryHotelDto, {
                city, ...stay, guests: 4, minPriceMinor: 3000, maxPriceMinor: 6000,
            }));
            expect(result.meta.total).toBe(1);
            expect(result.data[0].id).toBe(available.id);
            expect(result.data[0].minNightlyPriceMinor).toBe(5000);
            expect(result.data[0].roomTypes.map((room) => room.name)).toEqual(['Family']);
        });
    });

    it('filters stars and sorts prices in descending order', async () => {
        await withCatalog(async ({service, city, premium, available, soldOut}) => {
            const result = await service.findAll(plainToInstance(QueryHotelDto, {city, sort: 'price_desc'}));
            expect(result.data.map((hotel) => hotel.id)).toEqual([premium.id, available.id, soldOut.id]);
            const fiveStars = await service.findAll(plainToInstance(QueryHotelDto, {city, stars: 5}));
            expect(fiveStars.data.map((hotel) => hotel.id)).toEqual([premium.id]);
        });
    });

    it('returns hotel details even when no rooms match the dates', async () => {
        await withCatalog(async ({service, soldOut, available}) => {
            const hotel = await service.findOne(soldOut.id, stay);
            expect(hotel.id).toBe(soldOut.id);
            expect(hotel.roomTypes).toEqual([]);
            expect(hotel.minNightlyPriceMinor).toBeNull();
            const family = await service.findOne(available.id, {...stay, guests: 4});
            expect(family.roomTypes.map((room) => room.name)).toEqual(['Family']);
        });
    });
});
