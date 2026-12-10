import {Injectable, ConflictException, NotFoundException} from '@nestjs/common';
import {Prisma} from '../../generated/prisma/client.ts';
import {CreateRoomDto} from './dtos/create-room.dto.ts';
import {RoomRepository} from './room.repository.ts';

@Injectable()
export class RoomService{
    constructor(private roomRepository: RoomRepository) {}

    async create(hotelId: string, dto: CreateRoomDto) {
        try {
            return await this.roomRepository.create({ ...dto, hotelId });
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError) {
                if (error.code === 'P2003') {
                    throw new NotFoundException('Hotel not found');
                }
                if (error.code === 'P2002') {
                    throw new ConflictException('Room type already exists for this hotel');
                }
            }
            throw error;
        }
    }
}
