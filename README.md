# Sanctum

Sanctum is a front-end prototype of a privacy-focused AI chat app with chat, code and image modes, built with React and TypeScript.

**Status:** interface prototype, one commit on 2 January 2026. No model, server or payment provider is connected yet: sign-in, checkout and every AI answer are simulated in the browser (`src/mocks/`).

## What it does

- **Three modes:** Chat, Code and Images, each with its own history in the sidebar.
- **Streaming replies:** answers appear token by token after a short "thinking" delay. They can be stopped or regenerated.
- **Model picker:** three entries (Sanctum, Sanctum Pro, Vision), unlocked by plan.
- **Attachments:** up to 3 images or PDFs per message, shown as chips. Only the file names are kept.
- **Ghost mode:** a ghost conversation stays in memory and is never written to storage, so it is gone when the tab closes.
- **History:** search, grouping by date (Today, Yesterday, This Week, Older), rename and delete.
- **Code mode:** code blocks with copy, plus a full-screen view with line numbers and download.
- **Images mode:** a grid of 4 placeholder images with a progress ring, and a viewer with download.
- **Account flow:** sign-up or login, a terms dialog, then a plan page (Free with 3 messages, Plus, Pro; monthly or yearly prices).
- **Settings:** Account, Billing and Privacy tabs. Privacy exports saved conversations as JSON or clears the history.
- **Help and FAQ pages**, with a contact form that is not sent anywhere.

The interface copy describes the assistant as "uncensored". In this code, that means the app adds no content filter of its own: what a user gets would depend on the model connected behind it. No model is connected today.

## Privacy in the current code

- Conversations, settings and the mock account (an id and an email) are saved in the browser's `localStorage`, under one key. No message leaves the browser.
- Ghost conversations are filtered out before every save (`src/state/persist.ts`).
- The password typed at sign-up is only compared with its confirmation. It is never stored.
- External requests: Google Fonts (`index.html`) and placeholder images from picsum.photos in Images mode. The prompt is not part of those requests.

## How it is built

- React 19, TypeScript 5.9 in strict mode, Vite 7, Tailwind CSS 3.4. The only runtime dependencies are `react` and `react-dom`.
- **Routing:** a small router on the History API (`src/app/router.tsx`, `src/app/routes.ts`). A guard sends visitors to `/auth`, then `/subscribe`, then `/chat/new` (`src/app/guard.ts`).
- **State:** one store with a reducer, read in React through `useSyncExternalStore` (`src/state/store.ts`). No state library. The store is saved after every action.
- **AI layer:** `src/api/inferenceClient.ts` exposes `streamInference()` and `stopStream()`. The Chat and Code screens only call this module, so a real backend would plug in there. Images mode calls its mock directly.
- **UI:** reusable parts in `src/ui/` (shell, composer, messages, modals, menus, toasts), one folder per screen in `src/features/`.
- **Size:** 51 TypeScript files, about 6,200 lines in `src/`.

## Run it locally

Requires Node.js 20.19+ or 22.12+ (Vite 7).

```bash
npm install
npm run dev       # development server on http://localhost:5173
npm run build     # type-check (tsc -b), then build into dist/
npm run preview   # serve the build
npm run lint
```

Any email and password work on the sign-in page. Choose a plan to reach the chat. To start again from zero, clear the site's local storage (key `sanctum_state`).

## Repository layout

```
src/
  app/        router, routes, guard, root component
  api/        inference client (streaming, stop)
  features/   screens: auth, subscribe, chat, code, images, help
  mocks/      simulated model replies and image generation
  state/      store, actions, selectors, localStorage persistence
  ui/         shell, composer, chat, modals, menus, feedback, toast
  styles/     Tailwind entry file
public/logos/ app logo
docs/
  ARCHITECTURE.md   notes on each module
  style/            HTML design references for the sign-in and plan screens
```

## Limits and next steps

- No real model yet. Next step: an inference backend behind `streamInference()`. The product notes target self-hosted open-weight models.
- Login, plans and payment are simulated, and the route guard runs in the browser only.
- Some interface text describes the planned product rather than this prototype (encryption, Stripe, DALL-E 3). It needs to match the code before a public demo.
- Attachments keep only the file name; the files are not read.
- Image sessions are not saved, and the sidebar has no mobile layout yet.
- No automated tests yet.
