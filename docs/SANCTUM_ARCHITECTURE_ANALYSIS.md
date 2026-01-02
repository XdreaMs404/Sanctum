# Sanctum — Architecture Analysis (V1.1)

> Complete architectural context for maintenance, extension, and refactoring.

---

# Project Overview

**Sanctum** is a privacy-first, uncensored AI chatbot SaaS web application with three modes: Chat, Code, and Image generation. Built as a premium dark-themed application with copper/bronze accent colors, it features:

- **Privacy-first**: Ghost Mode for ephemeral sessions (no persistence)
- **Open models**: designed to run self-hosted open-weight models
- **Premium UX**: Dark SaaS interface with custom streaming responses
- **Tiered Pricing**: Free (3-message trial) → Plus (€9) → Pro (€19)

**Current State**: V1.1 frontend with mocked backend, custom routing and state management.

---

# Architecture Summary

| Layer | Technology |
|-------|------------|
| **Framework** | React 19.2 + TypeScript 5.9 |
| **Bundler** | Vite 7.2 |
| **Styling** | Tailwind CSS 3.4 (custom theme) |
| **State** | Custom pub/sub store (no Redux/Zustand) |
| **Routing** | Custom History API router (no React Router) |
| **Data** | Fully mocked API with streaming simulation |

---

# Folder Structure

```
sanctum/
├── docs/                    # Documentation (9 files)
├── public/                  # Static assets
│   └── logos/              # Brand logos
├── src/
│   ├── api/                # Inference client (2 files)
│   ├── app/                # Router + Pages (4 files)
│   ├── assets/             # Build-processed assets
│   ├── features/           # 6 feature modules (13 files)
│   ├── mocks/              # Mock AI responses (3 files)
│   ├── state/              # State management (4 files)
│   ├── styles/             # Tailwind entry point
│   └── ui/                 # 8 component groups (21 files)
├── dist/                   # Production build output
└── [config files]          # vite, tailwind, tsconfig, etc.
```

---

# Folder Responsibilities

## `/docs`

Project documentation and specifications:

| File | Purpose |
|------|---------|
| `SANCTUM_CONTEXT.md` | Source of truth: routes, Ghost rules, style contract |
| `ARCHITECTURE.md` | Folder structure reference (original) |
| `V1.1.md` | V1.1 improvement plan (16 fixes) |
| `V1.1_realisation.md` | V1.1 implementation log |
| `ACCEPTANCE_CHECKLIST.md` | QA validation checklist |
| `style/` | Reference HTML (auth, subscribe screens) |

## `/src/app` — Routing & Layout

| File | Role |
|------|------|
| `App.tsx` | Root component, route switch, layout selection |
| `router.tsx` | Custom History API router with `useRouter()` hook |
| `routes.ts` | Route constants + `matchRoute()` + `buildPath()` |
| `guard.ts` | Auth/subscription guards, root redirect logic |

**Key Routes**:
```
/auth         → AuthPage
/subscribe    → SubscribePage
/help         → HelpPage
/faq          → FaqPage
/chat/new     → ChatNew (Shell)
/chat/:id     → ChatThread (Shell)
/code/new     → CodeNew (Shell)
/code/:id     → CodeThread (Shell)
/images/new   → ImagesNew (Shell)
/images/:id   → ImagesThread (Shell)
```

**Guard Logic**:
- `/` → `/auth` (not logged) | `/subscribe` (no subscription) | `/chat/new`
- Pro users redirected from `/subscribe` → `/chat/new`
- All routes except `/auth` require authentication

## `/src/state` — State Management

| File | Purpose |
|------|---------|
| `store.ts` | Redux-like store (371 lines), reducer, `useStore()` hook |
| `types.ts` | TypeScript types for state, actions, entities (126 lines) |
| `selectors.ts` | Derived state: `isLoggedIn`, `canUseImages`, `getFreeMessagesRemaining` |
| `persist.ts` | localStorage sync (ghost threads excluded) |

**State Shape** (`AppState`):
```typescript
{
  authStatus: 'anonymous' | 'authenticated',
  user: { id, email } | null,
  subscription: { plan: 'none'|'free'|'plus'|'pro', expiresAt },
  threads: Thread[],
  activeThreadId: string | null,
  totalFreeMessagesSent: number,  // Persistent free tier counter
  settings: { ghostDefault, theme, density, defaultModels, autoVision },
  sidebarCollapsed: boolean,
  settingsModalOpen: boolean
}
```

**Key Actions**:
- `LOGIN`, `LOGOUT`, `SET_PLAN`
- `CREATE_THREAD`, `DELETE_THREAD`, `RENAME_THREAD`
- `SEND_MESSAGE`, `START_STREAMING`, `APPEND_TOKEN`, `STOP_STREAMING`
- `UPDATE_SETTINGS`, `CLEAR_HISTORY`

## `/src/features` — Feature Modules

| Module | Files | Description |
|--------|-------|-------------|
| `auth/` | `AuthPage.tsx` | Login/Signup with mock auth |
| `subscribe/` | `SubscribePage.tsx` | Tier selection (Free/Plus/Pro) |
| `chat/` | `ChatNew.tsx`, `ChatThread.tsx`, `index.ts` | General chat mode |
| `code/` | `CodeNew.tsx`, `CodeThread.tsx`, `index.ts` | Code generation mode |
| `images/` | `ImagesNew.tsx`, `ImagesThread.tsx`, `index.ts` | Image generation (Pro only) |
| `help/` | `HelpPage.tsx`, `FaqPage.tsx` | Support contact form + FAQ |

**Feature Pattern**:
- `*New.tsx` = Empty state with suggestions
- `*Thread.tsx` = Active conversation with messages

## `/src/ui` — Reusable Components

| Group | Components | Purpose |
|-------|------------|---------|
| `chrome/` | `TopHeader`, `GridOverlay`, `AmbientGlow` | Visual effects, header |
| `shell/` | `Shell`, `Sidebar`, `ThreadListItem` | Main app layout |
| `composer/` | `Composer`, `AttachmentChips`, `ModelPicker` | Message input bar |
| `chat/` | `Message`, `MarkdownLite` | Message rendering |
| `modals/` | `SettingsModal`, `EditorModal`, `ImageModal`, `GhostConfirmModal`, `TermsModal`, `ModalBase` | Modal dialogs |
| `feedback/` | `ProgressRing`, `Skeleton` | Loading states |
| `menus/` | `ContextMenu` | Context menus |
| `toast/` | `ToastHost` | Toast notifications |

## `/src/api` — Inference Client

| File | Purpose |
|------|---------|
| `inferenceClient.ts` | Streaming API wrapper (143 lines) |

**Streaming Interface**:
```typescript
streamInference(request, callbacks) → StreamController
// callbacks: onToken, onComplete, onError
// controller: stop(), isRunning()
```

## `/src/mocks` — Mock Data

| File | Purpose |
|------|---------|
| `mockAI.ts` | Model-specific response generation (332 lines) |
| `mockImages.ts` | Image generation simulation |

**Model Configurations**:
| ID | Display Name | Token Delay | Style |
|----|--------------|-------------|-------|
| `general` | Sanctum Core | 30ms | conversational |
| `reasoning` | Sanctum Oracle | 50ms | analytical |
| `code` | Sanctum Forge | 25ms | technical |
| `vision` | Sanctum Sight | 40ms | visual |
| `image` | Sanctum Atlas | 60ms | creative |

---

# Key Files Explained

## `src/app/router.tsx`

Custom router using History API:
- `RouterProvider` context wrapper
- `useRouter()` returns `{ pathname, route, params, navigate }`
- `navigate(path, { replace })` function with guard checks
- Handles `popstate` events for back/forward navigation
- Initial guard check on mount

**Design Decision**: Zero-dependency router for full control over navigation guards and Ghost Mode handling.

## `src/state/store.ts`

Custom Redux-like store implementation:
- Singleton `Store` class with `getState()`, `dispatch()`, `subscribe()`
- Single reducer function handling all 20+ action types
- `useSyncExternalStore` integration via `useStore()` hook
- Auto-persist on every dispatch (ghost threads filtered)
- Streaming actions: `START_STREAMING`, `APPEND_TOKEN`, `STOP_STREAMING`

## `src/ui/composer/Composer.tsx`

Premium input bar (275 lines):
- Glass effect with backdrop blur
- Auto-resize textarea (no scrollbar)
- Attachment limit (3 files max)
- Model picker dropdown
- Ghost mode toggle with confirmation modal
- **Free tier integration**: Shows upgrade CTA when limit reached
- Enter to send, Shift+Enter for newline

## `src/api/inferenceClient.ts`

Streaming wrapper:
- Manages active streams per thread
- Variable token delay (pauses at newlines, sentence ends)
- "Thinking" delay before streaming starts
- Stop/resume capabilities
- Cleans up on completion

---

# Dependencies Overview

## Production (2)
- `react` 19.2.0
- `react-dom` 19.2.0

## Development (15)
| Category | Packages |
|----------|----------|
| Build | `vite`, `@vitejs/plugin-react`, `typescript` |
| Styling | `tailwindcss`, `postcss`, `autoprefixer`, `@tailwindcss/forms`, `@tailwindcss/container-queries` |
| Types | `@types/react`, `@types/react-dom`, `@types/node` |
| Linting | `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` |

**Notable Absences**: No routing library, no state library, no UI framework, no testing framework.

---

# Tier System (V1.1)

| Plan | Price | Access |
|------|-------|--------|
| **Free** | €0 | 3 messages total, Chat only, no attachments |
| **Plus** | €9/mo | Unlimited Chat + Code, attachments |
| **Pro** | €19/mo | All features including Images |

**Selectors**:
- `isFreeUser()` → boolean
- `canUseCode()` → Plus or Pro
- `canUseImages()` → Pro only
- `getFreeMessagesRemaining()` → number (max 3)

---

# Conventions

## Naming
- **Components**: PascalCase (`ChatNew.tsx`)
- **Utilities**: camelCase (`selectors.ts`)
- **Constants**: SCREAMING_SNAKE_CASE (`ROUTES`)
- **CSS**: Tailwind utilities + custom theme tokens

## File Organization
- Features re-export via `index.ts`
- UI components grouped by purpose (`/modals`, `/chrome`)
- Each feature has New + Thread pattern

## Code Style
- Functional components only
- `useSyncExternalStore` for store integration
- Section comments: `// ============== Section ==============`
- TypeScript `strict: true` enforced

---

# Style Contract

## Colors
| Token | Value | Usage |
|-------|-------|-------|
| `primary` | `#CC7722` | Copper/bronze accent |
| `background-dark` | `#121212` | Page background |
| `surface-dark` | `#1E1E1E` | Card surfaces |
| `border-dark` | `#332a22` | Borders |
| `text-dim` | `#D4C7B5` | Body text |
| `text-muted` | `#8A8175` | Secondary text |

## Typography
- **Font**: Spline Sans (Google Fonts)
- **Icons**: Material Symbols Outlined

## Effects
- Grid overlay at 3% opacity
- Glow shadows on cards and buttons
- Shimmer animation for skeletons
- Backdrop blur on composer

---

# Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Custom router | Full control over guards, Ghost Mode, no dependencies |
| Custom store | Precise persistence control for ghost threads |
| Zero external state/routing | Minimal bundle, no breaking changes |
| Mock-first development | Frontend/backend parallelization |
| Streaming simulation | Realistic UX testing without backend |
| 3-message Free limit | Cost control (bounded trial) |
| Tier gating at UI level | Immediate feedback, clean UX |

---

# Potential Improvements

## High Priority
1. **Add testing**: No tests exist; add Vitest + Testing Library
2. **Server-side validation**: Client-side tier checks can be bypassed
3. **Error boundaries**: No React error handling
4. **Virtual scrolling**: Large message histories will slow down

## Medium Priority
5. **Accessibility**: Missing ARIA labels, keyboard navigation incomplete
6. **Mobile optimization**: No responsive testing evidence
7. **i18n**: `lang="fr"` but no translation system
8. **Analytics**: No tracking or error logging

## Low Priority
9. **Code splitting**: No lazy loading
10. **SEO meta tags**: Minimal Open Graph support
11. **PWA support**: Offline capability

---

# Risk Summary

| Risk | Impact | Likelihood |
|------|--------|------------|
| Client-side security bypass | High | High |
| No automated tests | High | Medium |
| Performance at scale | Medium | High |
| Accessibility gaps | Medium | High |
| Mobile UX issues | Medium | High |

---

# Quick Reference

| Aspect | Value |
|--------|-------|
| Entry Point | `src/main.tsx` |
| Router | `src/app/router.tsx` |
| Store | `src/state/store.ts` |
| Main Layout | `src/ui/shell/Shell.tsx` |
| Input Bar | `src/ui/composer/Composer.tsx` |
| Mock AI | `src/mocks/mockAI.ts` |
| LocalStorage Key | `sanctum_state` |
| Primary Color | `#CC7722` |
| Font | Spline Sans |
| Icons | Material Symbols Outlined |
