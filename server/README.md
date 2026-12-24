# Linkra backend

> Part of the Linkra project. See the [main README](../README.md) for the overview.

The REST API for Linkra, built with Node.js, Express 5, MongoDB and Mongoose. It creates and redirects short URLs,
handles accounts and adds AI details to links.

## Requirements

Node.js 20.19+, a MongoDB database, and a [Gemini API key](https://aistudio.google.com/apikey) for AI features.

## Getting started

```bash
npm install
cp .env.example .env      # then fill in the values
npm run dev               # http://localhost:8000
```

On Windows PowerShell, use `copy .env.example .env`.

## Environment variables

| Variable                 | Example                 | Purpose                                                    |
| ------------------------ | ----------------------- | ---------------------------------------------------------- |
| `PORT`                   | `8000`                  | API port. Falls back to `3000`                             |
| `MONGODB_URI_CONNECTION` | your connection string  | MongoDB connection string (required)                       |
| `FRONT_END_ORIGIN`       | `http://localhost:5173` | Origin that CORS allows. If not set, any origin is allowed |
| `JWT_SECRET`             | a long random string    | Signs login tokens (required for sign-in)                  |
| `AI_API_KEY`             | your API key            | Enables AI features                                        |
| `AI_BASE_URL`            | provider URL            | Optional: defaults to Gemini's OpenAI-compatible endpoint  |
| `AI_MODEL`               | `gemini-3.8-flash`      | Optional: model name                                       |
| `HOST`                   | `localhost`             | Optional: interface the API binds to                       |

Generate a `JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Never commit real credentials, API keys or JWT secrets.

## Scripts

| Command       | What it does        |
| ------------- | ------------------- |
| `npm run dev` | Start with Nodemon  |
| `npm start`   | Start with Node     |

## API

Responses are JSON with a `success` flag, plus `data` or an error `message`. Protected routes expect
`Authorization: Bearer <token>`.

| Method | Endpoint                    | Auth     | Purpose                     |
| ------ | --------------------------- | -------- | --------------------------- |
| POST   | `/api/v1/auth/register`     | -        | Create an account           |
| POST   | `/api/v1/auth/login`        | -        | Sign in                     |
| POST   | `/api/v1/auth/logout`       | -        | Confirm sign-out            |
| GET    | `/api/v1/auth/me`           | Required | Current user                |
| POST   | `/api/v1/short/receive-url` | Optional | Create a short link         |
| GET    | `/api/v1/short/my-links`    | Required | List your links             |
| POST   | `/api/v1/short/:id/enrich`  | Required | Add AI details              |
| PATCH  | `/api/v1/short/:id/alias`   | Required | Set a readable name         |
| GET    | `/api/v1/short/u/:id`       | -        | Redirect                    |
| GET    | `/u/:id`                    | -        | Redirect (used for sharing) |

### Authentication

Register and login take:

```json
{ "username": "alex", "password": "at-least-8-chars" }
```

Usernames are 3-30 letters, numbers or underscores. Passwords need at least 8 characters.

### Short links

```json
{ "url": "https://example.com/some/long/path" }
```

Only `http` and `https` URLs without spaces are accepted. The same URL can be shortened more than once.

### AI details

`POST /api/v1/short/:id/enrich` needs no body. `:id` is the link's `_id`. It adds `title`, `summary`, `tags` and
`suggestedAliases`. A link that already has details is returned unchanged.

| Status | Meaning                                              |
| ------ | ---------------------------------------------------- |
| `404`  | Link not found or not yours                          |
| `429`  | Daily limit of 30 reached, or retried within a minute |
| `502`  | AI details could not be generated                    |
| `503`  | `AI_API_KEY` is not set                              |

### Readable names

```json
{ "alias": "react-hooks-guide" }
```

Names are 6-40 letters, numbers or single hyphens, saved in lowercase. Each link can be named once. The API returns
`400` for an invalid name, `404` for a link that isn't yours and `409` if the name is taken or the link already has one.

## Page fetching safety

The server only fetches `http` and `https` pages on default ports, and blocks private and internal network addresses,
including after redirects. Fetches have time, size and redirect limits.

## Project structure

```text
server/
├── server.js                 # Entry point
└── src/
    ├── app.js                # Express app, CORS and routes
    ├── config/db.js          # MongoDB connection
    ├── controllers/          # url, user and ai controllers
    ├── middleware/           # JWT checks
    ├── models/               # User and Url schemas
    ├── routes/               # API routes
    └── services/             # ai.js and pageFetcher.js
```

## Data models

- **User:** `username` (unique), `password` (bcrypt hash) and timestamps.
- **Url:** `originalUrl`, `shortUrl` (unique), `user` (owner or `null`), `alias` (unique, optional), `title`, `summary`,
  `tags`, `suggestedAliases`, `aiAttemptedAt` and timestamps.

On startup, the server removes the old unique index on `originalUrl` if it exists.