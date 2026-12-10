import { IsEmail, IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
    @IsEmail()
    @MaxLength(255)
    email: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(6)
    @MaxLength(128)
    password: string;

    @IsString()
    @MinLength(2)
    @MaxLength(50)
    @Matches(/\S/, { message: 'username cannot contain only spaces' })
    username: string;
}