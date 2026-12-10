import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from '../src/modules/prisma/prisma.service.js';

describe('Database integration (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('connects through the Prisma service registered in Nest', async () => {
    const prisma = app.get(PrismaService);
    const rows = await prisma.$queryRaw<
      { connected: number }[]
    >`SELECT 1 AS connected`;

    expect(rows).toEqual([{ connected: 1 }]);
  });

  afterEach(async () => {
    await app.close();
  });
});
