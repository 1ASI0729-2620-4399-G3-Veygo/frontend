# Veygo Web Application

Frontend of **Veygo**, the vehicle rental marketplace of the Zyntra startup. It lets renters search, book and review vehicles, and lets owners publish and manage them. It consumes the [Veygo backend](https://github.com/1ASI0729-2620-4399-G3-Veygo/backend) RESTful API.

- Web (production): https://veygo-web-app.web.app
- API (production): https://veygo-platform.onrender.com

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Vue 3 (Composition API) + Vite |
| UI | PrimeVue + PrimeFlex + PrimeIcons |
| State | Pinia |
| Routing | Vue Router |
| i18n | vue-i18n (English / Spanish) |
| HTTP | Axios |
| Maps | Leaflet + OpenStreetMap |

Requires Node.js `^22.18.0` or `>=24.12.0`.

## Architecture

The code follows Domain-Driven Design, organized by bounded context under `src/`:

`booking` · `communication` · `dashboard` · `engagement` · `fleet` · `iam` · `notification` · `payment` · `reputation` · `shared`

Each context is split in layers:

- `domain`: entities and value objects.
- `application`: Pinia stores (use cases).
- `infrastructure`: API clients (extending `BaseApi`) and assemblers (resource ↔ entity).
- `presentation`: views and components.

## Authentication (IAM)

Authentication is handled by the backend IAM context (BCrypt + JWT):

- `POST /tokens` signs in and returns `{ user, token }`; `POST /users` signs up.
- The JWT is kept by `shared/infrastructure/access-token.js` (localStorage key `veygo.token`, with an in-memory fallback).
- `BaseApi` adds `Authorization: Bearer <token>` to every request.
- A `401` from a private endpoint ends the session and redirects to `/sign-in?expired=1`.
- The router guard requires a token for the private routes.

Demo accounts (also loaded in the production database): `leo.ramos@veygo.pe` (renter) and `laura.torres@veygo.pe` (owner), password `Veygo2026!`.

## Getting started

```sh
npm install
```

Create a `.env.local` file (not committed) with the PrimeUI license key:

```sh
VITE_PRIME_UI_LICENSE_KEY="<your-key>"
```

Run the backend locally (profile `http`, port `5080`) and then:

```sh
npm run dev       # development server with hot reload
npm run build     # production build in dist/
npm run preview   # serves the production build locally
```

### Environment variables

| File | Used by | API base URL |
| --- | --- | --- |
| `.env.development` | `npm run dev` | `http://localhost:5080/api/v1` |
| `.env.production` | `npm run build` | `https://veygo-platform.onrender.com/api/v1` |

Both files also define the endpoint paths (`VITE_*_ENDPOINT_PATH`) and the map tiles URL (`VITE_MAP_TILES_URL`).

## Deployment

The site is hosted on Firebase Hosting (project `veygo-web-app`). The deployment is manual:

```sh
npm run build
firebase deploy --only hosting
```

## Branches and releases

- GitFlow: `main` (production), `develop` (integration), `feature/*`, `release/*` and `hotfix/*`.
- Conventional Commits.
- Releases are tagged on `main` (`v1.1.0`: IAM integration).