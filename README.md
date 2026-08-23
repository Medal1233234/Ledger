# Ledger — Full-Stack To-Do List App

A production-ready task manager built with a React (Vite) frontend and an Express + MongoDB REST API backend. Users sign up, log in with JWT-based authentication, and manage a personal, persisted list of tasks. Every task action in the UI is backed by a real API call — there is no mock data.

## Features

- Email/password signup and login with hashed passwords (bcrypt) and JWT auth
- Protected `/dashboard` route — unauthenticated visitors are redirected to `/login`
- Full task CRUD: create, edit, mark complete/incomplete, delete
- Tasks are scoped per user — no one can see or modify another user's tasks
- Loading skeletons/spinners for every async action (fetch, login, signup, create, update, delete)
- Toast notifications for success and error states; the UI never crashes on an API error
- Centralized Axios client with a request interceptor that attaches the JWT automatically
- Responsive, accessible UI (labelled inputs, visible focus states, keyboard-friendly)

## Technology Stack

**Frontend:** React, Vite, React Router, Axios, plain CSS (design tokens, no framework)
**Backend:** Node.js, Express, MongoDB, Mongoose, JWT (`jsonwebtoken`), bcryptjs, dotenv, cors

## Project Structure

```
todo-fullstack/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # authController.js, taskController.js
│   ├── middleware/                # authMiddleware.js (JWT check), errorMiddleware.js
│   ├── models/                    # User.js, Task.js (Mongoose schemas)
│   ├── routes/                    # authRoutes.js, taskRoutes.js
│   ├── index.js                   # App entry point
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/            # TaskForm, TaskCard, ProtectedRoute
│   │   ├── pages/                 # Login, Signup, Dashboard
│   │   ├── services/api.js        # Centralized Axios instance + interceptor
│   │   ├── context/                # AuthContext, ToastContext
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js 18+ and npm
- A MongoDB instance — either local (`mongod`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

## 1. Installing Dependencies

```bash
# from the project root
cd backend && npm install
cd ../frontend && npm install
```

## 2. Starting MongoDB

**Option A — local MongoDB:**

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Or run it directly in a terminal
mongod --dbpath /path/to/your/data/directory
```

Verify it's running: `mongosh` should connect without errors.

**Option B — MongoDB Atlas (no local install):**

1. Create a free cluster at https://www.mongodb.com/atlas
2. Add your IP to the network access list (or allow access from anywhere for local dev)
3. Create a database user and copy the connection string, e.g.
   `mongodb+srv://<user>:<password>@cluster0.mongodb.net/todo_app`

## 3. Environment Variables

**Backend** — copy `backend/.env.example` to `backend/.env` and fill in real values:

```
PORT=4000
MONGO_URL=mongodb://127.0.0.1:27017/todo_app
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Generate a strong `JWT_SECRET`, e.g.: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

**Frontend** — copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_URL=http://localhost:4000
```

Never commit real `.env` files — both are already covered by `.gitignore`.

## 4. Starting the Backend

```bash
cd backend
npm run dev     # nodemon, auto-restarts on changes
# or: npm start
```

You should see:

```
MongoDB connected: <host>
Server running on http://localhost:4000
```

Check the health endpoint: `curl http://localhost:4000/api/health` → `{"status":"ok",...}`

## 5. Starting the Frontend

```bash
cd frontend
npm run dev
```

Open http://localhost:5173. Vite proxies nothing special — the frontend calls the backend directly at `VITE_API_URL`.

## API Endpoint Documentation

### Auth

| Method | Endpoint             | Access  | Body                                              | Notes                                  |
|--------|-----------------------|---------|----------------------------------------------------|-----------------------------------------|
| POST   | `/api/auth/signup`    | Public  | `{ name, email, password, confirmPassword }`       | Returns `{ token, user }`               |
| POST   | `/api/auth/login`     | Public  | `{ email, password }`                              | Returns `{ token, user }`               |
| GET    | `/api/auth/me`        | Private | —                                                   | Returns the authenticated user          |

### Tasks (all require `Authorization: Bearer <token>`)

| Method | Endpoint          | Body                                          | Notes                                  |
|--------|--------------------|------------------------------------------------|------------------------------------------|
| GET    | `/api/tasks`       | —                                                | List the current user's tasks           |
| GET    | `/api/tasks/:id`   | —                                                | Get a single task (must belong to user) |
| POST   | `/api/tasks`       | `{ title, description?, dueDate? }`             | Create a task                           |
| PUT    | `/api/tasks/:id`   | `{ title?, description?, dueDate?, isCompleted? }` | Full update                          |
| PATCH  | `/api/tasks/:id`   | any subset of the same fields                   | Partial update (used for toggling)      |
| DELETE | `/api/tasks/:id`   | —                                                | Delete a task                           |

**Status codes used:** `200` OK, `201` Created, `400` validation error, `401` missing/invalid JWT, `404` not found (including tasks belonging to another user), `500` unexpected server error.

## Testing Signup / Login

1. Go to http://localhost:5173/signup, create an account with a valid email and a password of 6+ characters.
2. You should be redirected to `/dashboard` automatically, already logged in.
3. Click **Logout**, then log back in from `/login` with the same credentials.
4. Try logging in with a wrong password — you should see a "Invalid email or password" toast, and the app should not crash.
5. Try visiting `/dashboard` directly in a private/incognito window (no session) — you should be redirected to `/login`.

## Testing CRUD Operations

1. **Create:** On the dashboard, fill in the "Add a new task" form and submit. The task should appear at the top of the list without a page reload.
2. **Edit:** Click **Edit** on a task, change the title/description/due date, and save. Confirm the card reflects the new values.
3. **Complete/Incomplete:** Click **Mark complete** — the card should visually change (strikethrough, green accent) and the status pill should flip. Click again to revert.
4. **Delete:** Click **Delete**. The task should disappear only after the request succeeds; if you stop the backend and try deleting, the task should remain and an error toast should appear.
5. **Persistence check:** Refresh the page (or restart the frontend) — all changes should still be there because they're stored in MongoDB, not local component state.
6. **Isolation check:** Sign up a second account in a different browser/incognito window and confirm it starts with an empty list and cannot see the first account's tasks.

## Preparing for a Public GitHub Repository

1. Double-check `.env` files are not tracked: `git status` should never show `backend/.env` or `frontend/.env`.
2. From the project root:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: full-stack To-Do List app"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```
3. In the pushed repo, confirm only `.env.example` files are present, never `.env`.
4. Add your live setup notes (e.g. Atlas cluster region, Node version used) to this README if they differ from the defaults here.

## Screenshots for Your Project Report

Suggested screenshots to capture for submission:

1. Signup page with a validation error showing (e.g. mismatched passwords)
2. Successful signup redirecting to the dashboard
3. Login page with an "Invalid email or password" error toast
4. Empty dashboard state ("Your ledger is empty")
5. Dashboard with several tasks, a mix of complete/incomplete/overdue
6. The edit-task form pre-filled with an existing task's data
7. A delete confirmation moment (task mid-deletion, showing the "Deleting…" state)
8. Dev tools Network tab showing a `Authorization: Bearer ...` header on a `/api/tasks` request
9. MongoDB Compass or `mongosh` showing the `users` and `tasks` collections with real data
10. Mobile viewport (browser dev tools responsive mode) showing the dashboard reflowed for a small screen

## Troubleshooting

- **`MONGO_URL is not defined`** — you haven't created `backend/.env` from `.env.example`.
- **CORS errors in the browser console** — make sure `CLIENT_ORIGIN` in `backend/.env` matches the URL the frontend is actually running on.
- **401 on every task request** — the token may have expired (`JWT_EXPIRES_IN`) or `VITE_API_URL` doesn't match the backend's actual port.
- **`E11000 duplicate key` on signup** — that email is already registered; the API correctly returns a 400 in this case.
