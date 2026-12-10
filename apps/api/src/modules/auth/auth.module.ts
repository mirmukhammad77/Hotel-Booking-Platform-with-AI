import {Module} from '@nestjs/common';
import {UserModule} from '../users/user.module.ts';
import {AuthController} from './auth.controller.ts';
import {PrismaModule} from '../prisma/prisma.module.ts';
import { AuthService } from './auth.service.ts';

@Module({
  imports: [PrismaModule, UserModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}