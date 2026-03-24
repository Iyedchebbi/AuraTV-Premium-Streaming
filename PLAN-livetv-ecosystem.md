# Overview
Build a complete live TV streaming called AuraTV ecosystem similar to modern platforms. Includes a React mobile web app, an InsForge-powered backend, and a React web admin dashboard.

# Project Type
WEB (Unified React App: Mobile UI + Admin Dashboard) + BACKEND (InsForge)

# Success Criteria
- Fully dynamic channels/categories synced via InsForge API.
- End-to-end functionality: Admin adds channel → Mobile app shows it instantly.
- Seamless, fast mobile app navigation with smooth animations.
- Reliable video playback of .m3u8 streams with fallback/retry logic.

# Tech Stack
- **Frontend App**: Unified React (Vite) Single Page App spanning Admin Dashboard & Mobile UI.
- **Styling / Streaming**: Tailwind CSS (v3.4), `video.js` or `hls.js` for `.m3u8` streams.
- **Backend / Database / Auth**: InsForge (PostgreSQL, REST API, Auth).

# File Structure
```
/
├── src/                # Unified React App
│   ├── components/
│   │   ├── admin/      # Admin UI components
│   │   └── mobile/     # Mobile UI components
│   ├── pages/
│   │   ├── admin/      # /admin routes
│   │   └── mobile/     # / mobile routes (Home, Player, etc)
│   ├── services/       # Shared InsForge SDK client
│   └── context/        # Shared global state
└── PLAN-livetv-ecosystem.md
```

# Task Breakdown

## 1. Foundation & Backend (Agent: `backend-specialist`, Skill: `database-design`)
- **Task 1.1**: Initialize InsForge backend schema for `Categories` and `Channels` (Favorites managed via LocalStorage).
  - INPUT: Schema definitions from this plan
  - OUTPUT: Executed SQL schema in InsForge via `run-raw-sql` tool
  - VERIFY: Select from tables returns empty sets without errors.
- **Task 1.2**: Scaffold the unified web codebase.
  - INPUT: Folder structure map
  - OUTPUT: Initialized single Vite React project
  - VERIFY: The unified app can build and start locally.

## 2. Admin Web Dashboard (Agent: `frontend-specialist`, Skill: `react-best-practices`)
- **Task 2.1**: Setup Shared InsForge SDK inside the app.
  - INPUT: InsForge URL and Anon Key
  - OUTPUT: Initialized SDK client `src/services/insforge.ts`
  - VERIFY: SDK can fetch standard backend metadata.
- **Task 2.2**: Build Admin Authentication flow.
  - INPUT: Admin UI requirements
  - OUTPUT: Secure login page using InsForge Auth
  - VERIFY: Non-authenticated users are redirected to login.
- **Task 2.3**: Build Categories & Channels Management UI.
  - INPUT: Admin CRUD requirements
  - OUTPUT: Forms, Pagination, and Data tables connected to InsForge
  - VERIFY: Adding/editing/deleting a channel updates the database successfully.

## 3. Mobile Web App (Agent: `frontend-specialist`, Skill: `mobile-design`)
- **Task 3.1**: Setup Mobile-First Navigation (Bottom Tabs) via React Router for non-admin routes.
  - INPUT: UI requirement
  - OUTPUT: Main skeleton with Home, Categories, Favorites, and Search
  - VERIFY: Bottom tabs navigate without crashing.
- **Task 3.2**: Implement Video Player Screen.
  - INPUT: WebView / .m3u8 requirements
  - OUTPUT: Fullscreen player with auto-retry logic 
  - VERIFY: Hardcoded .m3u8 link plays correctly.
- **Task 3.3**: Connect App to InsForge API & Global State.
  - INPUT: InsForge API
  - OUTPUT: Dynamic loading of categories, channels, and search via API, and favorites via LocalStorage.
  - VERIFY: Adding a channel in Admin instantly appears in Mobile after refresh.

## 4. Polish & Verification (Agent: `test-engineer`, Skill: `webapp-testing`)
- **Task 4.1**: Enhance Mobile UX (Skeletons, Pull-to-refresh, smooth animations).
  - INPUT: Mobile UI
  - OUTPUT: Polished lists and transitions
  - VERIFY: Zero layout jumping, visual consistency.

# Phase X: Verification
- [ ] No purple/violet hex codes used in Admin
- [ ] Socratic Gate Respected
- [ ] Lint: Pass
- [ ] Security checks: Pass
- [ ] Build Frontend App: Success
