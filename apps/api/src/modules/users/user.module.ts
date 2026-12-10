import {Module} from '@nestjs/common';
import {UserService} from './user.service.ts';
import {UserController} from './user.controller.ts';
import {PrismaModule} from '../prisma/prisma.module.ts';
import {UserRepository} from './user.repository.ts';

@Module({
  imports: [PrismaModule],
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserService],
})
export class UserModule {}