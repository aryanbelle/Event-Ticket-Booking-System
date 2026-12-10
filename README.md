# Event Ticket Booking System

A full-stack event ticket booking platform built with a test-driven development workflow.

The complete assignment requirements are documented in [PROJECT.md](./PROJECT.md).

## Status

Repository foundation is set up. The Express API and React client scaffolds are the next steps.

## Planned stack

- **Backend:** Node.js, TypeScript, Express, Mongoose, MongoDB Atlas
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query
- **Testing:** Vitest, Supertest, React Testing Library, MSW

## Project structure

```text
.
├── client/   # React single-page application
├── server/   # Express REST API
└── PROJECT.md
```

The repository uses npm workspaces, so dependencies and scripts are managed from the root.

## Prerequisites

- Node.js 26 (see `.nvmrc`)
- npm 10 or newer
- A MongoDB Atlas cluster for the server phase

## Getting started

```bash
npm install
```

Environment files will be introduced with the server and client scaffolds. Never commit `.env` files.

## Root scripts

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
