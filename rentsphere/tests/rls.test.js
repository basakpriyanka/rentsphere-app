// Runs the real SQL files on an embedded PostgreSQL (PGlite) with stand-ins for Supabase's auth and storage schemas.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';

const ID = { t1: '00000000-0000-0000-0000-0000000000a1', t2: '00000000-0000-0000-0000-0000000000a2',
  o1: '00000000-0000-0000-0000-0000000000b1', o2: '00000000-0000-0000-0000-0000000000b2', ad: '00000000-0000-0000-0000-0000000000c1' };
let db, prop;

async function as(who, sql) {
  await db.exec(`reset role; select set_config('app.uid','${who ? ID[who] : ''}',false); set role ${who ? 'authenticated' : 'anon'};`);
  try { return (await db.query(sql)).rows; } finally { await db.exec(`reset role; select set_config('app.uid','',false);`); }
}

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create schema storage;
    create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true),'')::uuid $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
    create table storage.objects (bucket_id text, name text);
    create function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n,'/') $$;
    grant usage on schema auth, public to anon, authenticated;`);
  await db.exec(readFileSync('database/schema.sql', 'utf8'));
  await db.exec(readFileSync('database/rls-policies.sql', 'utf8'));
  await db.exec(`grant select, insert, update, delete on all tables in schema public to anon, authenticated;`);
  for (const [k, id] of Object.entries(ID)) {
    const role = k[0] === 'o' ? 'owner' : k === 'ad' ? 'admin' : 'tenant';
    await db.exec(`insert into auth.users values ('${id}','${k}@x.bd','{"full_name":"User ${k}","phone":"01700000000","role":"${role}"}')`);
  }
}, 60000);

const newProp = (owner) => `insert into properties (owner_id,title,property_type,description,monthly_rent,address,city,area,bedrooms,bathrooms,size_sqft,furnishing,verification)
  values ('${ID[owner]}','Flat in Dhanmondi','Apartment','A bright two bedroom flat near the lake.',25000,'Road 8/A','Dhaka','Dhanmondi',2,2,1100,'Unfurnished','verified') returning *`;
const apply = (t) => `insert into rental_applications (property_id,tenant_id,full_name,phone,occupation,occupants,move_in_date)
  values ('${prop}','${ID[t]}','User ${t}','01700000000','Engineer',2,current_date+10) returning id,status`;

describe('database authorization', () => {
  it('public sign-up cannot create an administrator', async () => {
    const r = await db.query(`select role from profiles where id='${ID.ad}'`);
    expect(r.rows[0].role).toBe('tenant');
    await db.exec(`update profiles set role='admin' where id='${ID.ad}'`);
  });
  it('users cannot promote themselves', async () => {
    await expect(as('t1', `update profiles set role='admin' where id='${ID.t1}'`)).rejects.toThrow(/role/);
  });
  it('new listings start unverified even if the client says verified', async () => {
    const [p] = await as('o1', newProp('o1')); prop = p.id;
    expect(p.verification).toBe('pending');
    expect(await as(null, 'select * from properties')).toHaveLength(0);
    await expect(as('o1', `update properties set verification='verified' where id='${prop}'`)).rejects.toThrow(/administrator/);
    await as('ad', `update properties set verification='verified' where id='${prop}'`);
    expect(await as(null, 'select * from properties')).toHaveLength(1);
  });
  it('tenants cannot create listings; owners cannot edit others', async () => {
    await expect(as('t1', newProp('t1'))).rejects.toThrow(/row-level security/);
    expect(await as('o2', `update properties set monthly_rent=1 where id='${prop}' returning id`)).toHaveLength(0);
    await expect(as('o2', `select remove_property('${prop}')`)).rejects.toThrow(/Not allowed/);
  });
  it('blocks duplicate applications and notifies the owner', async () => {
    await as('t1', apply('t1'));
    await expect(as('t1', apply('t1'))).rejects.toThrow(/one_active_application|duplicate/);
    expect(await as('o1', 'select * from notifications')).toHaveLength(1);
    expect(await as('t2', 'select * from notifications')).toHaveLength(0);
  });
  it('keeps applications private and tenants cannot self-approve', async () => {
    expect(await as('t2', 'select * from rental_applications')).toHaveLength(0);
    expect(await as('o2', 'select * from rental_applications')).toHaveLength(0);
    expect(await as('t1', `update rental_applications set status='approved' returning id`)).toHaveLength(0);
    expect(await as('t2', 'select * from profiles')).toHaveLength(1);
  });
  it('approval, agreement, payment and maintenance flow', async () => {
    const [a] = await as('o1', `update rental_applications set status='approved' returning id`);
    const [g] = await as('o1', `insert into rental_agreements (application_id,property_id,tenant_id,owner_id,tenant_name,owner_name,property_address,monthly_rent,security_deposit,start_date,end_date,terms)
      values ('${a.id}','${prop}','${ID.t2}','${ID.o1}','x','x','x',25000,50000,current_date,current_date+365,'Terms') returning *`);
    expect(g.tenant_id).toBe(ID.t1);
    expect((await as(null, 'select availability from properties'))[0].availability).toBe('rented');
    await as('o1', `insert into payment_records (agreement_id,tenant_id,owner_id,period_month,amount,paid_on,method)
      values ('${g.id}','${ID.t1}','${ID.o1}',date_trunc('month',current_date),25000,current_date,'bKash')`);
    expect(await as('t2', 'select * from payment_records')).toHaveLength(0);
    const m = (t) => `insert into maintenance_requests (property_id,tenant_id,category,description) values ('${prop}','${ID[t]}','Plumbing','Kitchen tap is leaking') returning id`;
    await expect(as('t2', m('t2'))).rejects.toThrow(/currently rent/);
    await as('t1', m('t1'));
    expect(await as('o1', `update maintenance_requests set status='resolved' returning id`)).toHaveLength(1);
    await expect(as('o1', `select remove_property('${prop}')`)).rejects.toThrow(/agreement/);
  });
  it('rejects an invalid status change', async () => {
    await expect(as('o1', `update rental_applications set status='rejected'`)).rejects.toThrow(/Invalid status/);
  });
  it('deactivated accounts lose write access', async () => {
    await as('ad', `update profiles set is_active=false where id='${ID.o2}'`);
    await expect(as('o2', newProp('o2'))).rejects.toThrow(/row-level security/);
  });
  it('visit: owner reschedules, tenant accepts', async () => {
    const [p] = await as('o1', newProp('o1'));
    await as('ad', `update properties set verification='verified' where id='${p.id}'`);
    await as('t2', `insert into visit_requests (property_id,tenant_id,preferred_date,preferred_time) values ('${p.id}','${ID.t2}',current_date+2,'10:00')`);
    await as('o1', `update visit_requests set status='rescheduled', proposed_date=current_date+4, proposed_time='15:00'`);
    const [v] = await as('t2', `update visit_requests set status='accepted' returning preferred_time`);
    expect(v.preferred_time).toBe('15:00:00');
  });
});

describe('demo seed script', () => {
  it('loads into a fresh database', async () => {
    const fresh = new PGlite();
    await fresh.exec(`create role anon; create role authenticated; create schema auth; create schema storage;
      create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
      create function auth.uid() returns uuid language sql as $$ select null::uuid $$;
      create table storage.buckets (id text primary key, name text, public boolean, file_size_limit int, allowed_mime_types text[]);
      create table storage.objects (bucket_id text, name text);
      create function storage.foldername(n text) returns text[] language sql as $$ select string_to_array(n,'/') $$;`);
    await fresh.exec(readFileSync('database/schema.sql', 'utf8'));
    await fresh.exec(readFileSync('database/rls-policies.sql', 'utf8'));
    let i = 0;
    for (const email of ['admin', 'owner', 'owner2', 'tenant', 'tenant2', 'tenant3']) {
      await fresh.exec(`insert into auth.users values ('00000000-0000-0000-0000-00000000000${++i}','${email}@rentsphere.demo','{}')`);
    }
    await fresh.exec(readFileSync('database/seed-demo.sql', 'utf8'));
    const r = await fresh.query('select count(*)::int as n from properties');
    expect(r.rows[0].n).toBe(14);
  }, 60000);
});
