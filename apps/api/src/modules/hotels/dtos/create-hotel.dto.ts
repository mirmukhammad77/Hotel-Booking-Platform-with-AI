import {
    IsArray,
    IsInt,
    IsISO4217CurrencyCode,
    IsString,
    IsTimeZone,
    IsUrl,
    IsUUID,
    Matches,
    Max,
    Min,
    ValidateIf,
} from 'class-validator';

export class CreateHotelDto {
    @IsUUID()
    ownerId: string;

    @IsString()
    @Matches(/\S/, { message: 'name cannot contain only spaces' })
    name: string;

    @IsString()
    @Matches(/\S/, { message: 'description cannot contain only spaces' })
    description: string;

    @IsString()
    @Matches(/\S/, { message: 'city cannot contain only spaces' })
    city: string;

    @IsString()
    @Matches(/\S/, { message: 'address cannot contain only spaces' })
    address: string;

    @IsInt()
    @Min(1)
    @Max(5)
    stars: number;

    @ValidateIf((_object, value: unknown) => value !== undefined)
    @IsArray()
    @IsUrl({ protocols: ['http', 'https'], require_protocol: true }, { each: true })
    photoUrls?: string[];

    @ValidateIf((_object, value: unknown) => value !== undefined)
    @IsArray()
    @IsString({ each: true })
    @Matches(/\S/, { each: true, message: 'amenities cannot contain only spaces' })
    amenities?: string[];

    @IsISO4217CurrencyCode()
    @Matches(/^[A-Z]{3}$/, { message: 'currency must be a three-letter uppercase code' })
    currency: string;

    @IsTimeZone()
    timeZone: string;

    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'checkInTime must use HH:mm format' })
    checkInTime: string;
}
