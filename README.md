# TicTacToe ✦ — Full Stack App

React + Node/Express + MongoDB

---

## Project Structure

```
ttt-fullstack/
├── backend/          ← Node + Express + MongoDB
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── .env.example
└── frontend/         ← React app
    └── src/
        ├── components/
        ├── context/
        ├── pages/
        └── utils/
```

---

## Setup & Run

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env → set MONGO_URI and JWT_SECRET
npm install
npm start
# Server runs on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
npm start
# App runs on http://localhost:3000
```

---

## Features

- **Register / Login** — JWT auth, passwords hashed with bcrypt
- **Player vs Player** — two players take turns on same device
- **Player vs AI** — choose X or O, minimax AI with alpha-beta pruning
- **Grid size 3–10** — win condition = full row/col/diagonal
- **Game History** — saved to MongoDB, paginated table, delete single or all
- **Score Board** — live per-session scores
- **Settings** — dark/light mode toggle, clear history, logout
- **Dark / Light mode** — smooth toggle, preference persisted
- **Responsive** — works on mobile, tablet, desktop
- **No double popup bug** — popup fires exactly once per game end

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/register | ✗ | Create account |
| POST | /api/auth/login | ✗ | Login, get JWT |
| GET | /api/auth/me | ✓ | Get current user |
| POST | /api/games | ✓ | Save game result |
| GET | /api/games/history | ✓ | Get user history |
| DELETE | /api/games/:id | ✓ | Delete one game |
| DELETE | /api/games | ✓ | Delete all games |
