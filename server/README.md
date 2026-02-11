# KraftCal Backend Service 🗓️

This service handles the core logic for the scheduling application. It manages users, meetings, and enforces the "no-overlap" booking rules.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express
- **Database**: PostgreSQL (via Neon)
- **ORM**: Sequelize
- **Auth**: JWT (Stateless)
- **Logs**: Winston
- **Tests**: Jest + Supertest

## Architecture

The project follows a modular structure where each feature (User, Meeting) is self-contained:

```text
src/
  modules/
    meeting/       # Booking logic
    user/          # Auth logic
  middlewares/     # Auth checks, error handling, rate limits
  config/          # DB connection
  utils/           # Helpers (logger, cache, response)
  app.js           # App setup
  server.js        # Entry point
```

## Setup & Run

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file with:
   ```env
   PORT=3000
   DATABASE_URL=postgres://...
   JWT_SECRET=your_secret
   ```

3. **Start Dev Server**
   ```bash
   npm run dev
   ```

## Key Features

### Conflict Detection
The core business rule is handled in `MeetingService`. We check for overlaps before any insert/update:
```javascript
// Rule: (StartA < EndB) and (EndA > StartB)
{
  [Op.and]: [
    { startTime: { [Op.lt]: newEndTime } },
    { endTime: { [Op.gt]: newStartTime } }
  ]
}
```

### Caching & Performance
- We use **Redis** (via the Gateway) to cache GET requests.
- Database columns `startTime`, `endTime`, and `userId` are indexed for faster lookups.

## Testing
Run the unit and integration tests:
```bash
npm test
```
