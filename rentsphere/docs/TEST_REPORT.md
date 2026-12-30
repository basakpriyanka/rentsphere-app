# Test cases and test report

## 1. Environment
Node 22, Vitest, PGlite (embedded PostgreSQL) for SQL, Playwright + Chromium for the browser.
`npm test` (23 tests), `python3 scripts/e2e.py`, `python3 scripts/e2e_routes.py`.

## 2. Results (29 December 2026)
| # | Scenario | Expected | Method | Result |
|---|---|---|---|---|
| 1 | Tenant registration | Tenant account created | Unit + browser (demo) | Pass |
| 2 | Owner registration | Owner account created | Unit + browser (demo) | Pass |
| 3 | Login and logout | Session starts and ends | Unit + browser (demo) | Pass |
| 4 | Invalid login | Error shown | Unit (demo) | Pass |
| 5 | Property creation | Saved as pending | Unit, SQL, browser | Pass |
| 6 | Property editing | Value updated | Unit (demo) | Pass |
| 7 | Property deletion | Removed, or blocked while rented | Unit, SQL | Pass |
| 8 | Searching | Matching listing only | Unit, browser | Pass |
| 9 | Filtering and sorting | Correct subset and order | Unit | Pass |
| 10 | Application submission | Pending, duplicate blocked | Unit, SQL, browser | Pass |
| 11 | Approval | Status approved | Unit, SQL, browser | Pass |
| 12 | Rejection | Status rejected | Unit | Pass |
| 13 | Visit request | Created; reschedule accepted | Unit, SQL | Pass |
| 14 | Agreement generation | Saved, home rented, PDF made | Unit, SQL, browser | Pass |
| 15 | Maintenance request | Only for rented home | Unit, SQL | Pass |
| 16 | Unauthorized dashboard | Redirect or "Access denied" | Browser | Pass |
| 17 | Other users' records | Invisible and unchangeable | SQL (RLS), unit | Pass |
| — | Mobile width 390 px (home, list, details, owner) | No sideways scroll | Browser | Pass |

"Unit (demo)" exercises the in-browser adapter. "SQL" runs the real schema and policy files.

## 3. Still to verify on a hosted Supabase project (not yet run)
- [ ] Register tenant and owner; confirmation email arrives
- [ ] Log in, log out, wrong password, password reset link
- [ ] Owner uploads images; they display publicly
- [ ] Another owner cannot upload into or delete from that folder
- [ ] Maintenance photo opens for the tenant and that owner only
- [ ] Repeat scenarios 5–17 once through the interface
- [ ] Deployed Vercel URL loads and refreshes on a nested route

## 4. Defect found and fixed during testing
The page-scroll effect returned the value of `window.scrollTo`, which newer Chromium makes a Promise; React then failed on navigation. Fixed by giving the effect a block body.
