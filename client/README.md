# Linkra frontend

> Part of the Linkra project. See the [main README](../README.md) for the full preview and project overview.

<p align="center">
  <img src="public/screenshots/00-cover-2400x1350.png" alt="Linkra preview" width="100%" />
</p>

The web app for Linkra: a responsive single-page application for shortening URLs, signing in and keeping every link you
create in a personal dashboard. It is built with React 19, Vite 8 and Tailwind CSS v4, with Axios for the API, Lucide
icons and React Hot Toast for notifications.

## Highlights

- **Shorten without an account:** paste a URL on the home page and get a short link in a result dialog
- **One-click copy:** copy from the result dialog or from any row in your dashboard
- **Accounts:** sign in and create-account screens that share one form, with clear error messages from the server
- **AI smart links:** titles, summaries, tags and readable link names for signed-in users
- **Personal dashboard:** every link you create while signed in, newest first, with the original URL and date
- **Simple state:** two small React context providers (user and links), no extra state library
- **Responsive:** works on phones, tablets and desktops, with a compact header on small screens
- **Clean look:** dark theme built from a handful of Tailwind design tokens, using the Geist font

## Requirements

Node.js 20.19+ (required by Vite 8) and the Linkra API running (default `http://localhost:8000`).

## Getting started

Run these from the `client/` folder:

```bash
npm install
cp .env.example .env      # then fill in the value
npm run dev               # http://localhost:5173
```

On Windows PowerShell, use `copy .env.example .env`.

In development, Vite forwards `/api/v1` requests to `http://localhost:8000`, so no CORS setup is needed. To run the
frontend and the API together, use `npm run dev` from the repository root instead.

## Environment variables

| Variable                  | Example                 | Purpose                                                                           |
| ------------------------- | ----------------------- | --------------------------------------------------------------------------------- |
| `VITE_BACKEND_END_ORIGIN` | `http://localhost:8000` | Public API origin used to build short links. If not set, the current origin is used |

Set it before running `npm run build` when the app is deployed, so the short links point at your real API host.

## Commands

| Command           | What it does                          |
| ----------------- | ------------------------------------- |
| `npm run dev`     | Start the dev server                  |
| `npm run build`   | Create a production build in `dist/`  |
| `npm run preview` | Serve the production build locally    |
| `npm run lint`    | Lint with ESLint                      |

## Project structure

```text
src/
├── api/          # Axios helpers: client.js (token, API origin), auth.js, links.js
├── components/   # AiDetails, LinkRow, ResultModal, ShortenCard
├── context/      # AuthContext (user and token) and LinkraContext (links and shortening)
├── hooks/        # useAuth, useLinkra, useNavigation
├── layout/       # AppLayout: header with logo and navigation
├── pages/        # HomePage, AuthPage, DashboardPage
├── routes/       # AppRouter: chooses the screen and wires the pages together
├── App.jsx       # Providers and toast setup
├── index.css     # Tailwind import, design tokens and shared component classes
└── main.jsx      # Entry point
```

## Screens

| Screen                   | Path         | What it does                                                        |
| ------------------------ | ------------ | ------------------------------------------------------------------- |
| Home                     | `/`          | Shorten a URL; shows a result dialog with a copy button             |
| Sign in / Create account | `/auth`      | Authentication; signed-in users are sent to the dashboard           |
| Dashboard                | `/dashboard` | Shorten more links and see every link you have created              |

Navigation uses the browser history directly, so there is no router library. Any other path shows the home page, and
opening the dashboard while signed out sends you back to the home page.

## How it works

- **Sessions:** after signing in, the token is stored in the browser's local storage under `linkra_token`. When the app
  starts it asks `/api/v1/auth/me` for the current user, and clears the token if the server rejects it.
- **Requests:** `src/api` holds one small module per API area. When a token exists it is sent as a `Bearer` header, and
  the same short-link request works with or without one.
- **Links:** `LinkraContext` shortens URLs, loads the dashboard list and copies links to the clipboard. New links are
  added to the top of the list straight away.
- **Short link addresses:** each link is shown as `<VITE_BACKEND_END_ORIGIN>/u/<code>`, which is served by the API.
- **Styling:** colors, fonts and the shared `card`, `input` and `btn` classes live in `src/index.css`, so the look can
  be changed in one place.
- **Feedback:** success and error messages from the server are shown as toast notifications.