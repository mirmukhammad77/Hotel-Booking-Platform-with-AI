import 'reflect-metadata';
import {BadRequestException, NotFoundException} from '@nestjs/common';
import {plainToInstance} from 'class-transformer';
import {validate} from 'class-validator';
import {HotelRoomFilterDto} from '../src/modules/hotels/dtos/hotel-room-filter.dto.ts';
import {HotelSort, QueryHotelDto} from '../src/modules/hotels/dtos/query-hotel.dto.ts';
import type {HotelRepository} from '../src/modules/hotels/hotel.repository.ts';
import {HotelService} from '../src/modules/hotels/hotel.service.ts';

describe('Hotel catalog query validation', () => {
    it('uses defaults and transforms numeric query parameters', async () => {
        const defaults = plainToInstance(QueryHotelDto, {});
        expect(await validate(defaults)).toEqual([]);
        expect(defaults).toMatchObject({page: 1, limit: 20, sort: HotelSort.Newest});

        const query = plainToInstance(QueryHotelDto, {
            city: ' Tashkent ', stars: '4', guests: '2', page: '2', limit: '10',
            minPriceMinor: '0', maxPriceMinor: '50000000',
            checkIn: '2035-02-28', checkOut: '2035-03-02', sort: 'price_asc',
        });
        expect(await validate(query)).toEqual([]);
        expect(query).toMatchObject({city: 'Tashkent', stars: 4, guests: 2, page: 2, limit: 10, minPriceMinor: 0});
    });

    it.each([
        {city: '   '}, {stars: '0'}, {stars: '6'}, {stars: '2.5'},
        {guests: '0'}, {guests: '2.5'}, {guests: 'abc'},
        {page: '0'}, {page: '1.5'}, {limit: '0'}, {limit: '101'},
        {minPriceMinor: '-1'}, {minPriceMinor: ''}, {maxPriceMinor: '100.5'},
        {minPriceMinor: '2147483648'}, {sort: 'invalid'},
        {checkIn: '2035-02-29'}, {checkIn: '2035-02-30'},
        {checkIn: '2035-13-01'}, {checkOut: '2035-01-02T00:00:00Z'}, {checkIn: '0000-01-01'},
    ])('rejects invalid query fields: %j', async (fields) => {
        expect((await validate(plainToInstance(QueryHotelDto, fields))).length).toBeGreaterThan(0);
    });

    it('rejects unknown query parameters through whitelist validation', async () => {
        const query = plainToInstance(QueryHotelDto, {unexpected: 'value'});
        const errors = await validate(query, {whitelist: true, forbidNonWhitelisted: true});
        expect(errors.some((error) => error.property === 'unexpected')).toBe(true);
    });
});

describe('Hotel catalog service', () => {
    const id = 'b7781b71-54a9-4408-b42c-c852ee6ee1fe';

    it.each([
        {checkIn: '2035-01-10'},
        {checkOut: '2035-01-13'},
        {checkIn: '2035-01-10', checkOut: '2035-01-10'},
        {checkIn: '2035-01-13', checkOut: '2035-01-10'},
        {minPriceMinor: 5000, maxPriceMinor: 1000},
    ])('rejects inconsistent filters before querying the database: %j', async (fields) => {
        const findAll = vi.fn();
        const findOne = vi.fn();
        const service = new HotelService({findAll, findOne} as unknown as HotelRepository);
        await expect(service.findAll(plainToInstance(QueryHotelDto, fields))).rejects.toThrow(BadRequestException);
        await expect(service.findOne(id, plainToInstance(HotelRoomFilterDto, fields))).rejects.toThrow(BadRequestException);
        expect(findAll).not.toHaveBeenCalled();
        expect(findOne).not.toHaveBeenCalled();
    });

    it('returns pagination metadata for an empty page beyond the last page', async () => {
        const findAll = vi.fn().mockResolvedValue({data: [], total: 45});
        const service = new HotelService({findAll} as unknown as HotelRepository);
        const query = plainToInstance(QueryHotelDto, {page: '4', limit: '20'});
        await expect(service.findAll(query)).resolves.toEqual({
            data: [], meta: {page: 4, limit: 20, total: 45, totalPages: 3},
        });
    });

    it('returns not found for a missing hotel', async () => {
        const findOne = vi.fn().mockResolvedValue(null);
        const service = new HotelService({findOne} as unknown as HotelRepository);
        await expect(service.findOne(id, {})).rejects.toThrow(NotFoundException);
    });
});
