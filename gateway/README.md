# KraftCal API Gateway 🚪

This service acts as the entry point for all API traffic. It handles authentication, rate limiting, and caching before forwarding requests to the core backend.

## Tech Stack
- **Express**: for handling HTTP requests
- **http-proxy-middleware**: for forwarding to the `server`
- **@upstash/redis**: for serverless Redis caching
- **Winston**: for structured logging

## Features

1. **Authentication Wrapper**
   - Validates JWT tokens so only "authenticated" traffic hits the core service.
   - Attach user metadata (`x-user-id`, `x-user-email`) to headers.

2. **Rate Limiting**
   - **General API**: 100 requests per 15 minutes.
   - **Login Attempts**: 10 requests per 15 minutes (stricter security).

3. **Smart Caching (Redis)**
   - Caches `GET /meetings` for 60 seconds.
   - Invalidates cache automatically when a meeting is created, updated, or deleted.

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure .env**
   ```env
   GATEWAY_PORT=5000
   CORE_SERVICE_URL=http://localhost:3000
   UPSTASH_REDIS_REST_URL=...
   UPSTASH_REDIS_REST_TOKEN=...
   ```

3. **Start Gateway**
   ```bash
   npm run dev
   ```

## API Proxy Map

| Method | Route | Target (Core Service) | Features |
|---|---|---|---|
| POST | `/users` | `CORE:3000` | Passthrough |
| POST | `/users/login` | `CORE:3000` | Rate Limit (Login) |
| GET | `/meetings` | `CORE:3000` | Auth + Redis Cache (60s) |
| POST | `/meetings` | `CORE:3000` | Auth + Invalidate Cache |
