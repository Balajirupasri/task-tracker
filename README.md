# ✅ Task Tracker — Full Stack Task Management System

A full-stack **Task Tracker Web App** built with the **MERN-ish** stack (MongoDB, Express, React, Node.js) that lets users sign up, manage tasks, filter/search/sort them, and view simple analytics on their progress.

Built for: *Full Stack Assignment — Round 1*

---

## ✨ Features

- 🔐 **Authentication** — Signup/Login with JWT, hashed passwords (bcrypt), basic validation
- 📝 **Task Management** — Create, read, update, delete, and mark tasks complete
- 🔍 **Filtering & Search** — Filter by status/priority, search by title
- 📊 **Analytics Dashboard** — Total, completed, pending tasks + completion percentage
- 🎨 **Clean UI** — Task list view, modal create/update form, loading & error states
- 📄 **Pagination** — Paginated task list
- ↕️ **Sorting** — Sort by due date, priority, title, or newest
- 📱 **Responsive Design** — Works on mobile, tablet, and desktop
- 🌗 **Dark Mode** — Toggle from the navbar, persisted in localStorage
- 🛡️ **Technical Depth** — Global error-handling middleware, per-user data isolation, indexed MongoDB queries

---

## 🏗️ Tech Stack

| Layer     | Technology                              |
|-----------|------------------------------------------|
| Frontend  | React 18, Vite, React Router, Axios      |
| Backend   | Node.js, Express                         |
| Database  | MongoDB, Mongoose                        |
| Auth      | JWT + bcryptjs                           |
| Validation| express-validator                        |

---

## 📁 Project Structure

```
task-tracker/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # User & Task schemas
│   ├── middleware/                # auth (JWT) + global error handler
│   ├── controllers/              # auth & task business logic
│   ├── routes/                   # authRoutes, taskRoutes
│   ├── server.js                 # app entry point
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/axios.js          # axios instance + auth interceptor
│   │   ├── context/              # AuthContext, ThemeContext
│   │   ├── components/           # Navbar, TaskList, TaskForm, Analytics, Filters, Pagination...
│   │   ├── pages/                # Login, Register, Dashboard
│   │   └── styles/index.css
│   └── .env.example
└── README.md
```

---

## 🚀 Setup Steps

### Prerequisites
- Node.js v18+
- A MongoDB instance (local `mongod`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd task-tracker
```

### 2. Backend setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and set your own values:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/task-tracker
JWT_SECRET=some_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```
Run the server:
```bash
npm run dev      # nodemon (auto-restart)
# or
npm start
```
The API will run at `http://localhost:5000`.

### 3. Frontend setup
```bash
cd ../frontend
npm install
cp .env.example .env
```
Edit `.env`:
```
VITE_API_URL=http://localhost:5000/api
```
Run the dev server:
```bash
npm run dev
```
The app will run at `http://localhost:5173`.

### 4. Try it out
1. Open `http://localhost:5173`
2. Sign up for a new account
3. Create tasks, filter/search/sort them, mark them complete, and watch the analytics update

---

## 🔌 API Endpoints

Base URL: `/api`

### Auth
| Method | Endpoint             | Description               | Auth |
|--------|-----------------------|----------------------------|------|
| POST   | `/auth/register`      | Register a new user        | ❌   |
| POST   | `/auth/login`         | Log in, returns JWT        | ❌   |
| GET    | `/auth/me`             | Get current user profile   | ✅   |

### Tasks
| Method | Endpoint                    | Description                                                        | Auth |
|--------|-------------------------------|----------------------------------------------------------------------|------|
| GET    | `/tasks`                      | List tasks (supports `status`, `priority`, `search`, `sortBy`, `order`, `page`, `limit`) | ✅   |
| GET    | `/tasks/:id`                  | Get a single task                                                    | ✅   |
| POST   | `/tasks`                      | Create a task                                                        | ✅   |
| PUT    | `/tasks/:id`                  | Update a task                                                        | ✅   |
| PATCH  | `/tasks/:id/complete`         | Mark a task as Done                                                  | ✅   |
| DELETE | `/tasks/:id`                  | Delete a task                                                        | ✅   |
| GET    | `/tasks/analytics/summary`    | Get total/completed/pending counts + completion %                    | ✅   |

**Example — list tasks with filters:**
```
GET /api/tasks?status=Todo&priority=High&search=report&sortBy=dueDate&order=asc&page=1&limit=8
```

**Example — task object:**
```json
{
  "title": "Finish report",
  "description": "Q3 summary for the team",
  "status": "In Progress",
  "priority": "High",
  "dueDate": "2026-08-30"
}
```

All protected routes require the header:
```
Authorization: Bearer <token>
```

---

## 🧠 Design Decisions

- **JWT over sessions** — stateless auth keeps the backend simple to scale and avoids server-side session storage.
- **Per-user data isolation** — every task query is scoped with `{ user: req.user._id }` at the database level (not just the UI), so one user can never read or mutate another user's tasks even by guessing IDs.
- **Global error-handling middleware** — all controllers use an `asyncHandler` wrapper so thrown/rejected errors are funneled into one centralized `errorHandler`. It normalizes Mongoose `CastError`, `ValidationError`, duplicate-key errors, and JWT errors into consistent JSON responses instead of leaking stack traces.
- **MongoDB indexing** — compound indexes on `{ user, status }`, `{ user, priority }`, `{ user, dueDate }`, and a text index on `title` keep the common filter/search/sort queries fast as task volume grows, instead of full collection scans.
- **Aggregation for analytics** — the analytics endpoint uses a single MongoDB `$group` aggregation (grouping by status) instead of three separate `count()` calls, cutting round-trips to the database.
- **Server-side pagination, filtering, sorting** — done via query params and Mongo query/skip/limit rather than fetching everything and slicing client-side, so the UI stays fast even with many tasks.
- **Context API over Redux** — `AuthContext` and `ThemeContext` are enough for this app's state needs (user session + theme); adding Redux would be unnecessary overhead for a mini-project scope.
- **CSS variables for theming** — dark mode is implemented with CSS custom properties toggled via a `data-theme` attribute, avoiding a CSS-in-JS dependency and making the whole app themeable from one file.
- **Optimistic-free but responsive UX** — after every mutation (create/update/delete/complete) the app re-fetches the task list and analytics together so the UI and the stats never drift out of sync.

---

## 🔮 Possible Extensions (not required, listed for completeness)

- Role-based access control (admin vs regular user)
- Task sharing/collaboration between users
- Chart-based analytics (pie/bar charts) instead of stat cards
- Email reminders for due dates
- Refresh tokens / token rotation

---

## 📄 License

MIT — built for educational/assignment purposes.
