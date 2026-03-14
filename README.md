# Extensiv WMS Dashboard

Production-ready Next.js 14 App Router starter for warehouse workflows with reusable CRUD pages, sidebar navigation, TailwindCSS, and Supabase-ready infrastructure.

## Stack

- Next.js 14 (App Router)
- TypeScript (strict mode)
- TailwindCSS
- Supabase client setup
- Vercel deployment config

## Folder Architecture

```text
src/
  app/
  components/
  lib/
  services/
  types/
  db/
```

## Available Routes

- `/login`
- `/signup`
- `/dashboard`
- `/warehouses`
- `/clients`
- `/products`
- `/locations`
- `/inventory`
- `/receiving`
- `/orders`
- `/picking`
- `/shipments`

Each listed route includes:

- list view
- create form
- edit form

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Supabase Setup

1. Copy `.env.example` to `.env.local`.
2. Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Apply schema from `src/db/schema.sql` in your Supabase project.

## Deployment (Vercel)

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import into Vercel.
3. Add the environment variables from `.env.example`.
4. Deploy. `vercel.json` and Next.js standalone output are already configured.
