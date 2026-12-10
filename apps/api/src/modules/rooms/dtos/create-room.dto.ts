import {IsInt, IsNumber, IsString, Matches, Max, Min} from 'class-validator';

export class CreateRoomDto {
    @IsString()
    @Matches(/\S/, { message: 'name cannot contain only spaces' })
    name: string;

    @IsInt()
    @Min(1)
    @Max(2147483647)
    capacity: number;

    @IsNumber({ maxDecimalPlaces: 2 })
    @Min(0.01)
    @Max(9999.99)
    areaSqm: number;

    @IsInt()
    @Min(1)
    @Max(2147483647)
    nightlyPriceMinor: number;

    @IsInt()
    @Min(1)
    @Max(2147483647)
    totalUnits: number;
}
