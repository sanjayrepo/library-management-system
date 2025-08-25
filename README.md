# Library Management System - Backend API

Simple RESTful API built with Node.js, Express, and MongoDB (via Mongoose).

## System Design

### High-level overview
- **Frontend**: React app (Vite) in `client/`. Fetches data from backend, displays available books, provides checkout/return forms.
- **Backend**: Node.js + Express in `src/` following MVC. Exposes REST endpoints and encapsulates business logic in services.
- **Database**: MongoDB (Atlas or local). Mongoose ODM handles schemas, validation, and atomic updates.

### Technologies
- **Frontend**: React, Vite, React Query (server-state), Fetch API, CSS
- **Backend**: Node.js, Express, Mongoose, dotenv, CORS
- **Database**: MongoDB

### Data Models
- **Book** (`books` collection):
  - `title: String` (required, indexed)
  - `author: String` (required, indexed)
  - `isbn: String` (required, unique, indexed)
  - `isAvailable: Boolean` (default: true, indexed)
  - `checkedOutBy: ObjectId(User) | null` (reference to `User`)
  - `checkedOutAt: Date | null`

- **User** (`users` collection):
  - `name: String` (required, indexed)
  - `email: String` (required, unique)
  - `memberId: String` (required, unique)

- **Transaction** (conceptual audit trail):
  - `bookId: ObjectId`
  - `userId: String`
  - `action: 'checkout' | 'return'`
  - `timestamp: Date`

These additional models (User, Transaction) are documented for system design completeness and can be implemented as future work.

### API Endpoints
- `GET /api/books` — List available books. Supports `?page` and `?limit`.
- `POST /api/checkout` — Checkout a book. Body: `{ bookId, userId }` where `userId` is a `User._id` string.
- `POST /api/return` — Return a book. Body: `{ bookId }`.

## Architecture (MVC)

- Models: `src/models/Book.js`
- Services: `src/services/booksService.js` (business logic and DB access)
- Controllers: `src/controllers/booksController.js` (HTTP handling)
- Routes: `src/routes/books.js` (maps endpoints to controllers)

## Endpoints

- `GET /api/books`: Return list of available books (where `isAvailable = true`). Supports pagination with `?page=<number>&limit=<number>` (defaults: page=1, limit=20, max limit=100). Uses `lean()` and projections for faster reads.
- `POST /api/checkout`: Body `{ bookId, userId }`. Atomically checks out a book.
- `POST /api/return`: Body `{ bookId }`. Atomically returns a book.

## Why MongoDB?

- Flexible schema for evolving book attributes.
- Built-in atomic updates with `findOneAndUpdate` enable safe concurrent checkouts.
- Mature ecosystem (Mongoose), horizontal scalability with replica sets/sharding.

## Data Model

Book document:

```
{
  title: String,
  author: String,
  isbn: String (unique),
  isAvailable: Boolean,
  checkedOutBy: String | null,
  checkedOutAt: Date | null
}
```

Indexes: `isbn` (unique), `title`, `author`, `isAvailable`.

## Setup

1. Install dependencies:
   - `npm install`
2. Create `.env` from example:
   - `copy .env.example .env` (Windows) or `cp .env.example .env`
   - Set `MONGODB_URI` to your Mongo instance.
3. Seed sample data (optional):
   - `npm run seed`
4. Run the server:
   - Dev: `npm run dev`
   - Prod: `npm start`

Server boots on `PORT` (default 3000).

## MongoDB Connection

Connection code is in `src/config/db.js`. It uses connection pooling (`maxPoolSize`) and `serverSelectionTimeoutMS` for reliability. Environment variable `MONGODB_URI` is required.

## Performance Considerations

- Atomic operations: Checkout/return use `findOneAndUpdate` filters (`isAvailable` state) to prevent race conditions under concurrency.
- Indexes: Queries filter by `isAvailable` and look up by `_id`/`isbn`. Proper indexes ensure O(log n) operations on large collections.
- Projection: Responses omit internal fields to keep payloads small.
- Pooling: Mongoose connection with `maxPoolSize` handles concurrent requests efficiently.
- Pagination-ready: `GET /api/books` can add `limit`/`skip` query params in future without schema changes.

## Request Examples

Checkout:

```
POST /api/checkout
Content-Type: application/json
{
  "bookId": "<mongo_id>",
  "userId": "user-123"
}
```

---

# Frontend (React + Vite)

- Located in `client/` created with Vite React template.
- State management: React Query for server-state (caching, mutations, refetch), local component state for form inputs.
- API base URL configurable via `VITE_API_BASE` env.

## Run Frontend

```
cd client
npm install
npm run dev
```

## Screens

- Homepage lists available books with pagination.
- Checkout form posts to `/api/checkout`.
- Return form posts to `/api/return`.

Return:

```
POST /api/return
Content-Type: application/json
{
  "bookId": "<mongo_id>"
}
```


