# KraftCal Frontend 🖥️

Modern React application for the KraftCal scheduling system. Built with Vite and styled for a premium user experience.

## Tech Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Tailwind CSS + Custom CSS (Glassmorphism)
- **Routing**: React Router DOM (v6)
- **State**: Context API (AuthContext)
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Notifications**: React Hot Toast

## Features
- **Modern UI**: Clean, responsive dashboard with hover effects and animations.
- **Auth Flow**: Complete login/register/logout with protected routes.
- **Dashboard**: View, create, and manage meetings in real-time.
- **Smart Validation**: Instant feedback on form inputs.

## Setup & Run

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start Dev Server**
   ```bash
   npm run dev
   ```
   Runs on `http://localhost:5173` by default.

## Key Components
- `AuthContext`: Manages global user session & token.
- `DashboardPage`: Main view for listing and managing meetings.
- `LoginPage` / `RegisterPage`: Authentication forms.
- `Button` / `Input`: Reusable UI components.

## API Integration
Connects to the API Gateway at `http://localhost:5000` via Axios interceptors which automatically attach the JWT token.
