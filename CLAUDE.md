# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server (Next.js + Turbopack), http://localhost:3000
npm run build    # production build
npm run start    # run the production build
npm run lint     # next lint (ESLint, flat config extending next/core-web-vitals + next/typescript)
```

There is no test runner configured (no jest/vitest/playwright, no `test` script). The two checks actually used to verify a change compiles/lints cleanly are:

```bash
npx tsc --noEmit -p tsconfig.json
npx eslint <changed files>
```

There's no way to run a "single test" because there are no tests — verify changes with the two commands above plus manual exercising of the feature.

## Architecture

Next.js 15 App Router, React 18, TypeScript (`strict: true`), Tailwind CSS 3. Path alias `@/*` → `src/*`.

### Two user surfaces, gated client-side only

Routes split into `src/app/admin/**` and `src/app/employee/**`. There is **no server middleware** — all auth/role gating happens client-side via `ProtectedRoute` (`src/app/common/protectedRoute.tsx`), which reads `user` from `AuthProvider` (`src/app/context/authContext.tsx`, backed by `localStorage`) and compares `user.is_payroll_staff` against the page's `allowedUserTypes` prop (default `["admin", "employee"]`). Unauthenticated users are redirected to `/login`; wrong-role users are redirected to `/admin` or `/employee`.

### Page composition pattern

Route `page.tsx` files are thin wrappers — business logic and UI live in a "Screen" component under `src/app/components/<domain>/`, not in the page file itself:

```tsx
<ProtectedRoute>
  <DashboardLayout>                 {/* or EmployeeDashboardLayout under employee/ routes */}
    <main className="...">
      <SomeDomainScreen />          {/* the actual page lives here */}
    </main>
  </DashboardLayout>
</ProtectedRoute>
```

Dynamic routes use the Next.js 15 async `params` API — `params: Promise<{ id: string }>`, and the page component must `await params` before use.

`src/app/components/` subfolder casing is inconsistent (`Bonus` vs `bonuses`, `Admin/Bonus`, `employee-managemnt` is a typo, etc.) — check the exact folder name on disk rather than assuming a casing convention.

### Two coexisting data-fetching patterns

- **Legacy**: Zustand stores under `src/stores/**` that call `axiosInstance` directly inside store actions (e.g. `src/stores/employee-dashboard/leave/leaveType.ts`).
- **Current/preferred**: React Query hooks under `src/app/hooks/useQueries/<domain>/`, each wrapping an `axiosInstance` call in `useQuery`/`useMutation`. New data-fetching work should use this pattern, not zustand+axios directly — this was an explicit, repeated redesign direction for the app (e.g. the `leave` domain was migrated hook-by-hook this way).

Established conventions inside `useQueries/<domain>/` hooks:
- A query hook returns the typed response as-is; mutation hooks return `{ mutate, isPending }` and leave `onSuccess`/`onError` to be supplied by the call site (toast feedback and `queryClient.invalidateQueries` happen there, not inside the hook).
- Optimistic-update flows (e.g. comment likes) use `onMutate` + `queryClient.setQueryData` with a snapshot/rollback in `onError`, rather than waiting on invalidation.
- API response shapes are inconsistent per endpoint — some wrap as `{ message, data }`, others return a bare array/object, and field types for the "same" concept can differ between endpoints (e.g. an id typed `string` in one list response and expected as an `int` elsewhere). Don't assume a shape; verify against the real payload.
- Never reformat or re-parse a date/label string returned by the API — it's already formatted for display. The only acceptable transformation is plain string concatenation of two already-formatted fields (e.g. `` `${start_date} – ${end_date}` ``).

### HTTP client

`src/app/utils/axios.ts` exports the single `axiosInstance` used everywhere (both patterns above). Base URL comes from `NEXT_PUBLIC_API_BASE_URL` (set per-environment in `.env.local` / `.env.production`). Request interceptor attaches `Authorization: Bearer <access>` from `localStorage["access"]` plus a CSRF cookie header. Response interceptor auto-refreshes the access token on a 401 using `localStorage["refresh"]`; if refresh fails it clears auth storage, dispatches a `sessionConflict` window event, and hard-redirects to `/login`. A separate `tokenExpired` window event (handled in `AuthProvider`) triggers an auto-logout after a delay.

### Shared UI primitives (`src/app/common/`)

Reuse these instead of rebuilding per-feature: `Button.tsx`, `DashBoardLayout.tsx` / `employee-dashboard/common/employeeLayout.tsx`, `loadingState.tsx` (`LoadingState`), `errorFetch.tsx` (`ErrorFetch`, has a built-in retry button), `modal/` (`ModalOverlay`), `tableActionMenu.tsx` (the row "⋮" action menu, portal-rendered), `tablePagination.tsx`, `searchableSelect.tsx` (searchable dropdown, e.g. employee pickers), `sideDrawer/`. Tables generally follow the same shape: a search+filter toolbar, a `min-w-[...]` + `whitespace-nowrap` table wrapped in `overflow-x-auto` for horizontal scroll on long content, client-side filter/paginate/slice, and a `TableActionMenu` per row.

### Styling

`tailwind.config.ts` defines a shadcn-style CSS-variable palette (`--primary`, `--background`, etc.), but in practice most feature code uses literal arbitrary hex values matching Figma directly (`text-[#2F2F33]`, `bg-[#E37915]`, `border-[#E3E3E5]`) rather than the semantic tokens. Follow the existing file's convention rather than introducing the semantic tokens into hex-based files.
