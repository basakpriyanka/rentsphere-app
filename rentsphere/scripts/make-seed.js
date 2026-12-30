// Writes database/seed-demo.sql from the same demo data the preview uses. Run: node scripts/make-seed.js
import { writeFileSync } from 'node:fs';
import { seed } from '../src/lib/demo/seed.js';

const d = seed();
const ids = {};
let n = 0;
const uuid = (k) => (ids[k] ||= `10000000-0000-4000-8000-${String(++n).padStart(12, '0')}`);
const email = Object.fromEntries(d.profiles.map((p) => [p.id, p.email]));
const lit = (v) => v == null ? 'null' : Array.isArray(v) ? `array[${v.map(lit).join(',')}]::text[]` : typeof v === 'string' ? `'${v.replace(/'/g, "''")}'` : String(v);
const value = (k, v) => ['owner_id', 'tenant_id', 'reporter_id'].includes(k) ? `(select id from profiles where email=${lit(email[v])})`
  : ['id', 'property_id', 'application_id', 'agreement_id'].includes(k) ? lit(uuid(v)) : lit(v);
const insert = (table, rows) => rows.map((r) => `insert into ${table} (${Object.keys(r).join(', ')}) values (${Object.entries(r).map(([k, v]) => value(k, v)).join(', ')});`).join('\n');

const check = `do $$ begin if (select count(*) from profiles where email in (${d.profiles.map((p) => lit(p.email)).join(',')})) <> ${d.profiles.length} then
  raise exception 'Create all ${d.profiles.length} demo users in Authentication first (see README)'; end if; end $$;`;

writeFileSync('database/seed-demo.sql', [
  '-- DEMO DATA ONLY (fictitious). Run once in the Supabase SQL editor after schema.sql and rls-policies.sql.',
  'begin;', check,
  ...d.profiles.map((p) => `update profiles set full_name=${lit(p.full_name)}, phone=${lit(p.phone)}, role=${lit(p.role)} where email=${lit(p.email)};`),
  insert('properties', d.properties),
  // Applications are inserted as approved/pending history; the agreement trigger marks the home as rented.
  insert('rental_applications', d.rental_applications),
  insert('rental_agreements', d.rental_agreements.map(({ property_id, tenant_id, owner_id, tenant_name, owner_name, property_address, status, ...g }) => ({ ...g, property_id, tenant_id, owner_id, tenant_name, owner_name, property_address }))),
  insert('payment_records', d.payment_records),
  insert('favourites', d.favourites.map(({ id, ...f }) => f)),
  insert('visit_requests', d.visit_requests.map((v) => ({ ...v, id: v.id }))),
  insert('maintenance_requests', d.maintenance_requests),
  insert('reports', d.reports),
  'commit;', '',
].join('\n'));
console.log('database/seed-demo.sql written');
