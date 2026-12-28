# Clean Cut

A small web app for finding clean and explicit versions of the same track in a
Spotify user's Liked Songs, then reviewing matches before removing anything.

## Current status

The repository contains the React + TypeScript + Vite starter and an initial
product landing screen. Spotify sign-in and library scanning are not connected
yet; the Connect button is intentionally disabled until OAuth is configured.

## Planned first slice

1. Add Spotify OAuth using Authorization Code with PKCE.
2. Request only the permissions needed to read and modify saved tracks.
3. Page through the user's saved tracks and retain Spotify's `explicit` field.
4. Group likely clean/explicit pairs, while marking uncertain matches for
   manual review.
5. Let the user approve removals individually; never remove tracks during a
   scan or without explicit confirmation.

## Run locally

```sh
npm install
npm run dev
```

Build the production bundle with `npm run build`, and run lint with `npm run
lint`.
