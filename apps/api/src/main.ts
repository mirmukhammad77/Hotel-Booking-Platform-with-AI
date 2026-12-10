import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module.ts';
import { ValidatorConfig } from './shared/configs/validator.config.ts';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  app.enableShutdownHooks();

  app.useGlobalPipes(ValidatorConfig);

  const appPort = configService.get('PORT') || 3000;
  await app.listen(appPort);
}
await bootstrap();
