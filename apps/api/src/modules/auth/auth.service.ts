import {Injectable} from '@nestjs/common';
import { RegisterDto } from './dtos/register.dto.ts';
import { UserService } from '../users/user.service.ts';
import * as argon2 from 'argon2';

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
}