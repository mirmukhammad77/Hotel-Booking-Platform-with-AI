import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import * as argon2 from 'argon2';
import { PrismaClient } from '../src/generated/prisma/client.ts';
import type { Prisma } from '../src/generated/prisma/client.ts';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required to seed the database');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString,
    connectionTimeoutMillis: 5_000,
    options: '-c timezone=UTC',
  }),
});

const cities = [
  { name: 'Tashkent', street: 'Amir Temur Avenue' },
  { name: 'Samarkand', street: 'Registan Street' },
  { name: 'Bukhara', street: 'Bahauddin Naqshband Street' },
  { name: 'Khiva', street: 'Pahlavon Mahmud Street' },
  { name: 'Nukus', street: 'Karakalpakstan Street' },
  { name: 'Fergana', street: 'Al-Fergani Street' },
  { name: 'Andijan', street: 'Bobur Avenue' },
  { name: 'Namangan', street: 'Navoi Street' },
  { name: 'Termez', street: 'At-Termizi Street' },
  { name: 'Kokand', street: 'Muqimi Street' },
];

const hotelNames = [
  'Silk Road',
  'Oasis',
  'Grand',
  'Garden',
  'Panorama',
  'Heritage',
  'Riverside',
  'Royal',
  'Central',
  'Palace',
];

const roomTypes = [
  { name: 'Standard', capacity: 2, areaSqm: 22, priceMultiplier: 10 },
  { name: 'Deluxe', capacity: 2, areaSqm: 32, priceMultiplier: 15 },
  { name: 'Suite', capacity: 3, areaSqm: 55, priceMultiplier: 25 },
  { name: 'Family', capacity: 4, areaSqm: 42, priceMultiplier: 18 },
];

const photoUrls = [
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
];

function seedId(prefix: string, index: number) {
  return `${prefix}-0000-4000-8000-${String(index + 1).padStart(12, '0')}`;
}

async function main() {
  const ownerEmail = 'catalog.seed@example.test';
  const password = await argon2.hash(randomBytes(32).toString('hex'));

  const result = await prisma.$transaction(
    async (tx) => {
      const owner = await tx.user.upsert({
        where: { email: ownerEmail },
        update: {},
        create: {
          email: ownerEmail,
          username: 'Catalog Seed Owner',
          password,
        },
      });

      const hotels: Prisma.HotelCreateManyInput[] = [];
      const rooms: Prisma.RoomTypeCreateManyInput[] = [];

      for (const [cityIndex, city] of cities.entries()) {
        for (const [nameIndex, hotelName] of hotelNames.entries()) {
          const index = cityIndex * hotelNames.length + nameIndex;
          const hotelId = seedId('a1000000', index);
          const stars = (nameIndex % 5) + 1;
          const basePriceMinor =
            20000000 + stars * 5000000 + (index % 7) * 2500000;
          const amenities = ['Wi-Fi', 'Air conditioning', '24-hour reception'];

          if (stars >= 2) amenities.push('Parking', 'Breakfast');
          if (stars >= 3) amenities.push('Restaurant', 'Airport shuttle');
          if (stars >= 4) amenities.push('Pool', 'Gym');
          if (stars === 5) amenities.push('Spa', 'Room service');

          hotels.push({
            id: hotelId,
            ownerId: owner.id,
            name: `${city.name} ${hotelName} Hotel`,
            description: `Sample ${stars}-star hotel in ${city.name} offering comfortable rooms for business trips and holidays.`,
            city: city.name,
            address: `${10 + nameIndex * 7} ${city.street}`,
            stars,
            photoUrls,
            amenities,
            currency: 'UZS',
            timeZone: 'Asia/Tashkent',
            checkInTime: new Date('1970-01-01T14:00:00.000Z'),
          });

          for (const [roomIndex, roomType] of roomTypes.entries()) {
            rooms.push({
              id: seedId('b1000000', index * roomTypes.length + roomIndex),
              hotelId,
              name: roomType.name,
              capacity: roomType.capacity,
              areaSqm: roomType.areaSqm + (index % 6),
              nightlyPriceMinor:
                (basePriceMinor * roomType.priceMultiplier) / 10,
              totalUnits: 8 + ((index + roomIndex) % 18),
            });
          }
        }
      }

      const createdHotels = await tx.hotel.createMany({
        data: hotels,
        skipDuplicates: true,
      });
      const createdRooms = await tx.roomType.createMany({
        data: rooms,
        skipDuplicates: true,
      });

      const hotelIds = hotels.map((hotel) => hotel.id!);
      const roomIds = rooms.map((room) => room.id!);
      const hotelCount = await tx.hotel.count({
        where: { id: { in: hotelIds } },
      });
      const roomCounts = await tx.roomType.groupBy({
        by: ['hotelId'],
        where: { id: { in: roomIds }, hotelId: { in: hotelIds } },
        _count: { _all: true },
        _sum: { totalUnits: true },
      });

      if (
        hotelCount !== 100 ||
        roomCounts.length !== 100 ||
        roomCounts.some((room) => room._count._all !== 4)
      ) {
        throw new Error(
          'Seed verification failed: expected 100 hotels with four room types each',
        );
      }

      return {
        hotels: hotelCount,
        roomTypes: roomCounts.reduce(
          (total, room) => total + room._count._all,
          0,
        ),
        roomUnits: roomCounts.reduce(
          (total, room) => total + (room._sum.totalUnits ?? 0),
          0,
        ),
        createdHotels: createdHotels.count,
        createdRoomTypes: createdRooms.count,
      };
    },
    { timeout: 30000 },
  );

  console.log(
    `Seed verified: ${result.hotels} hotels, ${result.roomTypes} room types, ${result.roomUnits} room units.`,
  );
  console.log(
    `Added ${result.createdHotels} hotels and ${result.createdRoomTypes} room types. Existing records were preserved.`,
  );
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
