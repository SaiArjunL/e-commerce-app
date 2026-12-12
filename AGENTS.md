# ShopSphere Agent Guide

- Stack: React 19, TypeScript, Vite, Supabase SDK, Vitest.
- App entry: `src/main.tsx`; UI and state: `src/App.tsx`; styles: `src/App.css`.
- Routes are currently single-page; keep product/cart behavior in typed React components.
- Start: `npm run dev` (port 5173).
- Gates: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
- Never commit secrets or `.env` files. Only `VITE_*` public keys belong in browser env.
- Keep PII and payment data out of local state/logs; use Supabase Auth and secure policies.
- Read `docs/architecture.md`, `docs/domain.md`, and `LEARNINGS.md` before planning or coding.
