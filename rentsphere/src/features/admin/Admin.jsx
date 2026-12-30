import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Building2, ClipboardList, FileClock, KeyRound, UserRound, Users } from 'lucide-react';
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Load } from '../../components/LoadingSpinner.jsx';
import DashboardCard from '../../components/DashboardCard.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { Confirm } from '../../components/Modal.jsx';
import { Empty, PageTitle, Table } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { fetchProperties, removeProperty } from '../../services/propertyService.js';
import { useData, act } from '../../hooks/useData.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { fmtDate, label } from '../../utils/format.js';

const COLORS = ['#0f2a4a', '#059669', '#d97706', '#e11d48', '#0284c7'];
const count = (list, key) => Object.entries(list.reduce((m, x) => ({ ...m, [x[key]]: (m[x[key]] || 0) + 1 }), {})).map(([name, value]) => ({ name: label(name), value }));

export function Overview() {
  const state = useData(async () => {
    const [users, props, apps, visits, agreements, reports] = await Promise.all(['profiles', 'properties', 'rental_applications', 'visit_requests', 'rental_agreements', 'reports'].map((t) => api.list(t)));
    return { users, props, apps, visits, agreements, reports };
  });
  return (
    <>
      <PageTitle title="Admin overview" sub="Platform health at a glance" />
      <Load state={state}>{({ users, props, apps, visits, agreements, reports }) => {
        const live = props.filter((p) => !p.is_archived);
        const active = live.filter((p) => p.verification === 'verified' && p.availability === 'available').length;
        const events = [...users.map((x) => [x.created_at, `${x.full_name} joined as ${x.role}`]), ...apps.map((x) => [x.created_at, `${x.full_name} submitted a rental application`]),
          ...props.map((x) => [x.created_at, `Listing added: ${x.title}`]), ...visits.map((x) => [x.created_at, 'Visit requested']), ...agreements.map((x) => [x.created_at, `Agreement created for ${x.tenant_name}`]),
          ...reports.map((x) => [x.created_at, `Listing reported: ${x.reason}`])].filter(([d]) => d).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 8);
        const pie = (title, data) => (
          <div className="card p-4"><h2 className="text-sm font-bold">{title}</h2><ResponsiveContainer width="100%" height={220}><PieChart><Pie isAnimationActive={false} data={data} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>{data.map((_, i) => <Cell key={i} fill={COLORS[i % 5]} />)}</Pie><Tooltip /><Legend /></PieChart></ResponsiveContainer></div>
        );
        return (
          <>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
              <DashboardCard icon={Users} label="Total users" value={users.length} to="/admin/users" />
              <DashboardCard icon={UserRound} tone="green" label="Tenants" value={users.filter((u) => u.role === 'tenant').length} />
              <DashboardCard icon={KeyRound} tone="blue" label="Owners" value={users.filter((u) => u.role === 'owner').length} />
              <DashboardCard icon={Building2} label="Properties" value={live.length} to="/admin/listings" />
              <DashboardCard icon={FileClock} tone="amber" label="Pending verification" value={live.filter((p) => p.verification === 'pending').length} to="/admin/listings" />
              <DashboardCard icon={ClipboardList} tone="green" label="Applications" value={apps.length} />
            </div>
            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div className="card p-4"><h2 className="text-sm font-bold">Listings by city</h2><ResponsiveContainer width="100%" height={220}><BarChart data={count(live, 'city')} margin={{ left: -25, top: 10 }}><XAxis dataKey="name" fontSize={11} /><YAxis allowDecimals={false} fontSize={11} /><Tooltip /><Bar dataKey="value" name="Listings" fill="#059669" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
              {pie('Applications by status', count(apps, 'status'))}
              {pie('Active and inactive listings', [{ name: 'Active', value: active }, { name: 'Inactive', value: props.length - active }])}
              <div className="card p-4"><h2 className="flex items-center gap-2 text-sm font-bold"><Activity size={16} />Recent activity</h2>
                <ul className="mt-3 space-y-2.5">{events.map(([d, t], i) => <li key={i} className="flex justify-between gap-3 text-sm"><span>{t}</span><span className="shrink-0 text-xs text-slate-400">{fmtDate(d)}</span></li>)}</ul></div>
            </div>
          </>
        );
      }}</Load>
    </>
  );
}

export function UsersPage() {
  const { user } = useAuth();
  const [target, setTarget] = useState(null);
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const state = useData(() => api.list('profiles', { order: ['created_at', false] }));
  const setActive = async (u, is_active) => { await act(() => api.update('profiles', u.id, { is_active }), is_active ? 'Account reactivated' : 'Account deactivated'); state.reload(); };
  return (
    <>
      <PageTitle title="User accounts" sub="Manage tenant and owner accounts" />
      <div className="mb-4 flex flex-col gap-2 sm:flex-row"><input className="input" placeholder="Search name or email" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input sm:w-44" aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)}><option value="">All roles</option><option value="tenant">Tenants</option><option value="owner">Owners</option><option value="admin">Admins</option></select></div>
      <Load state={state}>{(list) => (
        <Table head={['Name', 'Email', 'Phone', 'Role', 'Status', 'Action']}>
          {list.filter((u) => (!role || u.role === role) && `${u.full_name} ${u.email}`.toLowerCase().includes(q.toLowerCase())).map((u) => (
            <tr key={u.id}><td className="font-semibold">{u.full_name}</td><td>{u.email}</td><td>{u.phone || '—'}</td><td>{label(u.role)}</td><td><StatusBadge status={u.is_active ? 'active' : 'deactivated'} /></td>
              <td>{u.id !== user.id && u.role !== 'admin' && (u.is_active
                ? <button className="btn-danger btn-sm" onClick={() => setTarget(u)}>Deactivate</button>
                : <button className="btn-ghost btn-sm" onClick={() => setActive(u, true)}>Reactivate</button>)}</td></tr>
          ))}
        </Table>
      )}</Load>
      {target && <Confirm title="Deactivate account?" text={`${target.full_name} will no longer be able to log in or make changes.`} action="Deactivate" onClose={() => setTarget(null)} onConfirm={() => setActive(target, false)} />}
    </>
  );
}

export function Listings() {
  const [doomed, setDoomed] = useState(null);
  const [filter, setFilter] = useState('');
  const state = useData(() => fetchProperties());
  const verify = async (p, verification) => { await act(() => api.update('properties', p.id, { verification }), verification === 'verified' ? 'Listing verified' : 'Listing rejected'); state.reload(); };
  return (
    <>
      <PageTitle title="Property listings" sub="Verify, reject or remove listings">
        <select className="input w-44" aria-label="Verification" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All listings</option><option value="pending">Pending</option><option value="verified">Verified</option><option value="rejected">Rejected</option></select>
      </PageTitle>
      <Load state={state}>{(all) => (
        <Table head={['Listing', 'Location', 'Verification', 'Availability', 'Actions']}>
          {all.filter((p) => !filter || p.verification === filter).sort((a, b) => (b.verification === 'pending') - (a.verification === 'pending')).map((p) => (
            <tr key={p.id}><td><Link to={`/properties/${p.id}`} className="font-semibold text-navy-800 hover:underline">{p.title}</Link></td><td>{p.area}, {p.city}</td>
              <td><StatusBadge status={p.verification} /></td><td>{p.is_archived ? <StatusBadge status="archived" /> : <StatusBadge status={p.availability} />}</td>
              <td>{!p.is_archived && <div className="flex flex-wrap gap-1.5">
                {p.verification !== 'verified' && <button className="btn-accent btn-sm" onClick={() => verify(p, 'verified')}>Verify</button>}
                {p.verification !== 'rejected' && <button className="btn-ghost btn-sm" onClick={() => verify(p, 'rejected')}>Reject</button>}
                <button className="btn-danger btn-sm" onClick={() => setDoomed(p)}>Remove</button></div>}</td></tr>
          ))}
        </Table>
      )}</Load>
      {doomed && <Confirm title="Remove this listing?" text="Use this for fraudulent or inappropriate listings. It disappears from the platform." action="Remove" onClose={() => setDoomed(null)}
        onConfirm={async () => { await act(() => removeProperty(doomed.id), 'Listing removed'); state.reload(); }} />}
    </>
  );
}

export function Reports() {
  const state = useData(async () => {
    const [reports, props] = await Promise.all([api.list('reports', { order: ['created_at', false] }), fetchProperties()]);
    return reports.map((r) => ({ ...r, property: props.find((p) => p.id === r.property_id) }));
  });
  const set = async (r, status) => { await act(() => api.update('reports', r.id, { status }), 'Report updated'); state.reload(); };
  return (
    <>
      <PageTitle title="Reported properties" />
      <Load state={state}>{(list) => !list.length ? <Empty title="No reports" /> : (
        <div className="space-y-3">{list.map((r) => (
          <article key={r.id} className="card p-4">
            <div className="flex flex-wrap justify-between gap-2"><Link to={`/properties/${r.property_id}`} className="font-bold text-navy-800 hover:underline">{r.property?.title || 'Removed listing'}</Link><StatusBadge status={r.status} /></div>
            <p className="mt-1 text-sm"><b>{r.reason}</b>{r.details && ` — ${r.details}`}</p><p className="text-xs text-slate-400">{fmtDate(r.created_at)}</p>
            {r.status === 'open' && <div className="mt-3 flex gap-2"><button className="btn-accent btn-sm" onClick={() => set(r, 'resolved')}>Mark resolved</button><button className="btn-ghost btn-sm" onClick={() => set(r, 'dismissed')}>Dismiss</button></div>}
          </article>
        ))}</div>
      )}</Load>
    </>
  );
}
