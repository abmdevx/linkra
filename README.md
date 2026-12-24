<div align="center">

<img src="client/public/linkra.svg" alt="Linkra logo" width="72" height="72" />

# Linkra

**A full-stack URL shortener with AI smart links: shorten a long URL, then get a title, summary, tags and readable link names for it.**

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
- [AI smart links](#ai-smart-links)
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

Linkra turns long URLs into short, shareable links. Anyone can shorten a link from the home page. People with an account
get a personal dashboard, and AI that describes each link so it is easy to recognise later.

This repository holds a React 19 frontend in `client/` and an Express 5 + MongoDB REST API in `server/`. A root
`package.json` installs both and runs them together.

## Preview

### Shorten a link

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

<p align="center">
  <img src="client/public/screenshots/04-dashboard.png" alt="Dashboard listing the user's short links" width="85%" />
</p>

## Features

- **Shorten without an account:** anyone can create a short link from the home page.
- **AI smart links:** signed-in users get a title, summary, tags and suggested names for their links.
- **Readable short links:** pick a name such as `/u/react-hooks-guide`.
- **Accounts:** register, sign in and sign out.
- **Personal dashboard:** your links, newest first, each with a copy button.
- **Input checks:** only valid `http` and `https` URLs are accepted.
- **Safe passwords:** bcrypt hashing, and JWT sessions that expire after 7 days.
- **Responsive:** works on phones, tablets and desktops.

## AI smart links

When a signed-in user shortens a URL, the short link appears right away and the AI details load afterwards. Older links
have an **Add AI details** button.

- A readable name can be chosen once per link. The original short code keeps working.
- Each user can make up to 30 AI attempts in 24 hours.
- Guest links don't get AI details.
- The AI provider receives the page text and the URL without its query string or fragment. Anything private in the URL
  path or page text is still sent.
- AI output can contain mistakes.

## Tech stack

| Area     | Technology                                                                        |
| -------- | --------------------------------------------------------------------------------- |
| Frontend | React 19, Vite, Tailwind CSS v4, Axios, Lucide icons, React Hot Toast, Geist font |
| Backend  | Node.js, Express 5, Mongoose, JSON Web Tokens, bcryptjs, nanoid, CORS             |
| AI       | Google Gemini by default, or another provider with an OpenAI-compatible API       |
| Database | MongoDB (local or Atlas)                                                          |
| Quality  | ESLint (frontend), Nodemon (backend development)                                  |

## Getting started

### Requirements

- Node.js 20.19 or newer
- A MongoDB database, local or [MongoDB Atlas](https://www.mongodb.com/atlas)
- For AI features, a [Gemini API key](https://aistudio.google.com/apikey)

### Installation

```bash
git clone https://github.com/abmdevx/linkra.git
cd linkra
npm install
cp server/.env.example server/.env
cp client/.env.example client/.env
# fill in the values, then:
npm run dev
```

On Windows PowerShell, use `copy server\.env.example server\.env` and `copy client\.env.example client\.env`.

The web app runs at **http://localhost:5173** and the API at **http://localhost:8000**.

## Environment variables

### `server/.env`

| Variable                 | Example                 | Purpose                                                      |
| ------------------------ | ----------------------- | ------------------------------------------------------------ |
| `PORT`                   | `8000`                  | API port (the Vite dev proxy expects `8000`)                 |
| `MONGODB_URI_CONNECTION` | your connection string  | MongoDB connection string                                    |
| `FRONT_END_ORIGIN`       | `http://localhost:5173` | Web app origin that CORS allows                              |
| `JWT_SECRET`             | a long random string    | Secret used to sign login tokens                             |
| `AI_API_KEY`             | your API key            | Enables AI features                                          |
| `AI_BASE_URL`            | provider URL            | Optional: defaults to Gemini's OpenAI-compatible endpoint    |
| `AI_MODEL`               | `gemini-3.8-flash`      | Optional: model name                                         |
| `HOST`                   | `localhost`             | Optional: interface the API binds to                         |

### `client/.env`

| Variable                  | Example                 | Purpose                                   |
| ------------------------- | ----------------------- | ----------------------------------------- |
| `VITE_BACKEND_END_ORIGIN` | `http://localhost:8000` | Public API origin used to build short links |

Never commit real credentials, API keys or JWT secrets.

## Available scripts

| Command                        | What it does                          |
| ------------------------------ | ------------------------------------- |
| `npm install`                  | Install root, server and client packages |
| `npm run dev`                  | Run the API and web app together      |
| `npm run build`                | Build the web app for production      |
| `npm start`                    | Start the API with Node               |
| `npm run lint --prefix client` | Lint the web app                      |

## Project structure

```text
.
├── client/                   # React + Vite frontend
│   └── src/
│       ├── api/              # Auth and link requests
│       ├── components/       # AiDetails, LinkRow, ResultModal, ShortenCard
│       ├── context/          # Auth and link state
│       ├── hooks/
│       ├── layout/
│       ├── pages/
│       └── routes/
└── server/                   # Express + MongoDB API
    ├── server.js             # Entry point
    └── src/
        ├── app.js            # Express app, CORS and routes
        ├── config/           # Database connection
        ├── controllers/      # URL, user and AI controllers
        ├── middleware/       # requireAuth and optionalAuth
        ├── models/           # User and Url schemas
        ├── routes/           # API routes
        └── services/         # AI requests and safe page fetching
```

## Screens

| Screen                   | Path         | What it does                               |
| ------------------------ | ------------ | ------------------------------------------ |
| Home                     | `/`          | Shorten a URL                              |
| Sign in / Create account | `/auth`      | Authentication                             |
| Dashboard                | `/dashboard` | Manage your links and their AI details     |

## API at a glance

| Method | Endpoint                    | Auth     | Purpose                      |
| ------ | --------------------------- | -------- | ---------------------------- |
| POST   | `/api/v1/auth/register`     | -        | Create an account            |
| POST   | `/api/v1/auth/login`        | -        | Sign in                      |
| POST   | `/api/v1/auth/logout`       | -        | Sign out                     |
| GET    | `/api/v1/auth/me`           | Required | Current user                 |
| POST   | `/api/v1/short/receive-url` | Optional | Create a short link          |
| GET    | `/api/v1/short/my-links`    | Required | List your links              |
| POST   | `/api/v1/short/:id/enrich`  | Required | Add AI details to your link  |
| PATCH  | `/api/v1/short/:id/alias`   | Required | Set a readable name          |
| GET    | `/u/:id`                    | -        | Redirect by code or name     |

More detail is in [`server/README.md`](server/README.md) and [`client/README.md`](client/README.md).

## How it works

- **Shortening:** the API validates the URL, creates a random 5-character code and saves it.
- **AI details:** the server reads the page, asks the AI model to describe it and saves the result. If the page can't be
  read, the AI works from the URL alone.
- **Redirects:** `<api origin>/u/<code or name>` redirects to the original URL.
- **Sessions:** the web app keeps the JWT in local storage and sends it as a Bearer token.

## Deployment

- Run `npm run build` and serve `client/dist`, with a fallback to `index.html`.
- Run the API with `npm start` and set `PORT`, `MONGODB_URI_CONNECTION`, `FRONT_END_ORIGIN`, `JWT_SECRET` and
  `AI_API_KEY`.
- Set `VITE_BACKEND_END_ORIGIN` to the public API URL **before building**.