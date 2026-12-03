# Reminders – Full-Stack CRUD

A small reminders app: sign up, sign in and manage your own reminders (create, read, update, delete) with search, filtering, sorting and pagination.
Built for the Web Programming course (full-stack CRUD project).

## Features

- Email + password authentication with **Auth.js** (Credentials provider, passwords hashed with bcrypt)
- Sign in, sign out, session available on the Express backend and in the React frontend
- Protected pages (redirect to `/signin`) and protected API routes (`401` without a session)
- Each user only sees and edits **their own** reminders (`404` for other users' records)
- Reminders: title, notes, status (pending/done), priority, due date
- List with **pagination**, **search**, **status filter** and **sorting** (state kept in the URL)
- Detail view, create/edit form with client- and server-side validation, delete with confirmation dialog
- Loading, empty and error states; responsive layout
- Prisma seed script with demo data, Docker Compose for PostgreSQL

## Tech stack

| Layer          | Technology                                                   |
| -------------- | ------------------------------------------------------------ |
| Frontend       | React 18, Vite, TypeScript, React Router, TanStack Query     |
| Backend        | Node.js, Express 4, TypeScript, Zod                          |
| Database       | **PostgreSQL**                                               |
| ORM            | Prisma 6 (Prisma Migrate)                                    |
| Authentication | Auth.js (`@auth/express`), JWT session in an httpOnly cookie |
| Quality        | ESLint + Prettier                                            |

## Project structure

```
├── client/                 React app (Vite)
│   └── src/
│       ├── api/            fetch wrapper, Auth.js client calls, reminders API
│       ├── auth/           AuthContext (session state)
│       ├── components/     Layout, ProtectedRoute, ReminderForm, ConfirmDialog...
│       ├── hooks/          TanStack Query hooks, useDebounce
│       ├── lib/            Zod form schemas, date helpers
│       └── pages/          SignIn, Register, List, Detail, Form, NotFound
├── server/                 Express API
│   ├── prisma/             schema.prisma, seed.ts
│   └── src/
│       ├── config/         env validation, Prisma client, Auth.js config
│       ├── middleware/     requireAuth, validate, error handler
│       ├── routes/         URL -> controller wiring
│       ├── controllers/    HTTP layer (req/res)
│       ├── services/       business logic + Prisma queries
│       └── schemas/        Zod schemas
├── docker-compose.yml      local PostgreSQL
└── .env.example
```

## Prerequisites

- Node.js 20 or newer
- PostgreSQL 14+ (or Docker, to use the provided `docker-compose.yml`)

## Installation

```bash
# 1. install dependencies for client and server (npm workspaces)
npm install

# 2. start PostgreSQL (skip if you already have one)
docker compose up -d

# 3. configure environment variables
cp .env.example server/.env
#    then edit server/.env (see the table below)

# 4. create the tables and generate the Prisma client
npm run db:migrate          # runs `prisma migrate dev` (asks for a migration name, e.g. "init")

# 5. load demo data (optional)
npm run db:seed

# 6. start client and server together
npm run dev
```

- Client: <http://localhost:5173>
- API: <http://localhost:3001>

After seeding you can sign in with **demo@example.com / password123**.

## Environment variables

Defined in `.env.example` (copy it to `server/.env`):

| Variable       | Description                                                              |
| -------------- | ------------------------------------------------------------------------ |
| `DATABASE_URL` | PostgreSQL connection string                                             |
| `AUTH_SECRET`  | Secret used to sign the session JWT (`openssl rand -base64 32`)          |
| `CLIENT_URL`   | Origin of the React app, used for CORS (default `http://localhost:5173`) |
| `PORT`         | API port (default `3001`)                                                |
| `VITE_API_URL` | _(client, optional)_ API origin, default `http://localhost:3001`         |

No secrets are committed: `.env` files are git-ignored.

## Scripts

| Command              | What it does                                   |
| -------------------- | ---------------------------------------------- |
| `npm run dev`        | Client + server in watch mode                  |
| `npm run build`      | Production build of server and client          |
| `npm run db:migrate` | `prisma migrate dev` (create/apply migrations) |
| `npm run db:seed`    | Seed demo user and reminders                   |
| `npm run db:studio`  | Open Prisma Studio                             |
| `npm run lint`       | ESLint                                         |
| `npm run format`     | Prettier                                       |
| `npm run typecheck`  | TypeScript check for both packages             |

## Authentication

Auth.js is mounted in Express at `/auth/*` (`server/src/app.ts`, config in `server/src/config/auth.ts`).
Credentials sign-in requires the **JWT session strategy**, so the session is a signed httpOnly cookie and the
`Account`/`Session`/`VerificationToken` tables are not needed (they are only used with database sessions or
OAuth/email providers). The `requireAuth` middleware reads the session with `getSession()`.

The browser client talks to the Auth.js REST endpoints (`client/src/api/auth.ts`):
`GET /auth/csrf`, `POST /auth/callback/credentials`, `GET /auth/session`, `POST /auth/signout`.
Registration is a normal API route (`POST /api/register`) because Auth.js does not create users.

> Cookies are `SameSite=Lax`, so the client and the API must be on the same site (e.g. `localhost` with different
> ports in development, or subdomains of one domain in production).

## API documentation

All errors are JSON: `{ "error": "message", "details": { "field": ["message"] } }` (`details` only on validation errors).

### Auth

| Method   | Endpoint        | Description                                                                       | Auth |
| -------- | --------------- | --------------------------------------------------------------------------------- | ---- |
| GET/POST | `/auth/*`       | Auth.js routes (sign in/out, session)                                             | –    |
| POST     | `/api/register` | Create an account `{ email, password, name? }` → `201`, `409` if the email exists | –    |
| GET      | `/api/health`   | Health check                                                                      | –    |

### Reminders

| Method    | Endpoint             | Description                                  | Success | Errors              |
| --------- | -------------------- | -------------------------------------------- | ------- | ------------------- |
| GET       | `/api/reminders`     | List my reminders (pagination, search, sort) | `200`   | `400`, `401`        |
| GET       | `/api/reminders/:id` | Get one reminder                             | `200`   | `401`, `404`        |
| POST      | `/api/reminders`     | Create a reminder                            | `201`   | `400`, `401`        |
| PUT/PATCH | `/api/reminders/:id` | Update a reminder (partial body allowed)     | `200`   | `400`, `401`, `404` |
| DELETE    | `/api/reminders/:id` | Delete a reminder                            | `204`   | `401`, `404`        |

**Query parameters for `GET /api/reminders`**

| Param      | Default     | Values                                          |
| ---------- | ----------- | ----------------------------------------------- |
| `page`     | `1`         | integer ≥ 1                                     |
| `pageSize` | `10`        | 1–50                                            |
| `search`   | –           | text matched against title and notes            |
| `status`   | –           | `PENDING` \| `DONE`                             |
| `priority` | –           | `LOW` \| `MEDIUM` \| `HIGH`                     |
| `sortBy`   | `createdAt` | `createdAt` \| `dueAt` \| `title` \| `priority` |
| `order`    | `desc`      | `asc` \| `desc`                                 |

Response: `{ items, total, page, pageSize, totalPages }`.

**Reminder body**

```json
{
  "title": "Call the dentist",
  "description": "Ask about Thursday",
  "status": "PENDING",
  "priority": "HIGH",
  "dueAt": "2026-12-01T09:30:00.000Z"
}
```

Only `title` is required on create. Unknown fields (e.g. `userId`) are ignored, which prevents mass assignment.

## Security notes

- Passwords hashed with bcrypt (cost 12); secrets only in environment variables
- All request bodies, query strings and params validated with Zod
- Every reminder query is filtered by the authenticated user's id
- `helmet` headers and CORS restricted to `CLIENT_URL` with `credentials: true`
- Not included (out of scope for this exercise): rate limiting, email verification, password reset

## Possible extensions

Categories/tags (second resource), role-based access, tests (Vitest + Supertest), OpenAPI docs, CI with GitHub Actions, deployment.
