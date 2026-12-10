# Haven web

React, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui (the existing Base UI / base-nova configuration). Login and registration connect to the existing NestJS API. The form uses shadcn Button, Input, Label, Alert, and Badge components with Lucide icons; layout and responsive styling use Tailwind utilities.

## Run locally

Start the API from `apps/api` with `npm run start:dev`. In a second terminal:

```sh
cd apps/web
npm ci
npm run dev
```

Open the local URL printed by Vite. `/` redirects to `/login`; `/register` creates an account; successful login opens `/welcome`.

Vite proxies `/api/auth/login` and `/api/auth/register` to `http://localhost:3000/auth/*`, so local development does not need CORS changes. To change the backend port, copy `.env.example` to `.env.local` and set `API_PROXY_TARGET`. Restart Vite after environment changes. Never put secrets in `VITE_*` variables; they are public browser configuration.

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
  shared/
    api/http.ts                JSON transport and normalized errors
    ui/                        Brand, icons, accessible form fields
  components/ui/               Generated shadcn/ui components
  lib/utils.ts                 Standard clsx / tailwind-merge helper
```

Keep new business features under `features/<feature>` with their own API, model, components, and pages. `app` composes features through their public exports. `shared` holds reusable infrastructure and UI without feature dependencies.

`src/index.css` defines the shadcn theme tokens and global base styles; component styling lives in Tailwind utility classes. Add more shadcn components with `npx shadcn@latest add <component>` from `apps/web`.

## API behavior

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

The tests use Node 22.13+ and its built-in runner without extra dependencies. They exercise validation boundaries, payload serialization, API errors, network failures, and cancellation with a mocked transport. An end-to-end account flow requires the API and database to be running.

## Hosting

Serve `dist` after `npm run build`. Configure SPA fallback to `index.html` for `/login`, `/register`, and `/welcome`. The Vite development proxy does not run in production or `vite preview`: configure a same-origin reverse proxy from `/api/*` to NestJS `/*`, or set `VITE_API_BASE_URL` at build time and configure API CORS. The decorative resort image is loaded from Unsplash; the layout has a green background fallback when unavailable.
