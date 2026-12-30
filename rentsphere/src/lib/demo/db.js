// In-browser stand-in for Supabase so the app can be tried without a backend.
// It mirrors database/rls-policies.sql, but it runs on the viewer's device and is NOT a security boundary.
import { seed } from './seed.js';

const KEY = 'rentsphere-demo-v1';
const clone = (x) => JSON.parse(JSON.stringify(x));
const uid = () => (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2));
const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const fail = (m) => { throw new Error(m); };

export function createDemoApi(storage = globalThis.localStorage) {
  let data, me = null;
  const listeners = new Set();
  try { const s = JSON.parse(storage.getItem(KEY)); data = s.data; me = s.me; } catch { /* first visit or storage blocked */ }
  data ||= seed();
  const save = () => { try { storage.setItem(KEY, JSON.stringify({ data, me })); } catch { /* memory only */ } };
  const emit = () => listeners.forEach((f) => f());

  const user = () => data.profiles.find((u) => u.id === me) || null;
  const role = () => (user()?.is_active ? user().role : null);
  const isAdmin = () => role() === 'admin';
  const prop = (id) => data.properties.find((p) => p.id === id);
  const owns = (pid) => role() === 'owner' && prop(pid)?.owner_id === me;
  const listed = (p) => p && p.verification === 'verified' && !p.is_archived;
  const related = (pid) => ['rental_applications', 'visit_requests', 'rental_agreements', 'favourites'].some((t) => data[t].some((r) => r.property_id === pid && r.tenant_id === me));
  const note = (user_id, title, body, link) => data.notifications.push({ id: uid(), user_id, title, body, link, is_read: false, created_at: new Date().toISOString() });
  const publicProfile = ({ password, ...u }) => u;
  const must = (cond, m = 'You do not have permission to do that') => cond || fail(m);

  const canRead = {
    profiles: (r) => r.id === me || isAdmin(),
    properties: (r) => listed(r) || r.owner_id === me || isAdmin() || related(r.id),
    property_images: (r) => listed(prop(r.property_id)) || owns(r.property_id) || isAdmin() || related(r.property_id),
    favourites: (r) => r.tenant_id === me,
    rental_applications: (r) => r.tenant_id === me || owns(r.property_id) || isAdmin(),
    visit_requests: (r) => r.tenant_id === me || owns(r.property_id) || isAdmin(),
    rental_agreements: (r) => r.tenant_id === me || r.owner_id === me || isAdmin(),
    maintenance_requests: (r) => r.tenant_id === me || owns(r.property_id) || isAdmin(),
    payment_records: (r) => r.tenant_id === me || r.owner_id === me || isAdmin(),
    notifications: (r) => r.user_id === me,
    reports: (r) => r.reporter_id === me || isAdmin(),
  };
  const onlyKeys = (row, patch, keys) => Object.keys(patch).every((k) => keys.includes(k) || patch[k] === row[k]);
  const asTenant = (row) => must(role() === 'tenant' && row.tenant_id === me);

  // Each entry validates and completes a new row; `after` runs side effects.
  const onInsert = {
    properties: (r) => { must(role() === 'owner' && r.owner_id === me); must(r.monthly_rent > 0, 'Rent must be greater than zero'); Object.assign(r, { verification: 'pending', is_archived: false, availability: r.availability || 'available' }); },
    property_images: (r) => must(owns(r.property_id)),
    favourites: (r) => { asTenant(r); must(listed(prop(r.property_id))); must(!data.favourites.some((f) => f.tenant_id === me && f.property_id === r.property_id), 'Already saved'); },
    rental_applications: (r) => {
      asTenant(r); const p = prop(r.property_id);
      must(listed(p) && p.availability === 'available', 'This property is not accepting applications');
      must(r.move_in_date >= today(), 'Move-in date cannot be in the past');
      must(!data.rental_applications.some((a) => a.tenant_id === me && a.property_id === p.id && a.status !== 'rejected'), 'You already have an active application for this property');
      r.status = 'pending'; note(p.owner_id, 'New rental application', `${r.full_name} applied for ${p.title}`, '/owner/applications');
    },
    visit_requests: (r) => {
      asTenant(r); const p = prop(r.property_id);
      must(listed(p) && p.availability === 'available', 'Visits are not available for this property');
      must(r.preferred_date >= today(), 'Visit date cannot be in the past');
      r.status = 'pending'; note(p.owner_id, 'New visit request', p.title, '/owner/visits');
    },
    rental_agreements: (r) => {
      const a = data.rental_applications.find((x) => x.id === r.application_id);
      must(a?.status === 'approved', 'The application is not approved');
      must(owns(a.property_id));
      must(!data.rental_agreements.some((g) => g.application_id === a.id), 'An agreement already exists for this application');
      must(!data.rental_agreements.some((g) => g.property_id === a.property_id && g.status === 'active'), 'This property already has an active agreement');
      must(r.end_date > r.start_date, 'End date must be after the start date');
      const p = prop(a.property_id);
      Object.assign(r, { property_id: p.id, tenant_id: a.tenant_id, owner_id: me, tenant_name: a.full_name, owner_name: user().full_name, property_address: `${p.address}, ${p.area}, ${p.city}`, status: 'active' });
      p.availability = 'rented'; note(a.tenant_id, 'Rental agreement ready', r.property_address, '/tenant/agreements');
    },
    maintenance_requests: (r) => {
      asTenant(r);
      must(data.rental_agreements.some((g) => g.property_id === r.property_id && g.tenant_id === me && g.status === 'active'), 'You can only report issues for a property you currently rent');
      must(r.description?.length >= 10, 'Please describe the issue in more detail');
      r.status = 'submitted'; const p = prop(r.property_id); note(p.owner_id, 'New maintenance request', `${r.category} - ${p.title}`, '/owner/maintenance');
    },
    payment_records: (r) => {
      const g = data.rental_agreements.find((x) => x.id === r.agreement_id);
      must(role() === 'owner' && g?.owner_id === me);
      must(!data.payment_records.some((x) => x.agreement_id === g.id && x.period_month === r.period_month), 'A payment is already recorded for that month');
      Object.assign(r, { tenant_id: g.tenant_id, owner_id: me }); note(g.tenant_id, 'Payment recorded', g.property_address, '/tenant/payments');
    },
    reports: (r) => { must(role() && r.reporter_id === me, 'Log in to report a listing'); r.status = 'open'; },
  };

  const onUpdate = {
    profiles: (row, patch) => {
      must(row.id === me || isAdmin());
      if (!isAdmin()) must(onlyKeys(row, patch, ['full_name', 'phone']), 'You cannot change your role, status or email');
      else if (row.id === me) must(onlyKeys(row, patch, ['full_name', 'phone']), 'Administrators cannot demote or deactivate themselves');
    },
    properties: (row, patch) => {
      if (isAdmin()) return;
      must(owns(row.id));
      must(onlyKeys(row, patch, Object.keys(row).filter((k) => !['owner_id', 'verification', 'is_archived'].includes(k))), 'Only an administrator can verify listings');
      if (patch.availability && patch.availability !== 'rented') must(!data.rental_agreements.some((g) => g.property_id === row.id && g.status === 'active'), 'End the active agreement before changing availability');
      if (['title', 'description', 'address'].some((k) => k in patch && patch[k] !== row[k])) patch.verification = 'pending';
    },
    rental_applications: (row, patch) => {
      must(owns(row.property_id)); must(onlyKeys(row, patch, ['status']));
      const next = { pending: ['under_review', 'approved', 'rejected'], under_review: ['approved', 'rejected'] }[row.status] || [];
      must(next.includes(patch.status), 'Invalid status change');
      note(row.tenant_id, `Application ${patch.status.replace('_', ' ')}`, prop(row.property_id).title, '/tenant/applications');
    },
    visit_requests: (row, patch) => {
      const title = prop(row.property_id).title;
      if (role() === 'tenant' && row.tenant_id === me) {
        if (row.status === 'rescheduled' && patch.status === 'accepted') Object.assign(patch, { preferred_date: row.proposed_date, preferred_time: row.proposed_time });
        else must(patch.status === 'cancelled' && ['pending', 'accepted', 'rescheduled'].includes(row.status), 'Invalid visit update');
        note(prop(row.property_id).owner_id, `Visit ${patch.status}`, title, '/owner/visits');
      } else {
        must(owns(row.property_id)); must(['pending', 'rescheduled'].includes(row.status) && ['accepted', 'rejected', 'rescheduled'].includes(patch.status), 'Invalid visit update');
        if (patch.status === 'rescheduled') must(patch.proposed_date >= today() && patch.proposed_time, 'Choose a future date and a time');
        note(row.tenant_id, `Visit ${patch.status}`, title, '/tenant/visits');
      }
    },
    rental_agreements: (row, patch) => {
      must(role() === 'owner' && row.owner_id === me); must(row.status === 'active' && patch.status === 'ended' && onlyKeys(row, patch, ['status']), 'An agreement can only be ended');
      prop(row.property_id).availability = 'available'; note(row.tenant_id, 'Agreement ended', row.property_address, '/tenant/agreements');
    },
    maintenance_requests: (row, patch) => {
      must(owns(row.property_id)); must(onlyKeys(row, patch, ['status']), 'Only the status can be changed');
      note(row.tenant_id, `Maintenance ${patch.status.replace('_', ' ')}`, `${row.category} - ${prop(row.property_id).title}`, '/tenant/maintenance');
    },
    notifications: (row, patch) => must(row.user_id === me && onlyKeys(row, patch, ['is_read'])),
    reports: () => must(isAdmin()),
  };

  const canDelete = {
    property_images: (r) => owns(r.property_id) || isAdmin(),
    favourites: (r) => r.tenant_id === me,
    rental_applications: (r) => r.tenant_id === me && r.status === 'pending',
    notifications: (r) => r.user_id === me,
  };

  const commit = (fn) => { const before = clone(data); try { const out = fn(); save(); return out; } catch (e) { data = before; throw e; } };

  return {
    isDemo: true,
    async getUser() { const u = user(); return u && u.is_active ? publicProfile(u) : null; },
    onAuthChange(f) { listeners.add(f); return () => listeners.delete(f); },
    async signIn(email, password) {
      const u = data.profiles.find((x) => x.email === email.trim().toLowerCase() && x.password === password);
      must(u, 'Invalid email or password'); must(u.is_active, 'This account has been deactivated');
      me = u.id; save(); emit();
    },
    async signUp({ full_name, email, password, phone, role: wanted }) {
      const mail = email.trim().toLowerCase();
      must(!data.profiles.some((x) => x.email === mail), 'An account with this email already exists');
      must(password.length >= 8, 'Password must be at least 8 characters');
      const u = { id: uid(), full_name, email: mail, phone, password, role: wanted === 'owner' ? 'owner' : 'tenant', is_active: true, created_at: new Date().toISOString() };
      data.profiles.push(u); me = u.id; save(); emit();
      return { needsConfirmation: false };
    },
    async signOut() { me = null; save(); emit(); },
    async resetPassword() { /* No email service in demo mode. */ },
    async updatePassword(password) { must(user(), 'Log in first'); user().password = password; save(); },

    async list(table, { eq = {}, order } = {}) {
      let rows = data[table].filter((r) => canRead[table](r) && Object.entries(eq).every(([k, v]) => r[k] === v));
      if (table === 'profiles') rows = rows.map(publicProfile);
      if (order) rows = [...rows].sort((a, b) => String(a[order[0]]).localeCompare(String(b[order[0]])) * (order[1] ? 1 : -1));
      return clone(rows);
    },
    async insert(table, row) {
      return commit(() => {
        const r = { id: uid(), created_at: new Date().toISOString(), ...clone(row) };
        must(onInsert[table]); onInsert[table](r); data[table].push(r); return clone(r);
      });
    },
    async update(table, id, patch) {
      return commit(() => {
        const row = data[table].find((r) => r.id === id); must(row && onUpdate[table]);
        const p = clone(patch); onUpdate[table](row, p); Object.assign(row, p); return clone(row);
      });
    },
    async remove(table, id) {
      return commit(() => {
        const row = data[table].find((r) => r.id === id); must(row && canDelete[table]?.(row));
        data[table] = data[table].filter((r) => r !== row);
      });
    },
    async rpc(name, args) {
      if (name === 'get_owner_contact') { const o = data.profiles.find((u) => u.id === args.p_owner); return o ? [{ full_name: o.full_name, phone: me ? o.phone : null }] : []; }
      must(name === 'remove_property');
      return commit(() => {
        const id = args.p_id, p = prop(id);
        must(p && (owns(id) || isAdmin()));
        const history = data.rental_agreements.filter((g) => g.property_id === id);
        must(!history.some((g) => g.status === 'active'), 'End the active agreement first');
        if (isAdmin() || history.length) { Object.assign(p, { is_archived: true, availability: 'unavailable' }, isAdmin() && { verification: 'rejected' }); return 'archived'; }
        for (const t of ['properties']) data[t] = data[t].filter((r) => r.id !== id);
        for (const t of ['property_images', 'favourites', 'rental_applications', 'visit_requests', 'maintenance_requests', 'reports']) data[t] = data[t].filter((r) => r.property_id !== id);
        return 'deleted';
      });
    },
    async upload(_bucket, file) {
      const url = await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(file); });
      return { url, path: url };
    },
    async fileUrl(_bucket, path) { return path; },
    reset() { data = seed(); me = null; save(); emit(); },
  };
}
