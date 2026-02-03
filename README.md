# Mitra GMS (Grievance Management System)

[![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)](https://nextjs.org/) [![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)](https://react.dev/) [![Prisma](https://img.shields.io/badge/Prisma-ORM-2d3748?logo=prisma)](https://www.prisma.io/) [![License](https://img.shields.io/badge/license-MIT-informational)](#)

> A grievance management workspace built for district administrations—multi-role, multilingual, and optimized for fast complaint triage, collaboration, and reporting.

## Highlights

- **Role-aware workspace** – NextAuth + Prisma-backed roles unlock tailored views for collector teams, departments, and public users.
- **End-to-end complaint lifecycle** – Capture, split, merge, assign, tag, remark, and resolve complaints with audit-ready histories.
- **Multilingual intake** – English, Hindi, and Marathi locales plus guided flows keep submissions citizen-friendly.
- **Insight-ready data** – React Query-powered dashboards, exports to Excel.
- **Collaboration tools** – Notifications, remark visibility controls, co-sign/report interactions, and media approvals reduce context switching.

## System Overview

Mitra GMS is a Next.js 15 (App Router) application that combines a rich React client, secure API routes, and a PostgreSQL database managed with Prisma. The UI layer leans on shadcn/Radix primitives, Tailwind CSS, and TanStack Query for data orchestration. Authentication flows through Google OAuth (via NextAuth) with JWT sessions, while long-running admin tasks—analytics, exports, AI enrichment—run through API routes and background-friendly scripts.

```
┌── app/                   // App Router pages & API routes
│   ├── auth/              // Sign-in/up, error, loading states
│   ├── api/               // Complaint, analytics, AI, notification endpoints
│   └── (dashboard views)  // Auth-wrapped complaint workspace
├── components/            // UI primitives, charts, dialogs, tables
├── hooks/                 // Client hooks (role, language, onboarding, etc.)
├── lib/                   // Auth helpers, utilities, i18n, Excel export
├── prisma/                // Schema, migrations, seed helpers
└── scripts/seed.ts        // Local bootstrap script
```

## Tech Stack

| Layer      | Details                                                               |
| ---------- | --------------------------------------------------------------------- |
| Framework  | Next.js 15 (App Router) with React 19 + Suspense                      |
| Styling    | Tailwind CSS, shadcn/ui, Radix primitives, Lucide icons               |
| Data       | Prisma ORM on PostgreSQL, TanStack Query for client caching           |
| Auth       | NextAuth (Google OAuth + custom roles)                                |
| Tooling    | TypeScript, ESLint 9, Turbopack dev/build, pnpm                       |
| Automation | Excel export helpers, notifications system, AI-ready Genkit endpoints |

## Getting Started

### 1. Prerequisites

- Node.js 20+ (recommended)
- pnpm (`corepack enable pnpm`) or npm/yarn
- PostgreSQL instance (local Docker works great)

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment

Create a `.env` file in the repo root:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/mitra_gms"
NEXTAUTH_SECRET="replace-with-long-random-string"
GOOGLE_CLIENT_ID="your-google-oauth-client-id"
GOOGLE_CLIENT_SECRET="your-google-oauth-secret"
GEMINI_API_KEY="optional-ai-key"
```

- `DATABASE_URL` powers Prisma + NextAuth persistence.
- `NEXTAUTH_SECRET` signs JWT sessions.

### 4. Prepare the database

```bash
pnpm exec prisma migrate dev
pnpm exec prisma generate
pnpm seed   # runs scripts/seed.ts to prefill core roles/users
```

### 5. Run the app

```bash
pnpm dev          # Next.js dev server with Turbopack
pnpm lint         # Optional: keep the project tidy
pnpm build && pnpm start   # Production build & serve
```

## Key Features in Detail

- **Complaints command center** – `components/complaints-view` hosts list, filters, tabs, and split/merge flows backed by `/api/complaints`.
- **Advanced roles** – Rich enum definitions (`prisma/schema.prisma`) cover collector offices, departments, and elected officials; helper utilities in `lib/utils.ts` map roles to departments and views.
- **Remarks & notifications** – History, remark visibility, and notification APIs enforce traceability for every action.
- **Analytics-ready data** – Server APIs (`app/api/analytics`) aggregate counts and trends; React Query keeps dashboards snappy.
- **AI scaffolding** – `/api/ai/find-stale` and `/api/ai/summarize` routes return placeholders today but are wired for Genkit signals, making it easy to plug in Gemini once keys are available.
- **Internationalization** – Locale JSON files (`lib/locales/{en,hi,mr}.json`) plus a `useLanguage` hook enable on-the-fly translations.

## Development Tips

- **Authorization first** – Wrap new pages in `components/auth-wrapper` to inherit session state and role guards.
- **Prefer hooks** – Shared interactions (notifications, URL params, onboarding hints) already exist in `hooks/`; extend them instead of reimplementing.
- **Database changes** – Always update `prisma/schema.prisma`, run `pnpm exec prisma migrate dev`, and commit the generated migration.
- **Exports & reports** – `lib/export-to-excel.ts` converts complaint datasets into XLSX for offline sharing.

---

Need help or have ideas to extend Mitra GMS? Open an issue, share feedback, or start a discussion—this project grows best with the community it serves.
