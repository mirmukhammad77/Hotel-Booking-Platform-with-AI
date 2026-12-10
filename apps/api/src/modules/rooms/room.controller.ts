import {Controller, Post, Body, Param, ParseUUIDPipe} from '@nestjs/common';
import {RoomService} from './room.service.ts';
import {CreateRoomDto} from './dtos/create-room.dto.ts';

@Controller('hotels/:hotelId/room-types')
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  create(@Param('hotelId', ParseUUIDPipe) hotelId: string, @Body() dto: CreateRoomDto) {
    return this.roomService.create(hotelId, dto);
  }
}
