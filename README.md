# StagePass — Event Ticket Booking System

StagePass is a full-stack event discovery and ticket booking platform. It pairs a RESTful Express API with a responsive React single-page application, so attendees can find events, reserve seats, and manage their bookings while administrators manage the event catalogue and monitor sales.

The project was built as a TDD kata. The backend has integration coverage against a real MongoDB test database, and the client has a React Testing Library suite for the main user journeys.

## My AI Usage

I used an AI coding assistant (OpenCode running DeepSeek V4.1 Flash) as a pair programmer throughout this kata. It helped me:

- Break the assignment into small, testable slices and turn the business rules into failing tests.
- Scaffold the Express/Mongoose API and the React/Vite client, including forms, routing, and shared UI.
- Debug failing tests, trace API errors, and review edge cases such as concurrent seat updates and cancellation ownership.
- Draft and refine documentation, commit messages, and the final test report.

I used the assistant as a collaborator rather than an autopilot:

- The backend followed red-green-refactor: tests were written or updated first, then implementation, then the full suite was run again.
- I reviewed every change, kept the architecture coherent, and made the final decisions on scope and design.
- I verified the application manually end-to-end in addition to the automated suites.
- No secrets, credentials, or production connection strings were shared with the assistant.
- Commit messages disclose AI co-authorship where AI assistance contributed to the change.

## Status

Complete. Authentication, event discovery and search, bookings, cancellation, admin event management, seat releases, and a shareable event detail experience are implemented and tested. The repository is configured for a single Vercel deployment with MongoDB Atlas.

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

## Screenshots

All screenshots were captured from the final application at 1920×1080.

### Landing page

![StagePass landing page](screenshots/landing.png)

### Sign in

![StagePass sign-in page](screenshots/login.png)

### Event discovery

![Event discovery page with search and category filters](screenshots/evendiscovery.png)

### Event detail and booking

![Event detail page with live availability and booking action](screenshots/evenbook.png)

### My bookings

![My bookings page with confirmed and cancelled ticket groups](screenshots/mybookings.png)

### Admin control room

![Admin dashboard with event inventory and booking statistics](screenshots/admin.png)

## Stack

- **Backend:** Node.js, TypeScript, Express, Mongoose, MongoDB Atlas, Zod, JWT, bcrypt
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, React Hook Form
- **Testing:** Vitest, React Testing Library, Supertest, dedicated MongoDB test database
- **UI:** Custom StagePass brand system with shadcn/Radix primitives, custom icons, and a backstage-ticket visual language

### Architecture

- The client is a Vite-built SPA. React Router handles public, authenticated, and admin routes; TanStack Query owns server state; the API client attaches the stored JWT to protected requests.
- The server exposes a versionless REST API under `/api`. Express middleware handles CORS, security headers, JSON parsing, validation, authentication, and admin authorization.
- MongoDB stores users, events, and bookings. Booking writes use atomic seat updates and snapshot the ticket price at purchase time.
- In production, Vercel serves the client build and routes `/api/*` to the Express function in `api/index.ts`. MongoDB Atlas remains the external database.

## Project structure

```text
.
├── api/      # Vercel Function entrypoint for the Express API
├── client/   # React single-page application
├── server/   # Express REST API
└── README.md
```

The repository uses npm workspaces. Install and run scripts from the root.

## Prerequisites

- Node.js 26 (see `.nvmrc`)
- npm 10 or newer
- A MongoDB Atlas cluster, or a local MongoDB instance

## Local setup

### 1. Clone and install

```bash
git clone https://github.com/aryanbelle/Event-Ticket-Booking-System.git
cd Event-Ticket-Booking-System
npm install
```

### 2. Set up the backend

Create the server environment file:

```bash
cp server/.env.example server/.env
```

Fill in `MONGODB_URI` and `JWT_SECRET` in `server/.env`. The default development database is `event_ticket_booking`; change `DB_NAME` if you prefer another name. `DB_NAME` overrides any database name embedded in the connection URI.

Generate a strong JWT secret, for example:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Seed the admin account:

```bash
npm run seed:admin
```

The seed uses `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` from `server/.env`. It is idempotent: an existing account is updated with the configured name, role, and password. Re-running it is safe. It refuses to run against production unless explicitly forced with `--force`.

Seed seven upcoming demo events for local browsing:

```bash
npm run seed:demo
```

Demo events use stable event codes, so re-running the seed updates them rather than creating duplicates.

Start the API:

```bash
npm run dev:server
```

- API: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

The API reloads automatically through `tsx watch` while you edit `server/src`.

#### Backend tests

The integration suite uses a real MongoDB database. It connects to `MONGODB_URI_TEST` when provided; otherwise it uses `MONGODB_URI` with `TEST_DB_NAME`. The default test database is `event_ticket_booking_test`. The setup refuses to clear a database whose name does not end in `_test`.

```bash
npm test --workspace server
```

### 3. Set up the frontend

The client needs no environment file for local development. Vite proxies `/api` to `http://localhost:5000`, so start the API first.

```bash
npm run dev:client
```

- Client: `http://localhost:5173`

If the API runs elsewhere, set `VITE_API_URL` before starting the client. The client defaults to the same-origin `/api` path when the variable is omitted.

```bash
VITE_API_URL=http://localhost:5000/api npm run dev:client
```

#### Frontend tests

```bash
npm test --workspace client
npm run test:watch --workspace client
```

The client suite uses Vitest, jsdom, React Testing Library, and user-event. It mocks the API layer and exercises authentication, protected routing, discovery/search, booking, cancellation, and admin event management.

### 4. Run both workspaces together

```bash
npm run dev
```

This starts the API and client with one command. Use `Ctrl+C` to stop both processes.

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
| `VITE_API_URL`     | Optional client API base URL; defaults to `/api`  |

## Deploy to Vercel

The repository deploys as one Vercel project. Vercel serves the React build from `client/dist` and runs the Express API through `api/index.ts` as a Vercel Function. MongoDB Atlas stays external. No separate backend host is required.

1. Create a MongoDB Atlas cluster, database user, and connection string. Allow Vercel's dynamic function IPs by adding `0.0.0.0/0` to Atlas network access, or use Atlas PrivateLink if your plan supports it.
2. Import this repository into Vercel. Leave **Root Directory** empty, choose **Other** as the framework preset, and let `vercel.json` define the client build and output directory.
3. Add these Production environment variables in Vercel:

| Variable         | Value                                                    |
| ---------------- | -------------------------------------------------------- |
| `MONGODB_URI`    | Production Atlas connection string                       |
| `DB_NAME`        | Production database name                                 |
| `JWT_SECRET`     | Random signing secret, at least 32 characters            |
| `JWT_EXPIRES_IN` | Token lifetime, for example `1d`                         |
| `BCRYPT_ROUNDS`  | Password hashing cost, for example `10`                  |
| `CORS_ORIGIN`    | Deployed URL, for example `https://stagepass.vercel.app` |

`PORT` is not needed on Vercel. `VITE_API_URL` is also not needed because the client and API share the same origin and the client defaults to `/api`.

4. Deploy. Vercel builds the client with `npm run build --workspace client` and exposes `GET /api/health` from the function.
5. Seed the production admin once from your machine. Use the same production values and pass `--force`:

```bash
cd server
MONGODB_URI="mongodb+srv://..." \
DB_NAME="event_ticket_booking" \
JWT_SECRET="replace-with-a-random-secret-at-least-32-characters" \
ADMIN_NAME="StagePass Admin" \
ADMIN_EMAIL="admin@stagepass.dev" \
ADMIN_PASSWORD="replace-with-a-strong-password" \
NODE_ENV=production \
npx tsx src/scripts/seedAdmin.ts --force
```

The serverless entry caches the Mongoose connection across warm function invocations. Cold starts may add a short delay to the first API request. SPA routes fall back to `index.html`; `/api/*` is routed to the function.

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

| Script                                  | Purpose                             |
| --------------------------------------- | ----------------------------------- |
| `npm run dev`                           | Run the API and client together     |
| `npm run dev:server`                    | Run only the API                    |
| `npm run dev:client`                    | Run only the client                 |
| `npm run build`                         | Build all workspaces                |
| `npm test`                              | Run all test suites                 |
| `npm run test:coverage`                 | Run all test suites with coverage   |
| `npm run test --workspace client`       | Run only the client tests           |
| `npm run test:watch --workspace client` | Run client tests in watch mode      |
| `npm run lint`                          | Lint all workspaces                 |
| `npm run typecheck`                     | Type-check all workspaces           |
| `npm run format`                        | Format the repository with Prettier |
| `npm run format:check`                  | Check formatting without writing    |
| `npm run seed:admin`                    | Create or update the admin account  |
| `npm run seed:demo`                     | Create or update seven demo events  |

## Testing

The backend follows a red-green-refactor workflow with integration tests against a dedicated MongoDB test database. The client uses React Testing Library with Vitest and jsdom to cover auth validation, protected routing, event discovery and search, booking, cancellation, and admin event management.

Run both suites from the repository root:

```bash
npm test
```

Run the client suite on its own, with an optional watch mode:

```bash
npm run test --workspace client
npm run test:watch --workspace client
```

Coverage is available for each workspace with:

```bash
npm run test:coverage
```

### Test report

Latest verified run: 13 December 2026, from the repository root.

| Suite                                                       | Test files |   Tests | Result         | Duration |
| ----------------------------------------------------------- | ---------: | ------: | -------------- | -------: |
| Backend — Vitest, Supertest, MongoDB test database          |         14 |     111 | 111 passed     |  80.00 s |
| Frontend — Vitest, React Testing Library, jsdom, user-event |          9 |      29 | 29 passed      |   3.88 s |
| **Total**                                                   |     **23** | **140** | **140 passed** |        — |

```text
server  Test Files  14 passed (14)
        Tests       111 passed (111)

client  Test Files   9 passed (9)
        Tests        29 passed (29)
```

Additional repository checks:

| Command                | Result |
| ---------------------- | ------ |
| `npm run lint`         | Passed |
| `npm run typecheck`    | Passed |
| `npm run build`        | Passed |
| `npm run format:check` | Passed |

Client coverage from `npm run test:coverage --workspace client`:

| Metric     | Coverage |
| ---------- | -------: |
| Statements |  70.93 % |
| Branches   |  59.85 % |
| Functions  |  61.61 % |
| Lines      |  71.65 % |

The backend suite covers registration, login, token verification, authentication and admin middleware, event CRUD and search, event detail, booking limits, concurrent seat updates, cancellation, booking statistics, and the Vercel entrypoint. The client suite covers stored auth, login and registration validation, protected routing, the public landing page, event discovery and search, the booking dialog, bookings/cancellation, and the admin dashboard.
