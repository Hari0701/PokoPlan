# PokoPlan

Real-time Planning Poker: estimate stories together on video, cards sync live across everyone in the room.

Built on [Huddle01](https://huddle01.com) for video/audio and its data-message channel for syncing votes — there's no separate backend for app state, the sync *is* the data channel (see "How voting sync works" below). A tiny Node server only exists to keep the Huddle01 API key off the frontend.

## Status

This was an unfinished 2022 project, picked back up and fixed properly:

- The original video SDK (`@huddle01/huddle01-client@0.0.7`) is now deprecated upstream; migrated to the current, maintained `@huddle01/react` v2.
- The Huddle01 API key used to be hardcoded directly in the frontend source (`src/screens/Main/Huddle.jsx`) — visible to anyone who opened the repo, and usable by anyone who copied it. It's gone from the code now; **if that key is still active on your Huddle01 account, rotate it**, since it was public for a while.
- Planning-poker cards didn't actually select anything (`document.getElementById("card")` on a non-unique id, no state, no handler that did anything). Cards now hold real selection state and sync across the room.
- There was no reveal/reset flow and no way to see who had voted — added both.
- A `setState` call during render in `Main.jsx` could throw or cause extra re-renders depending on React's version — moved into effects.

## Running it locally

You need two things running: the frontend (Vite) and the token server (so the Huddle01 API key never reaches the browser).

1. Get a Huddle01 project: create one at [dashboard.huddle01.com](https://dashboard.huddle01.com) and grab its **API key** and **project ID**.
2. `cp server/.env.example server/.env` and fill in `HUDDLE01_API_KEY`.
3. `cp .env.example .env` and fill in `VITE_HUDDLE_PROJECT_ID`.
4. `npm install`
5. `npm run server` (starts the token server on :8787)
6. `npm run dev` (starts the Vite app) — in a second terminal

Open two browser windows, create a room in one, join with its room id in the other.

## How voting sync works

Everyone in the room exchanges small JSON messages over Huddle01's `useDataMessage` data channel (see `src/screens/Main/Room.jsx`), labeled `"poker"`:

| `type`    | meaning                                              |
| --------- | ----------------------------------------------------- |
| `hello`   | announces your display name when you join             |
| `vote`    | your card selection changed                           |
| `reveal`  | someone hit Reveal — everyone shows their cards        |
| `reset`   | someone hit Reset — new round                          |
| `story`   | the story line being estimated changed                |
| `state`   | sent only to a peer that just joined, so it starts in sync with the room |

There's no database and no server-side game state — if everyone leaves, the round is gone, same as a physical deck of cards.

## Deploying

The frontend was previously deployed at `poko-plan.vercel.app` and should still deploy to Vercel as a static Vite build (`npm run build`, output in `dist/`). The token server (`server/`) is a separate small Node/Express process — it needs to run somewhere that can hold a secret (a Vercel serverless function, a small VM, Railway/Render, etc.) with `HUDDLE01_API_KEY` set as an environment variable there, never in the frontend's env. Point the frontend's `VITE_API_BASE_URL` at wherever that ends up running.

## Verifying the Huddle01 hook shapes

This was built and type-checked against the real `@huddle01/react@2.6.4` / `@huddle01/server-sdk@2.6.2` type declarations in `node_modules` (not guessed from docs alone), but the actual Huddle01 room/media backend wasn't reachable to test a live call end-to-end. If joining or video doesn't work, check `node_modules/@huddle01/react/dist/hooks/*.d.ts` against `src/screens/Main/Room.jsx`, `VideoPanel.jsx`, and `src/components/PeerVideoAudioElem.jsx` first — the hook surface is the most likely thing to have moved.
