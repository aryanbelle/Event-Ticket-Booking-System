# StagePass — Event Ticket Booking System

A full-stack event discovery and ticket booking platform built with a test-driven backend and a responsive React SPA. The original assignment requirements are documented in [PROJECT.md](./PROJECT.md).

## Status

Complete. Authentication, event discovery and search, bookings, cancellation, admin event management, seat releases, and a shareable event detail experience are implemented and tested.

## Features

### For attendees

- Register and sign in with JWT authentication.
- Browse upcoming events, search by name, and filter by venue, category, date, and price.
- Open a dedicated event page with show details, live availability, sharing, and related events.
- Book one or more seats, view the total, and receive instant confirmation.
- See all bookings grouped into upcoming, past, and cancelled.
- Cancel eligible bookings and release seats back to inventory.

### For admins

- Create, edit, and delete events.
- Release additional seats for an event.
- Search the admin event table by name, venue, or event code.
- Track seats available, tickets sold, and sold-out events at a glance.
- Unique event codes and validation are enforced by the API.

## Stack

- **Backend:** Node.js, TypeScript, Express, Mongoose, MongoDB Atlas, Zod, JWT, bcrypt
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, React Hook Form
- **Testing:** Vitest, Supertest, dedicated MongoDB test database
- **UI:** Custom StagePass brand system with shadcn/Radix primitives, custom icons, and a backstage-ticket visual language

## Project structure

```text
.
├── client/   # React single-page application
├── server/   # Express REST API
├── PROJECT.md
└── README.md
```

The repository uses npm workspaces. Install and run scripts from the root.

## Prerequisites

- Node.js 26 (see `.nvmrc`)
- npm 10 or newer
- A MongoDB Atlas cluster, or a local MongoDB instance

## Setup

```bash
npm install
cp server/.env.example server/.env
```

Fill in `MONGODB_URI` and `JWT_SECRET` in `server/.env`, then seed the admin account:

```bash
npm run seed:admin
```

The seed uses `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `server/.env`. It is idempotent: an existing account is updated with the configured name, role, and password. Re-running it is safe. It refuses to run against production unless explicitly forced.

Seed seven upcoming demo events for local browsing:

```bash
npm run seed:demo
```

Demo events use stable event codes, so re-running the seed updates them rather than creating duplicates.

Start the API and client together:

```bash
npm run dev
```

- Client: `http://localhost:5173`
- API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

The Vite dev server proxies `/api` to the API, so no client environment variables are required for local development. Set `VITE_API_URL` only when the API lives elsewhere.

## Environment variables

All backend variables are documented in `server/.env.example`. Never commit `.env` files.

| Variable           | Purpose                                           |
| ------------------ | ------------------------------------------------- |
| `MONGODB_URI`      | MongoDB connection string                         |
| `DB_NAME`          | Development database name override                |
| `MONGODB_URI_TEST` | Optional test database URI                        |
| `TEST_DB_NAME`     | Test database name                                |
| `JWT_SECRET`       | Signing secret for access tokens                  |
| `JWT_EXPIRES_IN`   | Token lifetime                                    |
| `BCRYPT_ROUNDS`    | Password hashing cost                             |
| `CORS_ORIGIN`      | Comma-separated allowed origins                   |
| `ADMIN_*`          | Admin account values used by `npm run seed:admin` |

## API

All event and booking routes require a bearer token. Admin routes are marked below.

| Method | Path                        | Description                                            |
| ------ | --------------------------- | ------------------------------------------------------ |
| POST   | `/api/auth/register`        | Create an account and return a token                   |
| POST   | `/api/auth/login`           | Sign in and return a token                             |
| GET    | `/api/events`               | List upcoming events                                   |
| GET    | `/api/events/search`        | Search events by name, venue, category, date, or price |
| GET    | `/api/events/:id`           | Get a single event by id                               |
| POST   | `/api/events`               | Create an event (admin)                                |
| PUT    | `/api/events/:id`           | Update an event (admin)                                |
| DELETE | `/api/events/:id`           | Delete an event (admin)                                |
| POST   | `/api/events/:id/book`      | Book seats for an event                                |
| POST   | `/api/events/:id/add-seats` | Release more seats (admin)                             |
| GET    | `/api/bookings/me`          | List the signed-in user's bookings                     |
| GET    | `/api/bookings/stats`       | Booking totals for the admin dashboard (admin)         |
| POST   | `/api/bookings/:id/cancel`  | Cancel an eligible booking                             |

## Scripts

| Script                  | Purpose                             |
| ----------------------- | ----------------------------------- |
| `npm run dev`           | Run the API and client together     |
| `npm run dev:server`    | Run only the API                    |
| `npm run dev:client`    | Run only the client                 |
| `npm run build`         | Build all workspaces                |
| `npm test`              | Run all test suites                 |
| `npm run test:coverage` | Run all test suites with coverage   |
| `npm run lint`          | Lint all workspaces                 |
| `npm run typecheck`     | Type-check all workspaces           |
| `npm run format`        | Format the repository with Prettier |
| `npm run format:check`  | Check formatting without writing    |
| `npm run seed:admin`    | Create or update the admin account  |
| `npm run seed:demo`     | Create or update seven demo events  |

## Testing

The backend follows a red-green-refactor workflow with integration tests against a dedicated MongoDB test database. Run the full suite from the repository root:

```bash
npm test
```

Coverage is available with:

```bash
npm run test:coverage
```
