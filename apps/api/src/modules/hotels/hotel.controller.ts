import {Controller, Get, Post, Body, Param, ParseUUIDPipe, Query} from '@nestjs/common';
import {HotelService} from './hotel.service.ts';
import {CreateHotelDto} from './dtos/create-hotel.dto.ts';
import {QueryHotelDto} from './dtos/query-hotel.dto.ts';
import {HotelRoomFilterDto} from './dtos/hotel-room-filter.dto.ts';

@Controller('hotels')
export class HotelController {
  constructor(private readonly hotelService: HotelService) {}

  @Get()
  findAll(@Query() query: QueryHotelDto) {
    return this.hotelService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Query() query: HotelRoomFilterDto) {
    return this.hotelService.findOne(id, query);
  }

  @Post()
  create(@Body() dto: CreateHotelDto) {
    return this.hotelService.create(dto);
  }
}
