import {Injectable} from '@nestjs/common';
import { RegisterDto } from './dtos/register.dto.ts';
import { UserService } from '../users/user.service.ts';
import * as argon2 from 'argon2';
import { LoginDto } from './dtos/login.dto.ts';

@Injectable()
export class AuthService{
    constructor(private userService: UserService) {}

    async register(dto: RegisterDto) {
        const passwordHash = await argon2.hash(dto.password);

        return this.userService.create({
            email: dto.email,
            password: passwordHash,
            username: dto.username,
        });
    }

    async login(dto: LoginDto) {
        const user = await this.userService.findByEmail(dto.email);
        if (!user) {
            throw new Error('User not found');
        }

        const isMatch = await argon2.verify(user.password, dto.password);
        if (!isMatch) {
            throw new Error('Invalid password');
        }

        return {
            userId: user.id,
            email: user.email,
            username: user.username,
        };
    }
}