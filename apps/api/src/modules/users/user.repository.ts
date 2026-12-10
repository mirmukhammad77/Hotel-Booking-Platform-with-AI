import {Injectable} from '@nestjs/common';
import {PrismaService} from '../prisma/prisma.service.ts';

export type CreateUserInput = {
    email: string;
    password: string;
    username: string;
};

@Injectable()
export class UserRepository{
    constructor(private prisma: PrismaService) {}

    create(data: CreateUserInput) {
        return this.prisma.user.create({ 
            data,
            select: {
                id: true,
                email: true,
                username: true,
                createdAt: true,
            }
        });
    }
}