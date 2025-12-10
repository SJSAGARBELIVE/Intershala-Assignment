# Learnlynk Technical Test - Submission

This repository contains a full implementation for the Learnlynk technical test:
- Supabase SQL schema and RLS policies
- Supabase Edge Function (Deno) to create tasks
- Next.js (App Router) page to list tasks due today
- Stripe Checkout integration explanation
- Instructions to run & deploy

## Structure
```
sql/
  schema.sql
  rls.sql
supabase/
  functions/
    create-task/
      index.ts
frontend/
  app/
    dashboard/
      today/
        page.tsx
docs/
  stripe-explanation.md
README.md
```

## Quick local run (development)

### 1. Supabase
- Create a project at https://app.supabase.com
- Go to SQL Editor and run `sql/schema.sql` then `sql/rls.sql`
- Note your `SUPABASE_URL` and `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY`

### 2. Edge Function (Deno)
- Install Supabase CLI: `npm install -g supabase`
- Login: `supabase login`
- From repo root:
```
cd supabase/functions/create-task
supabase functions deploy create-task
# or to serve locally:
supabase functions serve create-task
```

### 3. Frontend (Next.js)
- Ensure Node 18+ installed
```
cd frontend
npm install
# set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local
npm run dev
# open http://localhost:3000/dashboard/today
```

### 4. Testing the Edge Function
Use curl or Postman:
```
curl -X POST http://localhost:54321/functions/v1/create-task \
  -H "Content-Type: application/json" \
  -d '{"application_id":"<application-uuid>","task_type":"call","due_at":"2026-01-01T12:00:00Z"}'
```

## Notes
- This repository uses Next.js App Router and Supabase Edge Functions with Deno runtime.
- Replace environment variables with your Supabase project values before running.
