# SkillSwap – Peer-to-Peer Skill Exchange Platform

## Overview

SkillSwap is a MERN application where people list skills they can teach, find peers
who want to swap, and talk to them in the app.

**Tech:** React (Vite), React Router, Axios, Tailwind CSS · Node.js, Express ·
MongoDB, Mongoose · JWT, bcrypt · express-validator · Jest, Supertest

## Features

- **Auth:** register, log in, log out; bcrypt password hashing; JWT sent in the `Authorization` header; protected frontend routes.
- **Roles:** `user` and `admin`, enforced by `authenticate` and `authorize(...roles)` middleware, plus ownership checks.
- **Profiles:** name, bio, location, skills I can teach, skills I want to learn.
- **Listings:** create, view, edit and delete "teach" or "learn" listings.
- **Search:** keyword search (MongoDB text index) with category and level filters.
- **Matching:** mutual matches first, then partial ones, each showing why it matched.
- **Messaging:** one-to-one conversations over REST, refreshed by polling.
- **Admin:** view all users; remove any user or listing.

## Architecture

```mermaid
flowchart LR
  A["React app (Vite, :5173)<br/>pages · AuthContext · Axios"]
  B["Express REST API (:5000)<br/>routes → middleware → controllers"]
  C[("MongoDB<br/>Mongoose models")]
  A -- "HTTP /api + Bearer JWT (via Vite proxy)" --> B
  B -- "Mongoose queries" --> C
```

Request pipeline on the server:

```
route → authenticate → authorize / requireParticipant → validators → validate → controller → errorHandler (on any throw)
```

(Not every route needs every step.)

## Auth flow

```mermaid
sequenceDiagram
  participant R as React
  participant E as Express
  participant D as MongoDB
  R->>E: POST /api/auth/login (email, password)
  E->>D: find user by email (+passwordHash)
  E->>E: bcrypt.compare
  E-->>R: 200 { token, user }
  R->>R: store token in localStorage
  R->>E: request with Authorization: Bearer token
  E->>E: authenticate: jwt.verify (signature, expiry)
  E->>D: load user by id from token
  E->>E: authorize(role) or ownership check
  E-->>R: 200 / 401 / 403
```

- The token payload holds only the user id (`sub`) and timestamps. The role is read from the database on each request.
- Logout deletes the token in the browser. There is no refresh token and no server-side token blacklist.

## Data model

```mermaid
erDiagram
  USER ||--o{ LISTING : owns
  USER }o--o{ CONVERSATION : "participates in (exactly 2)"
  CONVERSATION ||--o{ MESSAGE : contains
  USER ||--o{ MESSAGE : sends
  USER {
    string name
    string email "unique, lowercase"
    string passwordHash
    string role "user | admin"
    string bio
    string location
    string_array skillsOffered
    string_array skillsWanted
  }
  LISTING {
    ObjectId owner
    string title
    string skill
    string category "enum"
    string level "beginner | intermediate | advanced"
    string type "teach | learn"
    string description
  }
  CONVERSATION {
    ObjectId_array participants
    date lastMessageAt
  }
  MESSAGE {
    ObjectId conversation
    ObjectId sender
    string text
    date createdAt
  }
```

### Indexes

| Collection | Index | Used by |
|---|---|---|
| users | `email` (unique) | login, duplicate prevention |
| users | `skillsOffered`, `skillsWanted` (multikey) | matching |
| listings | text on `title`, `skill`, `description` | keyword search |
| listings | `{ category, level }` | category and category + level filters (not level alone) |
| listings | `owner` | profile page, admin user removal |
| conversations | `participants` (multikey) | "my conversations" |
| messages | `{ conversation, createdAt }` | loading a thread in order |

## REST API

All routes except register and login require `Authorization: Bearer <token>`.

| Method | Path | Access | Success | Errors |
|---|---|---|---|---|
| POST | `/api/auth/register` | public | 201 | 400, 409 |
| POST | `/api/auth/login` | public | 200 | 400, 401 |
| GET | `/api/auth/me` | logged in | 200 | 401 |
| GET | `/api/users/:id` | logged in | 200 (user + listings) | 400, 401, 404 |
| PATCH | `/api/users/me` | own profile | 200 | 400, 401 |
| GET | `/api/users/matches` | logged in | 200 | 401 |
| GET | `/api/listings?q=&category=&level=` | logged in | 200 | 400, 401 |
| GET | `/api/listings/:id` | logged in | 200 | 400, 401, 404 |
| POST | `/api/listings` | logged in | 201 | 400, 401 |
| PATCH | `/api/listings/:id` | owner | 200 | 400, 401, 403, 404 |
| DELETE | `/api/listings/:id` | owner | 204 | 400, 401, 403, 404 |
| GET | `/api/conversations` | own list | 200 | 401 |
| POST | `/api/conversations` `{ recipientId }` | logged in | 201 new, 200 existing | 400, 401, 404 |
| GET | `/api/conversations/:id/messages` | participant | 200 | 400, 401, 403, 404 |
| POST | `/api/conversations/:id/messages` `{ text }` | participant | 201 | 400, 401, 403, 404 |
| GET | `/api/admin/users` | admin | 200 | 401, 403 |
| DELETE | `/api/admin/users/:id` | admin | 204 | 400 (self), 401, 403, 404 |
| DELETE | `/api/admin/listings/:id` | admin | 204 | 400, 401, 403, 404 |

Unexpected server errors return 500. Errors have the shape `{ "message": "..." }`;
validation errors also include an `errors` array.

## Setup

Requirements: Node.js 20.19+ or 22.12+, and MongoDB running locally.

Install and configure the server:

```bash
cd server
npm install
cp .env.example .env    # then set JWT_SECRET
```

Load the demo data and start the API (still in `server/`):

```bash
npm run seed
npm start
```

In a second terminal, start the client:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173.

> `npm run seed` empties the `users`, `listings`, `conversations` and `messages`
> collections of the database in `MONGO_URI` before inserting demo data.

## Environment variables

| File | Variable | Purpose | Default |
|---|---|---|---|
| `server/.env` | `PORT` | API port | `5000` |
| `server/.env` | `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/skillswap_platform` |
| `server/.env` | `JWT_SECRET` | signs tokens (required) | none |
| `server/.env` | `JWT_EXPIRES_IN` | token lifetime | `1d` |
| `client/.env` (optional) | `API_PROXY_TARGET` | where Vite forwards `/api` | `http://localhost:5000` |
| shell (optional) | `MONGO_URI_TEST` | test database; name must end in `_test` | `mongodb://127.0.0.1:27017/skillswap_test` |

`.env` files are git-ignored; only `.env.example` files are committed.

## Tests

With MongoDB running:

```bash
cd server
npm test
```

Jest and Supertest run against a separate `skillswap_test` database, which is
dropped before and after each test file. Covered: register and login, 401 without
a token, 403 on another user's listing, admin removals, messaging blocked for
non-participants, search, matching order and validation.

## Demo logins (seed data, local use only)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@skillswap.test` | `Admin@12345` |
| User | `aisha@skillswap.test` | `Password@123` |

All other seeded users (for example `diego@skillswap.test`) use the user password.
Aisha has two mutual matches and three partial matches.

## Known limitations

- Search matches whole words (with English stemming), not partial words.
- Matching compares skill names exactly (ignoring case and spaces), so "js" and "javascript" differ. It uses profile skills, not listings.
- Lists are not paginated, and each poll reloads the whole thread.
- The token is stored in `localStorage`, and it cannot be revoked before expiry except by deleting the account.
- Two simultaneous "start conversation" requests for the same pair could create two conversations.
- There is no rate limiting on login.
- The Vite proxy is for development; a deployment would need a reverse proxy or CORS setup.
