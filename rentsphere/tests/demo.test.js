import { beforeEach, describe, expect, it } from 'vitest';
import { createDemoApi } from '../src/lib/demo/db.js';
import { emptyFilters, filterProperties } from '../src/utils/filterProperties.js';
import { agreementPdf } from '../src/utils/pdf.js';
import { isoDay } from '../src/utils/format.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
let api;
const login = (who) => api.signIn(`${who}@rentsphere.demo`, 'Demo@1234');
const newUser = (role) => api.signUp({ full_name: 'New Person', email: `${role}@x.bd`, password: 'Passw0rd!', phone: '01712345678', role });
const listing = (owner_id) => ({ owner_id, title: 'Test flat in Banani', property_type: 'Apartment', description: 'A flat used by the automated test suite.', monthly_rent: 20000, security_deposit: 40000, address: 'Road 1', city: 'Dhaka', area: 'Banani', bedrooms: 2, bathrooms: 2, size_sqft: 900, furnishing: 'Unfurnished', facilities: ['Lift'], available_from: isoDay(1) });
const application = (property_id, tenant_id) => ({ property_id, tenant_id, full_name: 'T', phone: '01712345678', occupation: 'Student', occupants: 1, move_in_date: isoDay(5) });

beforeEach(() => { api = createDemoApi(mem()); });

describe('accounts', () => {
  it('1-2. registers a tenant and an owner', async () => {
    await newUser('tenant'); expect((await api.getUser()).role).toBe('tenant');
    await api.signOut(); await newUser('owner'); expect((await api.getUser()).role).toBe('owner');
  });
  it('never registers an administrator', async () => { await newUser('admin'); expect((await api.getUser()).role).toBe('tenant'); });
  it('3. logs in and out', async () => { await login('tenant'); expect(await api.getUser()).not.toHaveProperty('password'); await api.signOut(); expect(await api.getUser()).toBeNull(); });
  it('4. rejects an invalid login', async () => { await expect(api.signIn('tenant@rentsphere.demo', 'nope')).rejects.toThrow(/Invalid/); });
  it('blocks self-promotion', async () => { await login('tenant'); await expect(api.update('profiles', 't1', { role: 'admin' })).rejects.toThrow(); });
});

describe('properties', () => {
  it('5-7. creates, edits and deletes a listing', async () => {
    await login('owner');
    const p = await api.insert('properties', listing('o1'));
    expect(p.verification).toBe('pending');
    expect((await api.update('properties', p.id, { monthly_rent: 21000 })).monthly_rent).toBe(21000);
    expect(await api.rpc('remove_property', { p_id: p.id })).toBe('deleted');
    expect(await api.list('properties', { eq: { id: p.id } })).toHaveLength(0);
  });
  it('8-9. searches and filters', async () => {
    const all = await api.list('properties');
    expect(all.every((p) => p.verification === 'verified')).toBe(true);
    expect(filterProperties(all, { ...emptyFilters, q: 'dhanmondi' }).map((p) => p.id)).toEqual(['p1']);
    const r = filterProperties(all, { ...emptyFilters, city: 'Dhaka', max: '30000', beds: '2', facilities: ['Gas line'], sort: 'rent_low' });
    expect(r.map((p) => p.id)).toEqual(['p5']);
  });
});

describe('rental workflow', () => {
  it('10-11, 14. applies, blocks duplicates, approves and creates an agreement', async () => {
    await login('tenant');
    const a = await api.insert('rental_applications', application('p2', 't1'));
    await expect(api.insert('rental_applications', application('p2', 't1'))).rejects.toThrow(/active application/);
    await expect(api.update('rental_applications', a.id, { status: 'approved' })).rejects.toThrow();
    await login('owner');
    expect((await api.list('notifications')).some((n) => n.title === 'New rental application')).toBe(true);
    await api.update('rental_applications', a.id, { status: 'approved' });
    const g = await api.insert('rental_agreements', { application_id: a.id, monthly_rent: 85000, security_deposit: 170000, start_date: isoDay(5), end_date: isoDay(370), terms: '1. Test' });
    expect(g.property_address).toContain('Gulshan');
    expect((await api.list('properties', { eq: { id: 'p2' } }))[0].availability).toBe('rented');
    expect(agreementPdf(g).output().slice(0, 5)).toBe('%PDF-');
  });
  it('12. rejects an application', async () => { await login('owner'); expect((await api.update('rental_applications', 'a2', { status: 'rejected' })).status).toBe('rejected'); });
  it('13. creates a visit request', async () => {
    await login('tenant');
    expect((await api.insert('visit_requests', { property_id: 'p7', tenant_id: 't1', preferred_date: isoDay(2), preferred_time: '10:00' })).status).toBe('pending');
  });
  it('15. submits maintenance only for a rented home', async () => {
    await login('tenant');
    const m = { tenant_id: 't1', category: 'Electrical', description: 'Fan regulator is broken', priority: 'low' };
    expect((await api.insert('maintenance_requests', { ...m, property_id: 'p4' })).status).toBe('submitted');
    await expect(api.insert('maintenance_requests', { ...m, property_id: 'p7' })).rejects.toThrow(/currently rent/);
  });
  it('17. hides other users’ records', async () => {
    await login('tenant2');
    expect((await api.list('rental_applications')).map((a) => a.tenant_id)).toEqual(['t2']);
    expect(await api.list('payment_records')).toHaveLength(0);
    await login('owner2');
    await expect(api.update('properties', 'p1', { monthly_rent: 1 })).rejects.toThrow(/permission/);
    await expect(api.update('rental_applications', 'a2', { status: 'approved' })).rejects.toThrow(/permission/);
  });
});
