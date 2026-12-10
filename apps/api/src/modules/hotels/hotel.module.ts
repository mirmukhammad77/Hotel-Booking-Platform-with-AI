import {Module} from '@nestjs/common';
import {PrismaModule} from '../prisma/prisma.module.ts';
import {HotelController} from './hotel.controller.ts';
import {HotelService} from './hotel.service.ts';
import {HotelRepository} from './hotel.repository.ts';

@Module({
  imports: [PrismaModule],
  controllers: [HotelController],
  providers: [HotelService, HotelRepository],
  exports: [HotelService],
})
export class HotelModule {}
