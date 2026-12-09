import { ValidationPipe } from '@nestjs/common';

export const ValidatorConfig = new ValidationPipe({
  whitelist: true,
  transform: true,
  forbidNonWhitelisted: true,
});