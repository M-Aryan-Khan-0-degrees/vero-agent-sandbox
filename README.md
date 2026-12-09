# Shop backend

A small online shop backend written in TypeScript with no runtime dependencies.
It uses `node:http`, `node:crypto` and an in-memory data layer, so it starts with
nothing to install except the TypeScript compiler.

## Layout

| Folder | Purpose |
|---|---|
| `src/handlers` | HTTP handlers (auth, catalog, orders, reports) |
| `src/services` | Business logic (users, catalog, orders, checkout, payments stub, reports) |
| `src/db` | In-memory tables and a tiny SQL-like reader |
| `src/auth` | Password hashing, signed tokens, request guards |
| `src/utils` | Money, validation and HTTP helpers |

## Run

```
npm install
npm run build
npm start
```

The server listens on `PORT` (default 3000). Demo data is seeded at start-up:
an admin (`admin@shop.test`) and a customer (`ada@shop.test`), both with the
password `demo-password`, and a handful of products.

## Endpoints

| Method | Path | Notes |
|---|---|---|
| GET | `/health` | Liveness check |
| POST | `/auth/register` | Create a customer account |
| POST | `/auth/login` | Returns a bearer token |
| GET | `/auth/me` | Current user |
| GET | `/products` | Active products |
| GET | `/products/:id` | One product |
| POST | `/checkout` | Buy a cart; prices come from the catalog |
| GET | `/orders` | Orders of the signed-in user |
| GET | `/orders/:id` | One order |
| GET | `/reports/sales` | Admin: sales summary |
| GET | `/reports/top-products` | Admin: best sellers |
| GET | `/reports/low-stock` | Admin: products running low |

## Configuration

| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn` or `error` |
| `TOKEN_SECRET` | random per start | Key used to sign bearer tokens |

## Notes

`src/node-shims.d.ts` declares the few Node APIs the code uses so the project
builds without `@types/node`. Delete it if you add `@types/node` as a dev dependency.
