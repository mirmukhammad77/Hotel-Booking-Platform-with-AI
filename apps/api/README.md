# Hotel Booking API

NestJS API using Prisma ORM 7.10.1 and PostgreSQL.

## Local setup

Run commands from `apps/api`. Use Node.js 22.12+ (22 LTS) or 24 LTS.

1. Install dependencies with `npm ci`.
2. Start your PostgreSQL service. The local server used for this setup listens on `127.0.0.1:5432`.
3. Create the database once, using pgAdmin's query tool connected to the `postgres` database:

   ```sql
   CREATE DATABASE hotel_booking;
   ```

   The database has already been created on this machine.

4. If you do not have a `.env`, copy `.env.example` to `.env`. Set `DATABASE_URL` to your own PostgreSQL username and password. URL-encode special characters in credentials. Keep `.env` out of Git.
5. Validate and start the API:

   ```bash
   npm run prisma:validate
   npm run start:dev
   ```

The start and build scripts generate Prisma Client automatically. Startup runs `SELECT 1` through Prisma, so a successful startup confirms the database connection. `PORT` in `.env` controls the HTTP port; it is separate from PostgreSQL's port.

## How the pieces fit together

- `prisma/schema.prisma` selects PostgreSQL and defines future tables as models.
- `prisma.config.ts` loads `.env` and supplies `DATABASE_URL` to Prisma CLI commands.
- `src/generated/prisma` contains the generated client. It is ignored by Git and regenerated from the schema.
- `src/prisma/prisma.service.ts` imports that generated client and uses `PrismaPg` to connect to PostgreSQL. Nest creates one shared service and closes its connection pool at shutdown.
- `src/prisma/prisma.module.ts` exports `PrismaService`. Import `PrismaModule` in any feature module that needs it, then inject `PrismaService` into that feature's service.
- `src/app.module.ts` loads environment variables with `ConfigModule` and registers `PrismaModule`.

The schema includes users, hotels, room types, and booking records for availability. Apply committed migrations before starting the API:

```bash
npm run prisma:deploy
npm run prisma:generate
```

Commit the schema and generated migration files. After subsequent model changes, create another named migration and regenerate the client. Apply committed migrations in a deployment with `npm run prisma:deploy`.

## Useful commands

```bash
npm run prisma:validate   # Check schema syntax and configuration
npm run prisma:generate   # Regenerate the TypeScript client
npm run prisma:studio     # Open the database browser
npm run build             # Generate the client and compile the API
npm run start:prod        # Run the compiled API after building
npm run lint
npm run test:e2e          # Verify Nest can query the configured database
```

The database integration tests use `DATABASE_URL`; PostgreSQL must be running and migrations must be applied. Catalog tests create fixtures inside transactions that are rolled back after each test. `npm test` checks creation and catalog validation and error handling without connecting to PostgreSQL.

## Sample data

Run the seed from `apps/api` after applying migrations:

```bash
npm run prisma:deploy
npm run prisma:generate
npm run prisma:seed
```

The seed creates 100 sample hotels across Tashkent, Samarkand, Bukhara, Khiva, Nukus, Fergana, Andijan, Namangan, Termez, and Kokand. Each hotel has Standard, Deluxe, Suite, and Family room types, for 400 room types total. Hotels include photos, amenities, 1–5 stars, and UZS pricing; room types vary in capacity, area, nightly price, and available unit count.

Seeded hotels belong to the dedicated `catalog.seed@example.test` user, which is created with a randomly generated, hashed password. Stable record IDs and duplicate skipping make the seed safe to rerun without replacing existing records. The script verifies that all 100 hotels have four seeded room types before committing its transaction.

## Hotel catalog

Photos remain external URLs in `photoUrls`; the API does not upload or store image files.

### List hotels

`GET /hotels`

```text
GET /hotels?city=Tashkent&checkIn=2035-01-10&checkOut=2035-01-13&guests=2&minPriceMinor=20000000&maxPriceMinor=100000000&stars=4&sort=price_asc&page=1&limit=20
```

All filters are optional:

| Parameter | Meaning |
| --- | --- |
| `city` | Case-insensitive exact city name |
| `checkIn`, `checkOut` | Hotel-local calendar dates in `YYYY-MM-DD` format; supply both, with checkout after check-in |
| `guests` | Minimum capacity of a single room type; positive integer |
| `minPriceMinor`, `maxPriceMinor` | Inclusive nightly price bounds in the hotel's currency's minor units |
| `stars` | Exact star rating, from 1 to 5 |
| `sort` | `newest` (default), `price_asc`, `price_desc`, `stars_asc`, `stars_desc`, `name_asc`, `name_desc` |
| `page` | Positive integer, default `1` |
| `limit` | Results per page, from 1 to 100, default `20` |

Price filters and guest capacity must match the same room type. Price sorting uses the cheapest matching room type for each hotel. Prices are compared as stored; the sample dataset uses UZS throughout, and the API does not convert currencies.

Responses have the following structure:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 0,
    "totalPages": 0
  }
}
```

Each returned hotel includes its photos, amenities, matching `roomTypes`, and `minNightlyPriceMinor`. Room types include `availableUnits`. Hotels with no matching available room types are excluded. A page beyond the last page returns an empty `data` array while retaining the correct total.

### Hotel details

`GET /hotels/:id`

```text
GET /hotels/:id?checkIn=2035-01-10&checkOut=2035-01-13&guests=4
```

Details accept `checkIn`, `checkOut`, `guests`, `minPriceMinor`, and `maxPriceMinor`. The response contains the hotel and matching room types. An existing hotel with no matching rooms returns `200` with `roomTypes: []` and `minNightlyPriceMinor: null`. A missing hotel returns `404`; an invalid UUID or query returns `400`.

### Date availability

Check-in is inclusive and checkout is exclusive. Availability is the minimum remaining unit count across the entire selected stay, based on peak simultaneous reservations. Adjacent bookings can share a checkout/check-in date. Confirmed bookings and pending bookings with a future `expiresAt` reserve units; cancelled, expired, completed, and overdue pending bookings do not. Database sessions use UTC for timestamps; stay dates remain hotel-local calendar dates.

Without dates, `availableUnits` is the room type's total inventory. Catalog queries use a consistent database snapshot for counts, pagination, and room availability. Search does not reserve inventory; booking creation will need its own concurrency protection.

The booking schema is the foundation for availability. Booking creation, automatic status changes, cancellation, orders, and payments will be implemented separately.

## Hotel and room creation

Both endpoints return the created record with HTTP `201`. Request bodies are validated; invalid input and unknown fields return `400`.

### Create a hotel

`POST /hotels`

```json
{
  "ownerId": "e39c9250-bd3c-4973-9208-217646886a81",
  "name": "City Hotel",
  "description": "A comfortable hotel in the city center.",
  "city": "Tashkent",
  "address": "10 Amir Temur Avenue",
  "stars": 4,
  "photoUrls": ["https://example.com/hotel.jpg"],
  "amenities": ["Wi-Fi", "Pool"],
  "currency": "UZS",
  "timeZone": "Asia/Tashkent",
  "checkInTime": "14:00"
}
```

Use an existing user's UUID for `ownerId`; a missing owner returns `404`. `photoUrls` and `amenities` may be omitted and default to empty arrays. Stars must be an integer from 1 to 5, currency an uppercase ISO 4217 code, timezone an IANA timezone, and check-in time a hotel-local time in `HH:mm` format. The returned `checkInTime` uses Prisma's ISO date serialization with a `1970-01-01` reference date; its time portion is the hotel's local check-in time.

The current authentication flow does not issue access tokens or provide guards, so `ownerId` is supplied in the body. These creation endpoints follow that existing authentication setup.

### Create a room type

`POST /hotels/:hotelId/room-types`

```json
{
  "name": "Standard",
  "capacity": 2,
  "areaSqm": 24.5,
  "nightlyPriceMinor": 50000000,
  "totalUnits": 10
}
```

Use the created hotel's UUID in the URL. A missing hotel returns `404`, and a duplicate room-type name within that hotel returns `409`. Each room type belongs to one hotel; the same name can be used in different hotels.

Capacity, nightly price, and unit count must be positive integers. `nightlyPriceMinor` is expressed in the hotel's currency's minor units. Area must be a positive number with at most two decimal places, up to `9999.99` square meters. Prisma serializes the returned decimal area as a string.

## Setup errors explained

- `ECONNREFUSED 127.0.0.1:5433`: the URL pointed to the wrong port. This machine's PostgreSQL service listens on `5432`.
- `database "hotel_booking" does not exist`: PostgreSQL was reachable, but the named database had not been created. Creating the database fixed this.
- Missing or uninitialized Prisma Client: the `prisma-client` generator writes to `src/generated/prisma`, so the service must import from that location instead of `@prisma/client`. Generate the client before compiling.
- Missing `ConfigService`: register `ConfigModule.forRoot()` and retrieve the provider by its class, `app.get(ConfigService)`.
- Prisma service excluded from the build: the build includes `src` only, so the Nest service belongs under `src/prisma`, while the schema stays in `prisma`.

The CLI config was renamed from `prisma7.config.ts` to the conventional `prisma.config.ts`. Prisma 7.10.1 could load the old name; that name was not the database connection failure.

If `node` or `npm` fails with `mise-shim: failed to execute mise`, repair your mise installation or put your installed Node.js directory before the broken mise shims in `PATH`. This is a shell configuration issue, separate from Prisma.

On this machine, the following PowerShell commands use the installed Node 22 runtime for the current terminal session. `npm.cmd` also avoids the blocked `npm.ps1` wrapper without changing PowerShell's execution policy:

```powershell
$env:Path = 'C:\Users\asus\AppData\Local\mise\installs\node\22.23.4;' + $env:Path
npm.cmd run start:dev
```
