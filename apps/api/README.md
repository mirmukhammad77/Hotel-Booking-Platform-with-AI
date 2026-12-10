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

The schema currently has no models, so the database has no application tables or migrations yet. After adding your first model:

```bash
npm run prisma:migrate -- --name init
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

The database integration test runs a read-only query against `DATABASE_URL`; PostgreSQL must be running. The unit-test command has no unit test files yet.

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
