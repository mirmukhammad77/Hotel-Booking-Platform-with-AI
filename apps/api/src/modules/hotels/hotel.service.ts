import {Injectable, BadRequestException, NotFoundException} from '@nestjs/common';
import {Prisma} from '../../generated/prisma/client.ts';
import {CreateHotelDto} from './dtos/create-hotel.dto.ts';
import {HotelRepository} from './hotel.repository.ts';
import {QueryHotelDto} from './dtos/query-hotel.dto.ts';
import {HotelRoomFilterDto} from './dtos/hotel-room-filter.dto.ts';

@Injectable()
export class HotelService{
    constructor(private hotelRepository: HotelRepository) {}

    async findAll(query: QueryHotelDto) {
        this.validateFilters(query);
        const {data, total} = await this.hotelRepository.findAll(query);

        return {
            data,
            meta: {
                page: query.page,
                limit: query.limit,
                total,
                totalPages: Math.ceil(total / query.limit),
            },
        };
    }

    async findOne(id: string, query: HotelRoomFilterDto) {
        this.validateFilters(query);
        const hotel = await this.hotelRepository.findOne(id, query);

        if (!hotel) {
            throw new NotFoundException('Hotel not found');
        }

        return hotel;
    }

    private validateFilters(query: HotelRoomFilterDto) {
        if (Boolean(query.checkIn) !== Boolean(query.checkOut)) {
            throw new BadRequestException('checkIn and checkOut must be provided together');
        }
        if (query.checkIn && query.checkOut && query.checkOut <= query.checkIn) {
            throw new BadRequestException('checkOut must be after checkIn');
        }
        if (query.minPriceMinor !== undefined && query.maxPriceMinor !== undefined && query.minPriceMinor > query.maxPriceMinor) {
            throw new BadRequestException('minPriceMinor must not exceed maxPriceMinor');
        }
    }

    async create(dto: CreateHotelDto) {
        try {
            return await this.hotelRepository.create({
                ...dto,
                checkInTime: new Date(`1970-01-01T${dto.checkInTime}:00.000Z`),
            });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
                throw new NotFoundException('Hotel owner not found');
            }
            throw error;
        }
    }
}
