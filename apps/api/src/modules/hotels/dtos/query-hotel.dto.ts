import {Transform, Type} from 'class-transformer';
import {IsEnum, IsInt, IsOptional, IsString, Matches, Max, Min} from 'class-validator';
import {HotelRoomFilterDto} from './hotel-room-filter.dto.ts';

export enum HotelSort {
    Newest = 'newest',
    PriceAsc = 'price_asc',
    PriceDesc = 'price_desc',
    StarsAsc = 'stars_asc',
    StarsDesc = 'stars_desc',
    NameAsc = 'name_asc',
    NameDesc = 'name_desc',
}

export class QueryHotelDto extends HotelRoomFilterDto {
    @IsOptional()
    @Transform(({value}: {value: unknown}) => typeof value === 'string' ? value.trim() : value)
    @IsString()
    @Matches(/\S/, { message: 'city cannot contain only spaces' })
    city?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(5)
    stars?: number;

    @IsEnum(HotelSort)
    sort: HotelSort = HotelSort.Newest;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    page: number = 1;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 20;
}
