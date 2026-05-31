# Student Performance Tracker

A professional web application for tracking student academic records, analyzing performance trends, predicting future performance, and identifying at-risk students.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/student-tracker run dev` — run the frontend dev server
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 18 + Vite + Tailwind CSS + shadcn/ui + Recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/src/generated/` — generated React Query hooks
- `lib/api-zod/src/generated/` — generated Zod schemas (used by server)
- `lib/db/src/schema/students.ts` — DB schema (students table)
- `artifacts/api-server/src/routes/students.ts` — student CRUD + report/prediction endpoints
- `artifacts/api-server/src/routes/analytics.ts` — analytics/dashboard endpoints
- `artifacts/student-tracker/src/` — React frontend

## Architecture decisions

- Grade calculation (A+/A/B/C/D/F), pass/fail, risk level, and average marks are all computed server-side in route handlers — not stored in the DB — so they always reflect current subject marks.
- At-risk detection is based on attendance < 75% (medium) or < 60% (critical), and average marks < 65% (medium) or < 50% (critical).
- ML prediction uses a lightweight linear regression simulation (attendance + average as features) — no external ML library needed.
- Subject marks are stored as JSONB in the DB to allow flexible subject sets without schema changes.

## Product

- Home Dashboard with summary stats (total students, avg marks, attendance, at-risk count)
- Student Records: searchable/filterable table, add/edit/delete with full form
- Student Detail: full profile, subject grades, report card, recommendations, ML prediction
- Analytics Dashboard: subject performance charts, grade distribution, class comparison, attendance trends, top performers
- At-Risk Students: flagged students with risk factors and alert levels (warning/critical)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Grade/risk fields are computed at query time — do not try to store them in the DB
- Subject marks are stored as JSONB — cast with `(row.subjects as SubjectMarks)` in routes

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
