# TaskFlow — Project Management Tool

> A full-stack collaborative project management web app built with the MERN stack (MongoDB, Express, React, Node.js). Manage projects, track tasks on a Kanban board, collaborate with teammates, and receive real-time notifications — all in one place.

![TaskFlow Banner](./screenshots/dashboard.png)

---

## 📌 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Prerequisites](#-prerequisites)
- [Step 1 — Clone the Repository](#step-1--clone-the-repository)
- [Step 2 — MongoDB Atlas Setup](#step-2--mongodb-atlas-setup)
- [Step 3 — Backend Setup](#step-3--backend-setup)
- [Step 4 — Frontend Setup](#step-4--frontend-setup)
- [Step 5 — Run the App](#step-5--run-the-app)
- [Step 6 — Push to GitHub](#step-6--push-to-github)
- [Step 7 — Deploy Backend on Render](#step-7--deploy-backend-on-render)
- [Step 8 — Deploy Frontend on Vercel](#step-8--deploy-frontend-on-vercel)
- [Step 9 — Connect Frontend to Deployed Backend](#step-9--connect-frontend-to-deployed-backend)
- [API Endpoints](#-api-endpoints)
- [Environment Variables Reference](#-environment-variables-reference)
- [Screenshots](#-screenshots)
- [Troubleshooting](#-troubleshooting)
- [Future Improvements](#-future-improvements)
- [Author](#-author)
- [License](#-license)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 Authentication | Register, Login, Logout with JWT. Passwords hashed with bcrypt |
| 👤 Profile | Update your name, avatar URL, and change password |
| 📁 Projects | Create, edit, delete projects. View all projects you belong to |
| 🗂 Kanban Board | Tasks divided into **To Do**, **In Progress**, **Completed** columns |
| 🎯 Tasks | Create tasks with title, description, priority, due date, and assignee |
| 💬 Comments | Add and delete comments on tasks with live timestamps |
| 👥 Team Members | Invite members by email. Remove members. Assign tasks to members |
| 🔔 Notifications | Real-time alerts via Socket.io when tasks are assigned or commented on |
| 📊 Dashboard | Overview cards: total projects, tasks, completed, pending, overdue |
| 📱 Responsive | Works on mobile, tablet, and desktop |
| 🔒 Security | Helmet, rate limiting, JWT-only protected routes, input validation |

---

## 🛠 Tech Stack

### Frontend
| Tool | Version | Purpose |
|------|---------|---------|
| React.js | 18 | UI framework |
| Vite | 5 | Build tool & dev server |
| Tailwind CSS | 3 | Utility-first styling |
| React Router | 6 | Client-side routing |
| Axios | 1.6 | HTTP requests to backend API |
| React Context API | — | Global auth & socket state |
| React Hook Form | 7 | Form handling and validation |
| React Hot Toast | 2 | Toast notifications |
| Socket.io-client | 4 | Real-time WebSocket connection |
| date-fns | 2 | Date formatting utilities |

### Backend
| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18+ | JavaScript runtime |
| Express.js | 4 | Web framework |
| MongoDB Atlas | — | Cloud database |
| Mongoose | 8 | MongoDB ODM (schema + queries) |
| JSON Web Token | 9 | Stateless authentication tokens |
| bcryptjs | 2 | Password hashing |
| Socket.io | 4 | WebSocket server for real-time events |
| Helmet | 7 | Secure HTTP response headers |
| express-rate-limit | 7 | Prevent API abuse |
| express-mongo-sanitize | 2 | Prevent NoSQL injection |
| Morgan | 1 | HTTP request logger |
| dotenv | 16 | Load environment variables |
| cookie-parser | 1 | Parse cookies for JWT |

### Deployment
| Service | Purpose |
|---------|---------|
| Vercel | Frontend hosting |
| Render | Backend hosting |
| MongoDB Atlas | Database hosting |

---

## 📂 Folder Structure

```
project-management-tool/
│
├── backend/                          ← Node.js / Express API
│   ├── config/
│   │   └── db.js                     ← MongoDB Atlas connection
│   ├── controllers/                  ← Business logic for each route
│   │   ├── authController.js         ← register, login, logout, profile
│   │   ├── projectController.js      ← CRUD for projects + members
│   │   ├── taskController.js         ← CRUD for tasks + dashboard stats
│   │   ├── commentController.js      ← Add / delete comments
│   │   └── notificationController.js ← Fetch + mark notifications
│   ├── middlewares/
│   │   ├── auth.js                   ← JWT verify middleware (protects routes)
│   │   └── errorHandler.js           ← Global error handler
│   ├── models/                       ← Mongoose database schemas
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   ├── Comment.js
│   │   └── Notification.js
│   ├── routes/                       ← Express route definitions
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   ├── commentRoutes.js
│   │   └── notificationRoutes.js
│   ├── socket/
│   │   └── socketHandler.js          ← Socket.io events (join rooms, notify)
│   ├── .env.example                  ← Template for environment variables
│   ├── .gitignore
│   ├── package.json
│   └── server.js                     ← App entry point
│
└── frontend/                         ← React / Vite app
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── layout/
    │   │   │   ├── AppLayout.jsx     ← Sidebar + Navbar wrapper
    │   │   │   ├── Sidebar.jsx       ← Navigation sidebar
    │   │   │   ├── Navbar.jsx        ← Top bar + notification bell
    │   │   │   ├── ProtectedRoute.jsx ← Redirect to login if not authenticated
    │   │   │   └── GuestRoute.jsx    ← Redirect to dashboard if already logged in
    │   │   ├── ui/                   ← Reusable UI primitives
    │   │   │   ├── Avatar.jsx
    │   │   │   ├── Modal.jsx
    │   │   │   ├── Spinner.jsx
    │   │   │   ├── EmptyState.jsx
    │   │   │   └── ConfirmDialog.jsx
    │   │   ├── projects/
    │   │   │   ├── ProjectCard.jsx   ← Project summary card
    │   │   │   └── ProjectForm.jsx   ← Create / edit project form
    │   │   └── tasks/
    │   │       ├── KanbanColumn.jsx  ← One status column on the board
    │   │       ├── TaskCard.jsx      ← Individual task card
    │   │       ├── TaskForm.jsx      ← Create / edit task form
    │   │       └── TaskDetailModal.jsx ← Full task view with comments
    │   ├── context/
    │   │   ├── AuthContext.jsx       ← Global user state + auth actions
    │   │   └── SocketContext.jsx     ← Socket.io connection + events
    │   ├── pages/                    ← One file per page/route
    │   │   ├── Landing.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Projects.jsx
    │   │   ├── ProjectDetail.jsx
    │   │   ├── EditProject.jsx
    │   │   ├── Profile.jsx
    │   │   └── NotFound.jsx
    │   ├── services/                 ← Axios API call functions
    │   │   ├── api.js                ← Axios instance with interceptors
    │   │   ├── authService.js
    │   │   ├── projectService.js
    │   │   ├── taskService.js
    │   │   └── notificationService.js ← Also handles comment API calls
    │   ├── utils/
    │   │   └── helpers.js            ← Date formatting, initials, error messages
    │   ├── App.jsx                   ← Route definitions
    │   ├── main.jsx                  ← React DOM entry point
    │   └── index.css                 ← Tailwind directives + custom classes
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── vite.config.js
```

---

## 🧰 Prerequisites

Before you begin, make sure you have the following installed on your computer. Each one is free.

### 1. Node.js (v18 or higher)

Node.js lets you run JavaScript outside the browser. npm (Node Package Manager) comes bundled with it.

- Go to [https://nodejs.org](https://nodejs.org)
- Download the **LTS** version (recommended)
- Run the installer and follow the steps
- Verify installation by opening your terminal and typing:

```bash
node --version
# Should print: v18.x.x or higher

npm --version
# Should print: 9.x.x or higher
```

> **What is a terminal?**
> On Windows: search for "Command Prompt" or "PowerShell" in the Start menu.
> On Mac: press `Cmd + Space`, type "Terminal", press Enter.
> On Linux: press `Ctrl + Alt + T`.

---

### 2. Git

Git is a version control tool used to clone (download) this project and push your changes to GitHub.

- Go to [https://git-scm.com/downloads](https://git-scm.com/downloads)
- Download for your operating system
- Install with default settings
- Verify:

```bash
git --version
# Should print: git version 2.x.x
```

---

### 3. A Code Editor (VS Code recommended)

- Download VS Code: [https://code.visualstudio.com](https://code.visualstudio.com)
- Install and open it
- Recommended extensions: **ESLint**, **Prettier**, **Tailwind CSS IntelliSense**

---

### 4. MongoDB Atlas Account (Free)

MongoDB Atlas is a free cloud database. You don't need to install anything — it runs online.

- Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- Click **Try Free** and create an account (use Google or email)

You will configure the database in Step 2 below.

---

## Step 1 — Clone the Repository

Open your terminal and run these commands one by one:

```bash
# 1. Clone the repo to your computer
git clone https://github.com/YOUR_USERNAME/project-management-tool.git

# 2. Move into the project folder
cd project-management-tool

# 3. Open the project in VS Code (optional but recommended)
code .
```

> Replace `YOUR_USERNAME` with your actual GitHub username after you push the project.

You should now see two folders: `backend/` and `frontend/`.

---

## Step 2 — MongoDB Atlas Setup

This step creates your free cloud database. Follow each sub-step carefully.

### 2.1 — Create a Cluster

1. Log in to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Click the green **"+ Create"** button
3. Choose **"M0"** (the free tier) — do NOT select a paid option
4. Choose a cloud provider (AWS is fine) and a region closest to you
5. Give your cluster a name (e.g. `Cluster0`) or keep the default
6. Click **"Create Deployment"**
7. Wait 1–3 minutes for the cluster to be created

### 2.2 — Create a Database User

While the cluster is being created (or after), you need a username and password to connect:

1. In the left sidebar, click **"Database Access"**
2. Click **"+ Add New Database User"**
3. Choose **"Password"** as the authentication method
4. Set a username (e.g. `taskflow-admin`) — **write this down**
5. Click **"Autogenerate Secure Password"** — **copy and save this password somewhere**
6. Under "Database User Privileges", select **"Atlas admin"**
7. Click **"Add User"**

### 2.3 — Allow Network Access

By default, Atlas blocks all IP addresses. You need to allow yours:

1. In the left sidebar, click **"Network Access"**
2. Click **"+ Add IP Address"**
3. Click **"Allow Access From Anywhere"** — this adds `0.0.0.0/0`
   > This is fine for development. For production you'd restrict to your server's IP.
4. Click **"Confirm"**

### 2.4 — Get Your Connection String

1. In the left sidebar, click **"Database"** (under Deployment)
2. Click **"Connect"** next to your cluster
3. Choose **"Drivers"**
4. Select **Driver: Node.js** and **Version: 5.5 or later**
5. Copy the connection string. It looks like:
   ```
   mongodb+srv://taskflow-admin:<password>@cluster0.abc12.mongodb.net/?retryWrites=true&w=majority
   ```
6. Replace `<password>` with the actual password you saved in Step 2.2
7. Add your database name before the `?` — change it to:
   ```
   mongodb+srv://taskflow-admin:YourPassword@cluster0.abc12.mongodb.net/projectmanager?retryWrites=true&w=majority
   ```

**Save this full connection string** — you will need it in the next step.

---

## Step 3 — Backend Setup

Open your terminal inside the `project-management-tool` folder.

### 3.1 — Navigate to the backend folder

```bash
cd backend
```

### 3.2 — Install dependencies

This downloads all the Node.js packages the backend needs (Express, Mongoose, JWT, etc.):

```bash
npm install
```

You will see a `node_modules/` folder appear. This is normal — it contains the packages. It may take 30–60 seconds.

### 3.3 — Create your environment file

The `.env` file stores sensitive values (passwords, secrets) that should never be committed to GitHub.

```bash
# On Mac / Linux:
cp .env.example .env

# On Windows (Command Prompt):
copy .env.example .env

# On Windows (PowerShell):
Copy-Item .env.example .env
```

### 3.4 — Edit the .env file

Open the `.env` file in VS Code (or any text editor) and fill in your values:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb+srv://taskflow-admin:YourPassword@cluster0.abc12.mongodb.net/projectmanager?retryWrites=true&w=majority
JWT_SECRET=your_very_long_random_secret_string_here
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

**What each variable means:**

| Variable | What to put here |
|----------|-----------------|
| `NODE_ENV` | Keep as `development` for now |
| `PORT` | The port the backend runs on. `5000` is fine |
| `MONGO_URI` | The full connection string from Step 2.4 |
| `JWT_SECRET` | A long random string used to sign login tokens. Must be secret |
| `JWT_EXPIRE` | How long login tokens last. `7d` means 7 days |
| `CLIENT_URL` | The URL of your frontend. Keep as `http://localhost:5173` for local dev |

### 3.5 — Generate a secure JWT_SECRET

Your JWT secret should be random and at least 32 characters. Run this in your terminal to generate one:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output (a long string of letters and numbers) and paste it as your `JWT_SECRET` value.

**Example output:**
```
a3f9c2e1b4d8f7a6c5e3d2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2f1
```

### 3.6 — Install nodemon (for auto-restart during development)

nodemon automatically restarts the server when you save a file:

```bash
npm install -g nodemon
```

> If you get a "permission denied" error on Mac/Linux, run: `sudo npm install -g nodemon`

### 3.7 — Start the backend server

```bash
npm run dev
```

**Expected output in terminal:**
```
[nodemon] starting `node server.js`
Server running in development mode on port 5000
MongoDB Connected: cluster0.abc12.mongodb.net
```

If you see both lines, your backend is working. ✅

**Leave this terminal open.** The backend must keep running.

> If you see an error like `MongoServerError: Authentication failed`, double-check your MONGO_URI password in the `.env` file.

---

## Step 4 — Frontend Setup

Open a **new terminal window** (keep the backend terminal running in the first one).

### 4.1 — Navigate to the frontend folder

Start from the project root:

```bash
# If you're still in the backend folder:
cd ..

# Now go into frontend:
cd frontend
```

Or from the project root directly:

```bash
cd frontend
```

### 4.2 — Install dependencies

```bash
npm install
```

This installs React, Tailwind, Axios, and all other frontend packages. May take 1–2 minutes.

### 4.3 — Create your environment file

```bash
# On Mac / Linux:
cp .env.example .env

# On Windows (Command Prompt):
copy .env.example .env

# On Windows (PowerShell):
Copy-Item .env.example .env
```

### 4.4 — Edit the frontend .env file

Open `frontend/.env` and set:

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

**What each variable means:**

| Variable | What to put here |
|----------|-----------------|
| `VITE_API_URL` | The URL where your backend API is running |
| `VITE_SOCKET_URL` | The base URL for the Socket.io real-time connection |

> **Important:** All Vite environment variables must start with `VITE_` to be accessible in the React app.

---

## Step 5 — Run the App

You need **two terminals open at the same time**:

### Terminal 1 — Backend

```bash
cd backend
npm run dev
```

Should show: `Server running in development mode on port 5000`

### Terminal 2 — Frontend

```bash
cd frontend
npm run dev
```

Should show:
```
  VITE v5.x.x  ready in 500ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Open the App

Open your browser and go to: **[http://localhost:5173](http://localhost:5173)**

You should see the TaskFlow landing page. 🎉

### First Time Using the App

1. Click **"Get Started"** or **"Sign Up"**
2. Register with your name, email, and a password (minimum 6 characters)
3. You'll be taken to the Dashboard automatically
4. Create your first project by clicking **"Projects"** → **"New Project"**
5. Click into the project to see the Kanban board
6. Add tasks, assign members, leave comments!

---

## Step 6 — Push to GitHub

Before deploying, you need to push this project to your GitHub account.

### 6.1 — Create a GitHub account

If you don't have one: [https://github.com/join](https://github.com/join)

### 6.2 — Create a new repository

1. Go to [https://github.com/new](https://github.com/new)
2. Repository name: `project-management-tool`
3. Keep it **Public** (or Private if you prefer)
4. Do **NOT** check "Initialize with README" (we already have one)
5. Click **"Create repository"**

### 6.3 — Push your code

Run these commands from the project root (`project-management-tool/` folder):

```bash
# Initialize git (if not already done)
git init

# Add all files to staging
git add .

# Create your first commit
git commit -m "Initial commit: TaskFlow full-stack project"

# Add your GitHub repo as the remote origin
# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/project-management-tool.git

# Push to GitHub
git push -u origin main
```

> If git asks for your username and password, use your GitHub username and a **Personal Access Token** (not your password). Create one at: GitHub → Settings → Developer Settings → Personal Access Tokens → Generate new token (classic) → check "repo" scope.

---

## Step 7 — Deploy Backend on Render

Render is a free cloud platform for hosting Node.js backends.

### 7.1 — Create a Render account

Go to [https://render.com](https://render.com) and sign up with your GitHub account (easiest option).

### 7.2 — Create a new Web Service

1. On the Render dashboard, click **"New +"** → **"Web Service"**
2. Click **"Connect a repository"**
3. Find and select your `project-management-tool` repo
4. Click **"Connect"**

### 7.3 — Configure the Web Service

Fill in the settings:

| Setting | Value |
|---------|-------|
| **Name** | `taskflow-backend` (or any name) |
| **Region** | Choose the one closest to you |
| **Branch** | `main` |
| **Root Directory** | `backend` |
| **Runtime** | `Node` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Instance Type** | Free |

### 7.4 — Add Environment Variables

Scroll down to the **"Environment Variables"** section and add these one by one:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `5000` |
| `MONGO_URI` | Your full MongoDB Atlas connection string |
| `JWT_SECRET` | The same long random string from Step 3.5 |
| `JWT_EXPIRE` | `7d` |
| `CLIENT_URL` | Leave blank for now — you'll add this in Step 9 |

### 7.5 — Deploy

Click **"Create Web Service"**.

Render will:
1. Clone your GitHub repo
2. Run `npm install`
3. Start the server with `npm start`

Wait 2–5 minutes for the first deploy. You'll see a live log in the browser.

When it says **"Your service is live"**, you'll get a URL like:
```
https://taskflow-backend.onrender.com
```

**Save this URL** — you need it for the frontend.

> **Free tier note:** Render's free tier spins down after 15 minutes of inactivity. The first request after that takes ~30 seconds to wake up. This is normal.

---

## Step 8 — Deploy Frontend on Vercel

Vercel is a free platform optimized for React/Vite apps.

### 8.1 — Create a Vercel account

Go to [https://vercel.com](https://vercel.com) and sign up with your GitHub account.

### 8.2 — Import your project

1. On the Vercel dashboard, click **"Add New..."** → **"Project"**
2. Find your `project-management-tool` repo and click **"Import"**

### 8.3 — Configure the project

Vercel will auto-detect that it's a Vite app. Set these:

| Setting | Value |
|---------|-------|
| **Project Name** | `taskflow` (or anything you like) |
| **Framework Preset** | `Vite` (should auto-detect) |
| **Root Directory** | Click **"Edit"** → type `frontend` → click **"Continue"** |
| **Build Command** | `npm run build` (auto-filled) |
| **Output Directory** | `dist` (auto-filled) |
| **Install Command** | `npm install` (auto-filled) |

### 8.4 — Add Environment Variables

Before clicking Deploy, scroll down to **"Environment Variables"** and add:

| Key | Value |
|-----|-------|
| `VITE_API_URL` | `https://taskflow-backend.onrender.com/api` |
| `VITE_SOCKET_URL` | `https://taskflow-backend.onrender.com` |

> Replace `taskflow-backend.onrender.com` with your actual Render URL from Step 7.5.

### 8.5 — Deploy

Click **"Deploy"**.

Vercel will build the React app and deploy it. After 1–2 minutes you'll get a URL like:
```
https://taskflow-abc123.vercel.app
```

**Save this URL.**

---

## Step 9 — Connect Frontend to Deployed Backend

Now you need to tell the backend which frontend URL to allow (for CORS security).

### 9.1 — Update CLIENT_URL on Render

1. Go back to [https://render.com](https://render.com) → your `taskflow-backend` service
2. Click **"Environment"** in the left sidebar
3. Find the `CLIENT_URL` variable and click the pencil ✏️ icon to edit it
4. Set it to your Vercel URL:
   ```
   https://taskflow-abc123.vercel.app
   ```
5. Click **"Save Changes"**

Render will automatically redeploy the backend with the new CORS setting.

### 9.2 — Test the deployed app

1. Open your Vercel URL in the browser: `https://taskflow-abc123.vercel.app`
2. Register a new account
3. Create a project and add tasks
4. Everything should work the same as local — with real-time notifications too!

> If you see CORS errors in the browser console, double-check that `CLIENT_URL` on Render matches your Vercel URL exactly (no trailing slash).

---

## 📡 API Endpoints

All endpoints are prefixed with `/api`. Private routes require a `Authorization: Bearer <token>` header or a `token` cookie.

### Authentication

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/api/auth/register` | Register a new user | Public |
| `POST` | `/api/auth/login` | Login and receive JWT | Public |
| `POST` | `/api/auth/logout` | Clear auth cookie | Private |
| `GET` | `/api/auth/me` | Get logged-in user data | Private |
| `PUT` | `/api/auth/profile` | Update name or avatar URL | Private |
| `PUT` | `/api/auth/change-password` | Change password | Private |

**Example register request body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123"
}
```

---

### Projects

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/api/projects` | Get all projects the user is a member of | Private |
| `POST` | `/api/projects` | Create a new project | Private |
| `GET` | `/api/projects/:id` | Get a single project with members | Private (member) |
| `PUT` | `/api/projects/:id` | Update project name or description | Owner only |
| `DELETE` | `/api/projects/:id` | Delete project and all its tasks | Owner only |
| `POST` | `/api/projects/:id/members` | Add a member by email | Owner only |
| `DELETE` | `/api/projects/:id/members/:userId` | Remove a member | Owner only |

**Example create project body:**
```json
{
  "name": "Website Redesign",
  "description": "Revamp the company homepage"
}
```

---

### Tasks

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/api/tasks` | Create a new task inside a project | Member |
| `GET` | `/api/tasks/project/:projectId` | Get all tasks for a project | Member |
| `GET` | `/api/tasks/stats` | Get dashboard stats for current user | Private |
| `GET` | `/api/tasks/:id` | Get a single task | Member |
| `PUT` | `/api/tasks/:id` | Update task (title, status, assignee, etc.) | Member |
| `DELETE` | `/api/tasks/:id` | Delete task | Owner or task creator |

**Example create task body:**
```json
{
  "title": "Design homepage mockup",
  "description": "Use Figma to create wireframes",
  "priority": "high",
  "status": "todo",
  "dueDate": "2025-03-01",
  "assignedTo": "64abc123def456...",
  "projectId": "64xyz789abc..."
}
```

**Valid values:**
- `priority`: `"low"`, `"medium"`, `"high"`
- `status`: `"todo"`, `"inprogress"`, `"completed"`

---

### Comments

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/api/comments` | Add a comment to a task | Private |
| `GET` | `/api/comments/:taskId` | Get all comments for a task | Private |
| `DELETE` | `/api/comments/:id` | Delete your own comment | Comment owner |

**Example add comment body:**
```json
{
  "text": "I'll start on this tomorrow",
  "taskId": "64abc123def456..."
}
```

---

### Notifications

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/api/notifications` | Get last 20 notifications for user | Private |
| `PUT` | `/api/notifications/:id/read` | Mark one notification as read | Private |
| `PUT` | `/api/notifications/read-all` | Mark all notifications as read | Private |

---

## 🔧 Environment Variables Reference

### Backend (`backend/.env`)

```env
# App environment: "development" or "production"
NODE_ENV=development

# Port the Express server listens on
PORT=5000

# MongoDB Atlas full connection string (includes database name)
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/projectmanager?retryWrites=true&w=majority

# Secret key for signing JWT tokens — must be long and random — NEVER share this
JWT_SECRET=your_super_secret_random_string_min_32_chars

# How long JWT tokens are valid
JWT_EXPIRE=7d

# Frontend URL — used for CORS so only your frontend can call the API
CLIENT_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)

```env
# Backend API base URL (all API calls go here)
VITE_API_URL=http://localhost:5000/api

# Backend base URL for Socket.io real-time connection
VITE_SOCKET_URL=http://localhost:5000
```

---

## 📸 Screenshots

> Replace these with actual screenshots after running the app.

| Page | Preview |
|------|---------|
| 🌐 Landing Page | `screenshots/landing.png` |
| 🔑 Login | `screenshots/login.png` |
| 📊 Dashboard | `screenshots/dashboard.png` |
| 📁 Projects List | `screenshots/projects.png` |
| 🗂 Kanban Board | `screenshots/kanban.png` |
| 📝 Task Detail + Comments | `screenshots/task-detail.png` |
| 👤 Profile Settings | `screenshots/profile.png` |

---

## 🐛 Troubleshooting

### "MongoDB connection failed" or "Authentication failed"

- Check that your `MONGO_URI` in `backend/.env` has the correct username and password
- Make sure your IP is allowed in MongoDB Atlas → Network Access → Add `0.0.0.0/0`
- Make sure the password has no special characters that need URL-encoding (or encode them: `@` → `%40`, `#` → `%23`)

---

### "Cannot GET /api/..." — backend returns 404

- Make sure the backend is actually running (`npm run dev` in the `backend/` folder)
- Check the terminal for errors
- Make sure you're using port `5000` and the route exists

---

### Frontend shows blank page or "Failed to fetch"

- Make sure `frontend/.env` has the correct `VITE_API_URL` pointing to `http://localhost:5000/api`
- Make sure the backend is running at the same time as the frontend
- Check browser console (F12 → Console) for error messages

---

### "CORS error" in browser console

- Check that `CLIENT_URL` in `backend/.env` exactly matches the frontend URL (including the port, e.g. `http://localhost:5173`)
- No trailing slash: `http://localhost:5173` ✅ not `http://localhost:5173/` ❌

---

### "Port already in use"

- Another process is using port 5000 or 5173
- On Mac/Linux kill it: `kill -9 $(lsof -ti:5000)`
- Or change the port in `.env` (`PORT=5001`) and update `VITE_API_URL` accordingly

---

### Notifications not working in real-time

- Make sure `VITE_SOCKET_URL` points to the backend (e.g. `http://localhost:5000`)
- Check browser console for Socket.io connection errors
- Make sure you're logged in — Socket.io uses your JWT token to authenticate

---

### Render backend is slow / timing out

- Render's free tier "sleeps" after 15 minutes of no traffic
- The first request after sleep takes 20–30 seconds to respond — this is normal
- After the first request, it will be fast again

---

## 🔮 Future Improvements

- [ ] Drag-and-drop task cards between Kanban columns
- [ ] File and image attachments on tasks
- [ ] Project activity log / audit trail
- [ ] Email notifications via Nodemailer
- [ ] Dark mode toggle
- [ ] Search and filter tasks by keyword, priority, or assignee
- [ ] Google / GitHub OAuth login
- [ ] Task due date reminders
- [ ] Admin dashboard with user management
- [ ] Mobile app with React Native

---

## 👨‍💻 Author

**Your Name**

- 🌐 Portfolio: [yourwebsite.com](https://yourwebsite.com)
- 🐙 GitHub: [@yourusername](https://github.com/yourusername)
- 💼 LinkedIn: [linkedin.com/in/yourprofile](https://linkedin.com/in/yourprofile)
- 📧 Email: you@example.com

---

## 📄 License

This project is licensed under the **MIT License**.

You are free to use, copy, modify, merge, publish, distribute, and sublicense this software for personal or commercial purposes — as long as you include the original license notice.

See the [LICENSE](./LICENSE) file for the full text.

---

<div align="center">

⭐ **If this project helped you, please give it a star on GitHub!** ⭐

Built with ❤️ using the MERN Stack

</div>
