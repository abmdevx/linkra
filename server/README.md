# Linkra backend

> Part of the Linkra project. See the [main README](../README.md) for the full preview and project overview.

The REST API for Linkra, built with Node.js, Express 5, MongoDB and Mongoose. It creates short URLs, redirects visitors
to the original link, signs users in with JWTs and returns each signed-in user's link history.

## Highlights

- **Shorten with or without an account:** a valid token ties the link to the user, no token saves it without an owner
- **Redirects:** `/u/:id` looks up a short code and redirects to the original URL
- **Accounts:** register, log in and fetch the current user, with passwords hashed using bcrypt
- **Signed sessions:** login returns a JWT that expires after 7 days
- **Input checks:** empty, spaced and malformed URLs are rejected, and usernames and passwords follow clear rules
- **Link history:** `my-links` returns the signed-in user's links, newest first

## Requirements

Node.js 20.19+ (the same as the rest of the project) and a MongoDB database, local or Atlas.

## Getting started

Run these from the `server/` folder:

```bash
npm install
cp .env.example .env      # then fill in the values
npm run dev               # http://localhost:8000
```

On Windows PowerShell, use `copy .env.example .env`. To run the API together with the web app, use `npm run dev` from
the repository root instead.

On startup the server connects to MongoDB first, then listens. It prints the backend URL, the API base URL and the
database status, and exits with an error message if the connection fails.

## Environment variables

| Variable                 | Example                 | Purpose                                                                  |
| ------------------------ | ----------------------- | ------------------------------------------------------------------------ |
| `PORT`                   | `8000`                  | Port the API listens on. Falls back to `3000` if not set                 |
| `MONGODB_URI_CONNECTION` | your connection string  | MongoDB connection string (required)                                     |
| `FRONT_END_ORIGIN`       | `http://localhost:5173` | Web app origin that CORS allows. If not set, any origin is allowed       |
| `JWT_SECRET`             | a long random string    | Secret used to sign and verify login tokens (required for sign-in)       |
| `HOST`                   | `localhost` (default)   | Optional: interface the API binds to                                     |

Set `PORT=8000` for development, because the frontend's Vite proxy forwards `/api/v1` to port 8000. Generate a strong
`JWT_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Never commit real credentials or JWT secrets.

## Scripts

| Command       | What it does                |
| ------------- | --------------------------- |
| `npm run dev` | Start with Nodemon (reloads on changes) |
| `npm start`   | Start with Node             |

## API

Responses are JSON in the form `{ "success": true, "data": ... }`, or `{ "success": false, "message": "..." }` on
errors. Protected routes expect `Authorization: Bearer <token>`.

| Method | Endpoint                    | Auth     | Purpose                                              |
| ------ | --------------------------- | -------- | ---------------------------------------------------- |
| POST   | `/api/v1/auth/register`     | -        | Create an account and return a token                 |
| POST   | `/api/v1/auth/login`        | -        | Sign in and return a token                           |
| POST   | `/api/v1/auth/logout`       | -        | Sign out (see the note below)                        |
| GET    | `/api/v1/auth/me`           | Required | Current user                                         |
| POST   | `/api/v1/short/receive-url` | Optional | Create a short link                                  |
| GET    | `/api/v1/short/my-links`    | Required | List the signed-in user's links, newest first        |
| GET    | `/api/v1/short/u/:id`       | -        | Redirect to the original URL                         |
| GET    | `/u/:id`                    | -        | Same redirect on a shorter path (used for short links) |

### Authentication

`POST /api/v1/auth/register` and `POST /api/v1/auth/login` take a JSON body:

```json
{ "username": "alex", "password": "at-least-8-chars" }
```

Both return the user and a token:

```json
{ "success": true, "data": { "user": { "id": "...", "username": "alex" }, "token": "..." } }
```

- Usernames are trimmed, lowercased and must be 3-30 characters using letters, numbers or underscores.
- Passwords must be at least 8 characters and are stored as bcrypt hashes.
- Registering a taken username returns `409`, wrong credentials return `401`.
- Logout is stateless: the endpoint only confirms the sign-out, and the client discards its token.

### Short links

`POST /api/v1/short/receive-url` takes a JSON body:

```json
{ "url": "https://example.com/some/very/long/path" }
```

It returns the saved link, where `shortUrl` is a random 5-character code:

```json
{ "success": true, "message": "URL received successfully", "data": { "originalUrl": "...", "shortUrl": "k3Zp9", "user": null } }
```

- The URL is trimmed, must not contain spaces and must be a valid URL, otherwise the API returns `400`.
- With a valid token, `user` is the owner's id and the link appears in `my-links`. Without a token the link still
  works but has no owner. An invalid or expired token returns `401`.
- A short link is `<api origin>/u/<shortUrl>`. Opening it redirects to the original URL, and an unknown code returns `400`.

## Project structure

```text
server/
├── server.js                 # Entry point: connects to MongoDB, then starts listening
└── src/
    ├── app.js                # Express app, JSON parsing, CORS and routes
    ├── config/db.js          # MongoDB connection
    ├── controllers/          # url.controller.js and user.controller.js
    ├── middleware/           # requireAuth and optionalAuth (JWT checks)
    ├── models/               # User and Url Mongoose schemas
    └── routes/               # url.route.js (/api/v1/short) and user.route.js (/api/v1/auth)
```

## Data models

- **User:** `username` (unique, lowercase, 3-30 characters), `password` (bcrypt hash) and timestamps.
- **Url:** `originalUrl` (unique), `shortUrl` (unique code), `user` (reference to the owner, or `null`) and timestamps.