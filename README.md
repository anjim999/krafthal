# KraftCal 🗓️

**Smart Meeting Scheduling System**

A full-stack application with **microservice architecture** to manage meeting schedules with zero conflicts.

## 🏗️ Architecture

```
Client (React) → Gateway (Port 5000) → Core Server (Port 3000) → PostgreSQL (Neon)
                     ↕
              Redis (Upstash)
```

## 📁 Project Structure

```
kraftcal/
├── gateway/         # API Gateway (Auth, Rate Limiting, Redis Caching, Proxy)
├── server/          # Core Backend (Node.js + Express + Sequelize)
└── client/          # Frontend (React + Vite + Tailwind)
```

## 🚀 Quick Start

### 1. Core Backend
```bash
cd server
npm install
npm run dev    # Runs on port 3000
```

### 2. API Gateway
```bash
cd gateway
npm install
npm run dev    # Runs on port 5000
```

### 3. Frontend
```bash
cd client
npm install
npm run dev    # Runs on port 5173
```

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, Tailwind CSS |
| Gateway | Express, Redis (Upstash), Rate Limiter |
| Backend | Node.js, Express, Sequelize ORM |
| Database | PostgreSQL (Neon) |
| Auth | JWT, BcryptJS |
| Caching | Upstash Redis |

## ✨ Features

- ✅ User Registration & Login (JWT)
- ✅ Meeting CRUD Operations
- ✅ **Conflict Detection** (No overlapping time slots)
- ✅ API Gateway with request proxying
- ✅ Redis Caching (Upstash)
- ✅ Rate Limiting (General + Auth)
- ✅ Winston Logging
- ✅ Soft Deletes (Paranoid)
- ✅ Pagination
- ✅ Password Reset via OTP
- ✅ Proper HTTP status codes & validation

---

Built for **Kraftshala Backend Internship Assignment**
