# Library Management System - Backend API

Simple RESTful API built with Node.js, Express, and MongoDB (via Mongoose).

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

Return:

```
POST /api/return
Content-Type: application/json
{
  "bookId": "<mongo_id>"
}
```


