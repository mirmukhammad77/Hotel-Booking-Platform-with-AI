import {Injectable} from '@nestjs/common';
import type {Prisma} from '../../generated/prisma/client.ts';
import {PrismaService} from '../prisma/prisma.service.ts';

@Injectable()
export class RoomRepository{
    constructor(private prisma: PrismaService) {}

    create(data: Prisma.RoomTypeUncheckedCreateInput) {
        return this.prisma.roomType.create({data});
    }
}
