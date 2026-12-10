# Haven web

React, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui (the existing Base UI / base-nova configuration). Authentication, hotel discovery, property creation, and room-type creation connect to the existing NestJS API. Shared shadcn components and Lucide icons are styled with Tailwind utilities.

## Run locally

Start the API from `apps/api` with `npm run start:dev`. In a second terminal:

```sh
cd apps/web
npm ci
npm run dev
```

Open the local URL printed by Vite. `/` redirects to `/hotels`. Successful login returns to the catalogue and keeps the public profile in memory for account display and owner-ID prefilling.

| Route                        | Purpose                                  | API                           |
| ---------------------------- | ---------------------------------------- | ----------------------------- |
| `/hotels`                    | Search, sort, filter, and paginate stays | `GET /hotels`                 |
| `/hotels/:id`                | Property details and room availability   | `GET /hotels/:id`             |
| `/hotels/new`                | Create a property                        | `POST /hotels`                |
| `/hotels/:id/room-types/new` | Add a room type and inventory            | `POST /hotels/:id/room-types` |
| `/login`, `/register`        | Account access                           | Existing auth endpoints       |
| `/welcome`                   | Current in-memory account profile        | No additional endpoint        |

Vite proxies all `/api/*` requests to `http://localhost:3000/*`, so local development does not need CORS changes. To change the backend port, copy `.env.example` to `.env.local` and set `API_PROXY_TARGET`. Restart Vite after environment changes. Never put secrets in `VITE_*` variables; they are public browser configuration.

## Feature architecture

```text
src/
  app/app.tsx                   Application composition and routing
  features/auth/
    api/auth-api.ts            Typed login and registration requests
    model/types.ts             Auth inputs and public profile
    model/validation.ts        Validation matching backend DTO limits
    components/                Auth form and split layout
    pages/                     Auth and welcome screens
    index.ts                   Public feature exports
  features/hotels/
    api/                       Hotel and room HTTP requests
    model/                     Contracts, filters, validation, money handling
    components/                Search, cards, editor fields, shared layout
    pages/                     Catalogue, details, property and room creation
    index.ts                   Public feature exports
  shared/
    api/http.ts                JSON transport and normalized errors
    hooks/                     Cancellable resource and submission hooks
    routing/                   History navigation and SPA links
    ui/                        Brand, icons, accessible form fields
  components/ui/               Generated shadcn/ui components
  lib/utils.ts                 Standard clsx / tailwind-merge helper
```

Keep new business features under `features/<feature>` with their own API, model, components, and pages. `app` composes features through their public exports. `shared` holds reusable infrastructure and UI without feature dependencies.

`src/index.css` defines the shadcn theme tokens and global base styles; component styling lives in Tailwind utility classes. Add more shadcn components with `npx shadcn@latest add <component>` from `apps/web`.

## API behavior

- Catalogue filters live in URL query parameters. City, dates, guests per room, stars, nightly budget, all seven API sort modes, page, and page size are supported. Detail requests forward only the stay filters accepted by that endpoint. Invalid dates, ranges, and pagination are rejected before requesting the API.
- Prices display in the property's currency using its ISO minor-unit precision. Room creation accepts major currency amounts and converts them exactly to integer minor units. Search budget inputs explicitly use minor units because the API applies them across currencies without exchange-rate conversion.
- Without dates, room counts are labelled as inventory; with dates they show matching availability. Empty catalogues, no matching rooms, missing properties, image failures, request failures, and loading states have dedicated UI. Availability does not reserve rooms; the API has no booking or payment endpoints yet.
- New properties need at least one room type to appear in catalogue results. Property creation navigates to its detail page even before rooms exist; adding a room returns to updated details. The current API requires an existing owner UUID in the request body and has no authorization guards. Sign in to prefill the owner, or supply an existing account ID.

- Registration posts only `username`, `email`, and `password`; confirmation stays in the browser. Email and username are trimmed; passwords are preserved exactly. Success asks the user to sign in.
- Login posts `email` and `password` and expects `{ userId, email, username }`. The returned profile stays in React memory. Refreshing the welcome page returns to sign in.
- The current backend does not issue a session cookie/token or provide logout, password recovery, or social sign-in. The frontend therefore provides a login confirmation, not a protected booking dashboard. Add server session support before building authenticated features.
- The current registration endpoint returns the database record including the password hash. The UI discards that response. The API should return an explicit public user DTO before production.
- Invalid login credentials currently produce a generic HTTP 500 from NestJS. Server errors are shown with a safe retry message; 4xx messages, including duplicate email conflicts and validation errors, are displayed. The API should return HTTP 401 for invalid credentials.
- Requests prevent duplicate submission, cancel on unmount, and time out after 15 seconds. A timed-out registration may have reached the server; try signing in if registration subsequently reports an existing email.

## Checks

```sh
npm run build
npm run lint
npm test
```

The tests use Node 22.13+ and its built-in runner without extra dependencies. They exercise auth and property validation, calendar dates, search parameter isolation, currency precision, room inventory, payload serialization, API errors, network failures, and cancellation with a mocked transport. Live end-to-end flows require the API and database to be running.

## Hosting

Serve `dist` after `npm run build`. Configure SPA fallback to `index.html` for frontend routes, including nested `/hotels/*` paths. The Vite development proxy does not run in production or `vite preview`: configure a same-origin reverse proxy from `/api/*` to NestJS `/*`, or set `VITE_API_BASE_URL` at build time and configure API CORS. Hotel images use URLs returned by the API with a placeholder on failure; the decorative auth image is loaded from Unsplash.
