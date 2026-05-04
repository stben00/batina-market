# Copilot Instructions for Batina Market Monorepo

## Overview
This monorepo contains a Django backend (`backend_new`) and a React frontend (`frontend_new`). The backend is an online store API and admin, the frontend is a modern e-commerce SPA. Both are developed and deployed independently, but communicate via HTTP API.

## Architecture & Structure
- **backend_new/**: Django 5+ project, API via django-ninja, custom config via YAML, PostgreSQL DB, S3/FS storage, Telegram integration.
  - `onlinestore_backend/` — main Django project code
  - `apps/products/`, `apps/orders/` — main business logic
  - `core/` — settings, config, storage, URLs
  - `config.yaml` — runtime config (never commit secrets)
  - `manage.py` — entrypoint, always set `PYTHONPATH` and `BACKEND_CONFIG_PATH`
- **frontend_new/**: React (CRA), TypeScript, TailwindCSS, component-driven, API calls via `src/api/`
  - `src/pages/` — page-level routes
  - `src/components/` — UI and layout
  - `src/api/` — backend API wrappers
  - `src/contexts/` — React context (e.g. cart)

## Key Workflows
### Backend
- **Install:**
  ```sh
  cd backend_new
  python3 -m venv .venv && source .venv/bin/activate
  pip install -r requirements.txt # or use poetry as in README
  ```
- **Config:**
  - Copy `config.example.yaml` → `config.yaml`, fill secrets
  - Set env: `export BACKEND_CONFIG_PATH=$(pwd)/config.yaml`
- **Run:**
  ```sh
  PYTHONPATH=. BACKEND_CONFIG_PATH=$(pwd)/config.yaml .venv/bin/python onlinestore_backend/manage.py runserver 8000
  ```
- **Migrate:**
  ```sh
  PYTHONPATH=. BACKEND_CONFIG_PATH=$(pwd)/config.yaml .venv/bin/python onlinestore_backend/manage.py migrate
  ```
- **Tests:** (not standard, add if needed)

### Frontend
- **Install:**
  ```sh
  cd frontend_new
  npm install
  ```
- **Run:**
  ```sh
  npm start # defaults to :3000, use PORT=3001 npm start for custom port
  ```
- **Build:**
  ```sh
  npm run build
  ```

## Conventions & Patterns
- **Backend:**
  - All config/secrets via YAML, not env vars
  - Use `django-ninja` for API endpoints
  - Use `core/config.py` for all settings loading
  - All business logic in `apps/` submodules
- **Frontend:**
  - Use Tailwind utility classes for all styling
  - API calls via `src/api/axios.ts` and `src/api/catalog.ts`
  - State via React Context (`src/contexts/CartContext.tsx`)
  - Pages in `src/pages/`, components in `src/components/`

## Integration Points
- **API:** Frontend talks to backend via HTTP (see `src/api/`)
- **Auth:** (if present) handled via backend API
- **Media:** Uploaded via backend, served from `/media/` or S3

## Examples
- To add a new backend API: create a Ninja router in `apps/*/api/public.py`, wire in `public_api.py`
- To add a new frontend page: add a file to `src/pages/`, register route in `App.tsx`

---

For more, see `backend_new/README.md` and `frontend_new/README.md`.
