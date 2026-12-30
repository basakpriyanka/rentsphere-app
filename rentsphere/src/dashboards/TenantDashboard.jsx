import { Link, Route, Routes } from 'react-router-dom';
import { CalendarDays, CheckCircle2, ClipboardList, Clock, FileText, Heart, LayoutDashboard, Search, UserRound, Wallet, Wrench } from 'lucide-react';
import DashboardLayout from './DashboardLayout.jsx';
import DashboardCard from '../components/DashboardCard.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { Load } from '../components/LoadingSpinner.jsx';
import { Empty, PageTitle } from '../components/ui.jsx';
import Applications from '../features/applications/Applications.jsx';
import Visits from '../features/visits/Visits.jsx';
import Agreements from '../features/agreements/Agreements.jsx';
import Maintenance from '../features/maintenance/Maintenance.jsx';
import Payments from '../features/payments/Payments.jsx';
import Profile from '../features/profile/Profile.jsx';
import Properties from '../pages/Properties.jsx';
import { api } from '../lib/api.js';
import { fetchProperties } from '../services/propertyService.js';
import { useData } from '../hooks/useData.js';
import { useFavourites } from '../hooks/useFavourites.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fmtDate } from '../utils/format.js';

const ITEMS = [['/tenant', 'Overview', LayoutDashboard], ['/tenant/browse', 'Browse Properties', Search], ['/tenant/applications', 'My Applications', ClipboardList], ['/tenant/saved', 'Saved Properties', Heart],
  ['/tenant/visits', 'Visit Requests', CalendarDays], ['/tenant/agreements', 'Rental Agreements', FileText], ['/tenant/maintenance', 'Maintenance Requests', Wrench], ['/tenant/payments', 'Payment Records', Wallet], ['/tenant/profile', 'Profile', UserRound]];

function Overview() {
  const { user } = useAuth();
  const state = useData(async () => {
    const [apps, favs, props] = await Promise.all([api.list('rental_applications', { order: ['created_at', false] }), api.list('favourites'), fetchProperties()]);
    return { apps, favs, props };
  });
  return (
    <>
      <PageTitle title={`Welcome back, ${user.full_name.split(' ')[0]}`} sub="Here is where your rental journey stands" />
      <Load state={state}>{({ apps, favs, props }) => (
        <>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <DashboardCard icon={ClipboardList} label="Total applications" value={apps.length} to="/tenant/applications" />
            <DashboardCard icon={Clock} tone="amber" label="Pending" value={apps.filter((a) => a.status === 'pending').length} />
            <DashboardCard icon={CheckCircle2} tone="green" label="Approved" value={apps.filter((a) => a.status === 'approved').length} />
            <DashboardCard icon={Heart} tone="blue" label="Saved properties" value={favs.length} to="/tenant/saved" />
          </div>
          <div className="card mt-5 p-4"><h2 className="font-bold">Recent applications</h2>
            {!apps.length && <p className="mt-2 text-sm text-slate-500">None yet. <Link className="font-semibold text-emerald-600" to="/tenant/browse">Find a home</Link></p>}
            <ul className="mt-2 divide-y divide-slate-100">{apps.slice(0, 4).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 py-3"><span className="min-w-0"><b className="block truncate text-sm text-navy-800">{props.find((p) => p.id === a.property_id)?.title}</b><span className="text-xs text-slate-400">{fmtDate(a.created_at)}</span></span><StatusBadge status={a.status} /></li>
            ))}</ul>
          </div>
        </>
      )}</Load>
    </>
  );
}

function Saved() {
  const { favs, isFav, toggle } = useFavourites();
  const state = useData(() => fetchProperties());
  return (
    <>
      <PageTitle title="Saved properties" />
      <Load state={state}>{(all) => {
        const list = all.filter((p) => isFav(p.id));
        return !favs.length ? <Empty title="No saved properties" text="Tap the heart on any listing." /> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <PropertyCard key={p.id} p={p} saved onToggleFav={toggle} />)}</div>;
      }}</Load>
    </>
  );
}

export default function TenantDashboard() {
  return (
    <DashboardLayout items={ITEMS}>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="browse" element={<Properties embedded />} />
        <Route path="applications" element={<Applications />} />
        <Route path="saved" element={<Saved />} />
        <Route path="visits" element={<Visits />} />
        <Route path="agreements" element={<Agreements />} />
        <Route path="maintenance" element={<Maintenance />} />
        <Route path="payments" element={<Payments />} />
        <Route path="profile" element={<Profile />} />
      </Routes>
    </DashboardLayout>
  );
}
