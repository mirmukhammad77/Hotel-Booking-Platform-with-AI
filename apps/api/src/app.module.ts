import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.ts';
import { PrismaModule } from './modules/prisma/prisma.module.ts';
import { AuthModule } from './modules/auth/auth.module.ts';
import { UserModule } from './modules/users/user.module.ts';
import { HotelModule } from './modules/hotels/hotel.module.ts';
import { RoomModule } from './modules/rooms/room.module.ts';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, UserModule, AuthModule, HotelModule, RoomModule],
  controllers: [AppController],
})
export class AppModule {}
