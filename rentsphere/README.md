# RentSphere — Smart Property Rental and Tenant Management Platform

A React + Supabase web application for renting homes in Bangladesh: discovery, visit booking, applications, agreements, rent records and maintenance.

## Problem statement
Renting in Bangladeshi cities often runs on "To-Let" signs, brokers and phone calls. Tenants cannot track applications, and owners keep agreements, rent and repair requests in scattered notes.

## Objectives
1. Let tenants find, compare and apply for verified rental homes.
2. Give owners one place to manage listings, applicants and tenancies.
3. Give an administrator tools to verify listings and handle abuse.
4. Enforce who-can-see-what in the database, not only in the interface.

## Features
- **Public:** home page, search, filters, sorting, pagination, details with gallery, comparison of up to 3 homes.
- **Tenant:** applications, saved homes, visit requests, agreements (PDF), maintenance with photo, payment records, profile.
- **Owner:** listings with images, availability, applications, visit scheduling, agreements, tenants, maintenance, rent records, dashboard.
- **Admin:** statistics and charts, user activation, listing verification/removal, reports, activity feed.
- In-app notifications, password reset, role-based routes.

## Technology
React 18, Vite 5, JavaScript, Tailwind CSS 3, React Router 6, Lucide, React Hook Form, Recharts, jsPDF, React Hot Toast, Supabase (PostgreSQL, Auth, Storage), Vercel.

## Two run modes
| | Demo mode | Supabase mode |
|---|---|---|
| When | `.env` empty | `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set |
| Data | Browser localStorage, per device | Shared PostgreSQL database |
| Security | None (simulated rules) | Supabase Auth + Row Level Security |
| Email / password reset | Not sent | Sent by Supabase |

**Use Supabase mode for your project demonstration.** Demo mode is only for trying the interface.

## Install and run
Requires Node.js 18 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 23 automated tests
npm run build      # production build in dist/
```

## Connect Supabase
1. Create a project at supabase.com.
2. In **SQL Editor**, run `database/schema.sql`, then `database/rls-policies.sql` (also creates the two storage buckets and their policies).
3. **Project Settings → API:** copy the Project URL and the **anon** key. Never use the service-role key here.
4. `cp .env.example .env`, paste both values, and restart `npm run dev`.
5. **Authentication → URL Configuration:** set the Site URL and add `http://localhost:5173/**` and your Vercel URL `/**` to the redirect list.

### Demo data and test accounts
In **Authentication → Users → Add user** (tick *Auto Confirm User*), create these six, then run `database/seed-demo.sql`:

| Role | Email |
|---|---|
| Admin | admin@rentsphere.demo |
| Owner | owner@rentsphere.demo, owner2@rentsphere.demo |
| Tenant | tenant@rentsphere.demo, tenant2@rentsphere.demo, tenant3@rentsphere.demo |

In demo mode they exist already with password `Demo@1234`. In Supabase, choose your own passwords and do not publish the admin one.

To make any other account an administrator, run in the SQL Editor:
```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

## Deploy to Vercel
Push to GitHub, import the repository in Vercel (framework: Vite), add the two `VITE_` environment variables, and deploy. `vercel.json` handles page refreshes on nested routes.

## Install as an app (PWA)
Works on the deployed (HTTPS) site, not inside the claude.ai preview.
- **Android / desktop Chrome or Edge:** tap **Install app** in the top bar, or use the browser menu.
- **iPhone (Safari):** Share → **Add to Home Screen**.

The app screens open offline. In Supabase mode, data needs an internet connection.

## Structure
```
src/components  reusable UI        src/pages       public and auth pages
src/dashboards  one per role       src/features    applications, visits, agreements, ...
src/services    data operations    src/lib         Supabase and demo adapters
database/       SQL                tests/, scripts/, docs/
```

## Known limitations
- The Supabase connection code has not been run against a hosted project. The SQL was tested on PGlite (embedded PostgreSQL) with stand-ins for Supabase's `auth` and `storage` schemas. Follow `docs/TEST_REPORT.md` section 3 after connecting.
- Demo listings use drawn illustrations, not photographs.
- Search and filtering run in the browser; for thousands of listings, move them into database queries.
- Administrators deactivate accounts; permanently deleting an auth user is done in the Supabase dashboard.
- Payment records are a ledger. No money is processed.
- The agreement PDF is a template, not a digital signature or a legally binding signed contract. Amounts print as "BDT".
