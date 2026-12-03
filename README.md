<div align="center">

<img src="client/public/linkra.svg" alt="Linkra logo" width="72" height="72" />

# Linkra

**A full-stack URL shortener: paste a long link, get a short one, and keep every link you create in your own dashboard.**

![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Node](https://img.shields.io/badge/Node.js-20.19%2B-339933?logo=nodedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

<br />

<img src="client/public/screenshots/00-cover-2400x1350.png" alt="Linkra preview: home page, dashboard and mobile layout" width="100%" />

</div>

---

## Table of contents

- [Overview](#overview)
- [Preview](#preview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Screens](#screens)
- [API at a glance](#api-at-a-glance)
- [How it works](#how-it-works)
- [Deployment](#deployment)

## Overview

Linkra turns long URLs into short, shareable links. Anyone can shorten a link straight from the home page, and people
who create an account get a personal dashboard that keeps every link they have made.

This repository holds both halves of the app: a React 19 single-page frontend in `client/` and an Express 5 + MongoDB
REST API in `server/`. A small root `package.json` installs both and runs them together with one command.

## Preview

### Shorten a link

Paste any long URL on the home page and get a short link back in a result dialog, ready to copy with one click. No
account is needed.

<table>
  <tr>
    <td width="50%"><img src="client/public/screenshots/01-home.png" alt="Home page with a long URL pasted in" /><br /><sub><b>Home page</b></sub></td>
    <td width="50%"><img src="client/public/screenshots/05-result-modal.png" alt="Result dialog with the new short link" /><br /><sub><b>Result dialog</b></sub></td>
  </tr>
</table>

### Sign in and create an account

<table>
  <tr>
    <td width="50%"><img src="client/public/screenshots/02-login.png" alt="Sign in page" /><br /><sub><b>Sign in</b></sub></td>
    <td width="50%"><img src="client/public/screenshots/03-register.png" alt="Create account page" /><br /><sub><b>Create account</b></sub></td>
  </tr>
</table>

### Your dashboard

Signed-in users see every link they have created, newest first, with the original URL, the creation date and a copy
button on each row.

<p align="center">
  <img src="client/public/screenshots/04-dashboard.png" alt="Dashboard listing the user's short links" width="85%" />
</p>

## Features

- **Shorten without an account:** anyone can create a short link from the home page.
- **Accounts:** register, sign in and sign out. Usernames are 3-30 characters (letters, numbers, underscores) and
  passwords need at least 8 characters.
- **One-click copy:** every new link opens in a result dialog, and every dashboard row has its own copy button.
- **Personal dashboard:** all links created while signed in are saved to your account and listed newest first.
- **Short links that redirect:** opening `/u/<code>` on the API looks up the code and redirects to the original URL.
- **Input checks:** empty URLs, URLs with spaces and malformed URLs are rejected with a clear message.
- **Safe passwords:** passwords are hashed with bcrypt, and sessions use signed JWTs that expire after 7 days.
- **Responsive:** the layout works on phones, tablets and desktops, with toast notifications for success and errors.

## Tech stack

| Area     | Technology                                                                      |
| -------- | ------------------------------------------------------------------------------- |
| Frontend | React 19, Vite, Tailwind CSS v4, Axios, Lucide icons, React Hot Toast, Geist font |
| Backend  | Node.js, Express 5, Mongoose, JSON Web Tokens, bcryptjs, nanoid, CORS           |
| Database | MongoDB (local or Atlas)                                                        |
| Quality  | ESLint (frontend), Nodemon (backend development)                                |

## Getting started

### Requirements

- Node.js 20.19 or newer (required by Vite 8)
- A MongoDB database, local or [MongoDB Atlas](https://www.mongodb.com/atlas)

### Installation

```bash
# 1. Clone the repository and go into it
git clone https://github.com/abmdevx/linkra.git
cd linkra

# 2. Install everything (root, server and client)
npm install

# 3. Create your environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# 4. Fill in the values (see the next section), then start both apps
npm run dev
```

On Windows PowerShell, use `copy server\.env.example server\.env` and `copy client\.env.example client\.env`.

The web app is now available at **http://localhost:5173** and the API at **http://localhost:8000**.

In development, Vite forwards `/api/v1` requests to the backend on port 8000, so no CORS setup is needed while you work.

## Environment variables

### `server/.env`

| Variable                 | Example                 | Purpose                                                          |
| ------------------------ | ----------------------- | ---------------------------------------------------------------- |
| `PORT`                   | `8000`                  | Port the API listens on (the Vite dev proxy expects `8000`)      |
| `MONGODB_URI_CONNECTION` | your connection string  | MongoDB connection string                                        |
| `FRONT_END_ORIGIN`       | `http://localhost:5173` | Web app origin that CORS allows                                  |
| `JWT_SECRET`             | a long random string    | Secret used to sign login tokens                                 |
| `HOST`                   | `localhost` (default)   | Optional: interface the API binds to                             |

Generate a strong `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### `client/.env`

| Variable                  | Example                 | Purpose                                                                       |
| ------------------------- | ----------------------- | ----------------------------------------------------------------------------- |
| `VITE_BACKEND_END_ORIGIN` | `http://localhost:8000` | Public API origin used to build short links. Falls back to the current origin |

Never commit real credentials or JWT secrets.

## Available scripts

Run these from the repository root unless noted.

| Command                        | What it does                                         |
| ------------------------------ | ---------------------------------------------------- |
| `npm install`                  | Install the root, `server/` and `client/` packages   |
| `npm run dev`                  | Run the API and the web app together                 |
| `npm run build`                | Create a production build of the web app             |
| `npm start`                    | Start the API with Node (no auto-reload)             |
| `npm run lint --prefix client` | Lint the web app                                     |

## Project structure

```text
.
├── README.md
├── package.json              # Root scripts: install, dev, build, start
├── client/                   # React + Vite frontend
│   ├── public/
│   │   ├── linkra.svg        # Logo and favicon
│   │   └── screenshots/      # Images used in this README
│   └── src/
│       ├── api/              # Axios client plus auth and links requests
│       ├── components/       # LinkRow, ResultModal, ShortenCard
│       ├── context/          # Auth and link state providers
│       ├── hooks/            # useAuth, useLinkra, useNavigation
│       ├── layout/           # App shell and header
│       ├── pages/            # Home, Auth, Dashboard
│       └── routes/           # Screen routing
└── server/                   # Express + MongoDB API
    ├── server.js             # Entry point (connects to MongoDB, then listens)
    └── src/
        ├── app.js            # Express app, CORS and routes
        ├── config/           # Database connection
        ├── controllers/      # url and user controllers
        ├── middleware/       # requireAuth and optionalAuth
        ├── models/           # User and Url schemas
        └── routes/           # /api/v1/short and /api/v1/auth
```

## Screens

| Screen                 | Path         | What it does                                                         |
| ---------------------- | ------------ | -------------------------------------------------------------------- |
| Home                   | `/`          | Shorten a URL; shows a result dialog with a copy button              |
| Sign in / Create account | `/auth`    | Authentication; signed-in users are sent to the dashboard            |
| Dashboard              | `/dashboard` | Shorten more links and see every link you have created               |

The dashboard is for signed-in users only. Signed-out visitors who open it are sent back to the home page.

## API at a glance

| Method | Endpoint                    | Auth     | Purpose                      |
| ------ | --------------------------- | -------- | ---------------------------- |
| POST   | `/api/v1/auth/register`     | -        | Create an account            |
| POST   | `/api/v1/auth/login`        | -        | Sign in                      |
| POST   | `/api/v1/auth/logout`       | -        | Sign out                     |
| GET    | `/api/v1/auth/me`           | Required | Current user                 |
| POST   | `/api/v1/short/receive-url` | Optional | Create a short link          |
| GET    | `/api/v1/short/my-links`    | Required | List your links              |
| GET    | `/u/:id`                    | -        | Redirect to the original URL |

Protected requests send the token as `Authorization: Bearer <token>`. More detail is in
[`server/README.md`](server/README.md) and [`client/README.md`](client/README.md).

## How it works

- **Shortening:** the API validates the URL, creates a random 5-character code with nanoid and saves it in MongoDB.
  If the request carries a valid token, the link is tied to that user; otherwise it is saved without an owner.
- **Redirects:** short links look like `<api origin>/u/<code>`. The API finds the code and redirects to the original URL.
- **Sessions:** signing in returns a JWT that the web app keeps in the browser's local storage and sends as a Bearer
  token. On startup the app asks `/auth/me` who the user is and signs them out if the token is no longer valid.
- **Dashboard:** links created while signed in appear instantly at the top of the list. Links created anonymously still
  work, but they are not listed anywhere.
- **State:** two small React context providers hold the signed-in user and the link list. There is no extra state library.

## Deployment

- Build the web app with `npm run build` and serve `client/dist` as static files. Configure your host to fall back to
  `index.html` so that `/auth` and `/dashboard` load when opened directly.
- Run the API with `npm start` and set `PORT`, `MONGODB_URI_CONNECTION`, `FRONT_END_ORIGIN` and `JWT_SECRET`.
- Set `FRONT_END_ORIGIN` to the web app's origin so CORS allows it.
- Set `VITE_BACKEND_END_ORIGIN` to the public API URL **before building**, so generated short links point to the right host.
- Never commit real credentials or JWT secrets.