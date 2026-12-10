import {Injectable, ConflictException} from '@nestjs/common';
import {Prisma} from '../../generated/prisma/client.ts';
import {PrismaService} from '../prisma/prisma.service.ts';
import type {CreateUserInput} from './user.repository.ts';

@Injectable()
export class UserService{
    constructor(private prisma: PrismaService) {}

    async create(data: CreateUserInput) {
        try {
            return await this.prisma.user.create({data});
        } catch (error) {
            if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
                throw new ConflictException('Email already exists');
            }
            throw error;
        }
    }

    async findByEmail(email: string) {
        return this.prisma.user.findUnique({
            where: {email},
        });
    }

}