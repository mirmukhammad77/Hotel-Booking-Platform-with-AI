import 'reflect-metadata';
import {ConflictException, NotFoundException} from '@nestjs/common';
import {plainToInstance} from 'class-transformer';
import {validate} from 'class-validator';
import {Prisma} from '../src/generated/prisma/client.ts';
import {CreateHotelDto} from '../src/modules/hotels/dtos/create-hotel.dto.ts';
import {HotelService} from '../src/modules/hotels/hotel.service.ts';
import type {HotelRepository} from '../src/modules/hotels/hotel.repository.ts';
import {CreateRoomDto} from '../src/modules/rooms/dtos/create-room.dto.ts';
import {RoomService} from '../src/modules/rooms/room.service.ts';
import type {RoomRepository} from '../src/modules/rooms/room.repository.ts';

const hotelId = 'b7781b71-54a9-4408-b42c-c852ee6ee1fe';
const hotel = {
    ownerId: 'e39c9250-bd3c-4973-9208-217646886a81',
    name: 'City Hotel',
    description: 'A comfortable hotel in the city center.',
    city: 'Tashkent',
    address: '10 Amir Temur Avenue',
    stars: 4,
    currency: 'UZS',
    timeZone: 'Asia/Tashkent',
    checkInTime: '14:00',
};
const room = {
    name: 'Standard',
    capacity: 2,
    areaSqm: 24.5,
    nightlyPriceMinor: 50000000,
    totalUnits: 10,
};

function databaseError(code: string) {
    return new Prisma.PrismaClientKnownRequestError('Constraint violation', {
        code,
        clientVersion: '7.10.1',
    });
}

describe('Hotel creation validation', () => {
    it('accepts a hotel with optional photos and amenities', async () => {
        const dto = plainToInstance(CreateHotelDto, {
            ...hotel,
            photoUrls: ['https://example.com/hotel.jpg'],
            amenities: ['Wi-Fi', 'Pool'],
        });

        expect(await validate(dto)).toEqual([]);
        expect(await validate(plainToInstance(CreateHotelDto, hotel))).toEqual([]);
    });

    it.each([
        {ownerId: 'invalid'},
        {name: '   '},
        {description: ''},
        {city: ''},
        {address: ''},
        {stars: 0},
        {stars: 6},
        {stars: 2.5},
        {currency: 'ABC'},
        {currency: 'usd'},
        {timeZone: 'invalid'},
        {checkInTime: '24:00'},
        {checkInTime: '14:60'},
        {checkInTime: '2026-12-10T14:00:00Z'},
        {photoUrls: ['invalid']},
        {photoUrls: null},
        {amenities: [123]},
        {amenities: ['   ']},
        {amenities: null},
    ])('rejects invalid hotel fields: %j', async (fields) => {
        const dto = plainToInstance(CreateHotelDto, {...hotel, ...fields});

        expect((await validate(dto)).length).toBeGreaterThan(0);
    });
});

describe('Room creation validation', () => {
    it('accepts a valid room type', async () => {
        expect(await validate(plainToInstance(CreateRoomDto, room))).toEqual([]);
    });

    it.each([
        {name: '   '},
        {capacity: 0},
        {capacity: 1.5},
        {areaSqm: 0},
        {areaSqm: 24.555},
        {areaSqm: 10000},
        {nightlyPriceMinor: -1},
        {nightlyPriceMinor: 12.5},
        {nightlyPriceMinor: 2147483648},
        {totalUnits: 0},
        {totalUnits: 2.5},
        {totalUnits: 2147483648},
    ])('rejects invalid room fields: %j', async (fields) => {
        const dto = plainToInstance(CreateRoomDto, {...room, ...fields});

        expect((await validate(dto)).length).toBeGreaterThan(0);
    });
});

describe('Hotel creation', () => {
    it('stores the hotel-local check-in time without applying the server timezone', async () => {
        const create = vi.fn().mockResolvedValue({id: hotelId});
        const service = new HotelService({create} as unknown as HotelRepository);

        await expect(service.create(hotel)).resolves.toEqual({id: hotelId});
        expect(create).toHaveBeenCalledWith({
            ...hotel,
            checkInTime: new Date('1970-01-01T14:00:00.000Z'),
        });
    });

    it('returns not found for a missing owner', async () => {
        const create = vi.fn().mockRejectedValue(databaseError('P2003'));
        const service = new HotelService({create} as unknown as HotelRepository);

        await expect(service.create(hotel)).rejects.toThrow(NotFoundException);
    });

    it('propagates unexpected database failures', async () => {
        const error = new Error('Database unavailable');
        const create = vi.fn().mockRejectedValue(error);
        const service = new HotelService({create} as unknown as HotelRepository);

        await expect(service.create(hotel)).rejects.toBe(error);
    });
});

describe('Room creation', () => {
    it('returns not found for a missing hotel', async () => {
        const create = vi.fn().mockRejectedValue(databaseError('P2003'));
        const service = new RoomService({create} as unknown as RoomRepository);

        await expect(service.create(hotelId, room)).rejects.toThrow(NotFoundException);
    });

    it('returns conflict for a duplicate room type in the same hotel', async () => {
        const create = vi.fn().mockRejectedValue(databaseError('P2002'));
        const service = new RoomService({create} as unknown as RoomRepository);

        await expect(service.create(hotelId, room)).rejects.toThrow(ConflictException);
    });

    it('propagates unexpected database failures', async () => {
        const error = new Error('Database unavailable');
        const create = vi.fn().mockRejectedValue(error);
        const service = new RoomService({create} as unknown as RoomRepository);

        await expect(service.create(hotelId, room)).rejects.toBe(error);
    });
});
