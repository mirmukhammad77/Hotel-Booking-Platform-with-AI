import {Transform, Type} from 'class-transformer';
import {IsDateString, IsInt, IsOptional, Matches, Max, Min} from 'class-validator';

export class HotelRoomFilterDto {
    @IsOptional()
    @Matches(/^(?!0000)\d{4}-\d{2}-\d{2}$/, { message: 'checkIn must use YYYY-MM-DD format' })
    @IsDateString({ strict: true })
    checkIn?: string;

    @IsOptional()
    @Matches(/^(?!0000)\d{4}-\d{2}-\d{2}$/, { message: 'checkOut must use YYYY-MM-DD format' })
    @IsDateString({ strict: true })
    checkOut?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(2147483647)
    guests?: number;

    @IsOptional()
    @Transform(({value}: {value: unknown}) => typeof value === 'string' && value.trim() !== '' ? Number(value) : value)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    minPriceMinor?: number;

    @IsOptional()
    @Transform(({value}: {value: unknown}) => typeof value === 'string' && value.trim() !== '' ? Number(value) : value)
    @IsInt()
    @Min(0)
    @Max(2147483647)
    maxPriceMinor?: number;
}
