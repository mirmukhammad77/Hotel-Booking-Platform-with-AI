import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidatorConfig } from './shared/configs/validator.config.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get('ConfigService');

  app.useGlobalPipes(ValidatorConfig);

  const appPort = configService.get('PORT') || 3000;
  await app.listen(appPort);
}
await bootstrap();
