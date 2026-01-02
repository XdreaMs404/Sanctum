# Sanctum — Architecture

> Structure des dossiers et responsabilités par module.

---

## Folder Structure

```
sanctum/
├── docs/                          # Documentation
│   ├── SANCTUM_CONTEXT.md        # Source de vérité
│   ├── ARCHITECTURE.md           # Ce fichier
│   ├── PROMPT_TEMPLATE.md        # Template pour chaque étape
│   ├── ACCEPTANCE_CHECKLIST.md   # Checklist par écran
│   └── style/                    # Références visuelles
│       ├── auth_reference.html   # Écran auth (HTML)
│       └── subscribe_reference.html  # Écran subscribe (HTML)
│
├── src/
│   ├── app/                      # Routing & Pages
│   │   ├── routes.tsx           # Configuration des routes
│   │   └── pages/               # Composants de pages
│   │       ├── AuthPage.tsx
│   │       ├── SubscribePage.tsx
│   │       ├── ChatPage.tsx
│   │       ├── CodePage.tsx
│   │       └── ImagesPage.tsx
│   │
│   ├── state/                    # State Management
│   │   ├── store.ts             # Store principal (Zustand)
│   │   ├── authStore.ts         # État authentification
│   │   ├── chatStore.ts         # État conversations
│   │   └── settingsStore.ts     # Préférences utilisateur
│   │
│   ├── ui/                       # Composants UI Réutilisables
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Modal.tsx
│   │   ├── Dropdown.tsx
│   │   ├── Toggle.tsx
│   │   ├── Card.tsx
│   │   ├── Sidebar.tsx
│   │   └── Composer.tsx         # Barre de saisie sticky
│   │
│   ├── features/                 # Modules par Fonctionnalité
│   │   ├── auth/                # Login/Signup
│   │   ├── subscribe/           # Paywall
│   │   ├── chat/                # Mode Chat
│   │   ├── code/                # Mode Code
│   │   ├── images/              # Mode Images
│   │   ├── settings/            # Modal Settings
│   │   └── ghost/               # Ghost mode logic
│   │
│   ├── mocks/                    # Données Mockées
│   │   ├── users.ts             # Mock users
│   │   ├── chats.ts             # Mock conversations
│   │   ├── models.ts            # Mock model list
│   │   └── moderation.ts        # Mock soft moderation
│   │
│   ├── api/                      # Couche API
│   │   ├── client.ts            # HTTP client setup
│   │   ├── auth.ts              # Auth endpoints
│   │   ├── chat.ts              # Chat endpoints
│   │   └── inference.ts         # Inference stubs
│   │
│   └── styles/                   # Styles & Tokens
│       ├── tokens.css           # CSS variables (colors, spacing)
│       ├── base.css             # Reset & global styles
│       └── components.css       # Styles composants
│
├── public/                       # Assets statiques
├── index.html                    # Entry point
├── vite.config.ts               # Config Vite
├── tailwind.config.js           # Config Tailwind
└── package.json
```

---

## Module Responsibilities

### `/src/app` — Routing & Pages
- Configuration React Router
- Composants de pages (1 page = 1 route)
- Logic de redirection (`/` → auth/subscribe/chat)
- Layout principal (Sidebar + Main)

### `/src/state` — State Management
- Stores Zustand (ou Context)
- Persistance localStorage (settings, session)
- NO persistance si Ghost mode

### `/src/ui` — Composants UI
- Composants **atomiques** réutilisables
- Suivent le **Style Contract**
- Aucune logique métier
- Props typées

### `/src/features` — Feature Modules
- Logique métier isolée par feature
- Composants spécifiques à la feature
- Hooks custom par feature
- Couplage minimal entre features

### `/src/mocks` — Mock Data
- Data statique pour dev/demo
- Stubs de réponses API
- Liste de modèles disponibles
- Fonction mock modération

### `/src/api` — API Layer
- Abstraction HTTP
- Endpoints typés
- Stubs pour inference
- Error handling

### `/src/styles` — Design Tokens
- Variables CSS (couleurs, spacing, radii)
- Reset CSS
- Styles globaux

---

## Key Principles

1. **Separation of Concerns** — UI / Logic / Data isolés
2. **Style Contract** — Tous les composants suivent `SANCTUM_CONTEXT.md`
3. **Feature Isolation** — Chaque mode (Chat/Code/Images) est autonome
4. **Mock-First** — Toutes les données sont mockées (pas de backend V1)
5. **Ghost-Aware** — Vérifier `ghostMode` avant toute persistance
