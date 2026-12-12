# Architecture

The storefront is a Vite SPA. React owns catalog filtering, cart state, and UI presentation. Product fixtures live in `src/App.tsx` for smoke testing and can later be replaced by Supabase queries.

## Boundaries

- Browser UI: React components and local cart state.
- External backend: Supabase Auth and database services.
- Static assets: Unsplash-hosted product images with local fallbacks planned separately.

The browser may use only public Supabase configuration (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). Server-only secrets must never enter the SPA.
