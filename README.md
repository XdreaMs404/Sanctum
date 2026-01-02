# Sanctum

> **Privacy-first AI chatbot** — Uncensored, private, premium.

---

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## Style Contract

**Colors**: `#CC7722` (copper) • `#121212` (background) • `#1E1E1E` (surface)  
**Typography**: Spline Sans (Google Fonts) • Material Symbols Outlined

> Full style reference in `docs/style/auth_reference.html` and `docs/style/subscribe_reference.html`

---

## Documentation

| Document | Description |
|----------|-------------|
| [SANCTUM_CONTEXT.md](docs/SANCTUM_CONTEXT.md) | Source de vérité — routes, Ghost rules, style contract |
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Structure dossiers & responsabilités modules |
| [PROMPT_TEMPLATE.md](docs/PROMPT_TEMPLATE.md) | Template prompt réutilisable |
| [ACCEPTANCE_CHECKLIST.md](docs/ACCEPTANCE_CHECKLIST.md) | Checklist validation écran par écran |

### Style References

| File | Description |
|------|-------------|
| [auth_reference.html](docs/style/auth_reference.html) | Écran Auth (login/signup) |
| [subscribe_reference.html](docs/style/subscribe_reference.html) | Écran Abonnement (Plus/Pro) |

---

## Project Structure

```
src/
├── app/        # Routes & Pages
├── state/      # State Management (Zustand)
├── ui/         # Composants UI réutilisables
├── features/   # Modules par fonctionnalité
├── mocks/      # Données mockées
├── api/        # Couche API
└── styles/     # Design tokens CSS
```

---

## Tech Stack

- **Framework**: Vite + React + TypeScript
- **Styling**: Tailwind CSS (config custom)
- **State**: Zustand
- **Routing**: React Router

---

## V1 Features

- ✅ 3 modes: Chat | Code | Images
- ✅ Ghost Mode (no persistence)
- ✅ Model picker + attachments
- ✅ Plus (€9) / Pro (€19) tiers
- ✅ Settings modal (5 tabs)
- ❌ No landing page
- ❌ No right panel / workspaces
