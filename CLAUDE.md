## Lessons

- Every request is a TanStack Query query or mutation in `src/api/<service>/` (`supabase`, `gateway`, `services`), with one shared query client in `src/lib/query-client.ts` and React Query Devtools, as in voisen-admin. (2026-12-13, web app)
- App-wide state such as the session and modals lives in a zustand store in `src/hooks/` (`use-session.ts`, `use-modals-store.ts`). Each component reads what it needs itself, with no prop drilling, and checks like "signed in?" sit in the component that needs them. (2026-12-13, web app)
- Types go in `src/types/`, constants in `src/constants/`, hooks and stores in `src/hooks/`. (2026-12-13, web app)
