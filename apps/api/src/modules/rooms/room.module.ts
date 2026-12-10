import {Module} from '@nestjs/common';
import {PrismaModule} from '../prisma/prisma.module.ts';
import {RoomController} from './room.controller.ts';
import {RoomService} from './room.service.ts';
import {RoomRepository} from './room.repository.ts';

@Module({
  imports: [PrismaModule],
  controllers: [RoomController],
  providers: [RoomService, RoomRepository],
  exports: [RoomService],
})
export class RoomModule {}
