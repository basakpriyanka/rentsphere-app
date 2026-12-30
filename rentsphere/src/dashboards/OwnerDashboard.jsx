import { Route, Routes } from 'react-router-dom';
import { Building2, CalendarDays, CheckCircle2, ClipboardList, Clock, FileText, KeyRound, LayoutDashboard, PlusSquare, ReceiptText, UserRound, Users, Wrench } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import DashboardLayout from './DashboardLayout.jsx';
import DashboardCard from '../components/DashboardCard.jsx';
import { Load } from '../components/LoadingSpinner.jsx';
import { PageTitle } from '../components/ui.jsx';
import MyProperties from '../features/properties/MyProperties.jsx';
import PropertyForm from '../features/properties/PropertyForm.jsx';
import Applications from '../features/applications/Applications.jsx';
import Visits from '../features/visits/Visits.jsx';
import Agreements, { Tenants } from '../features/agreements/Agreements.jsx';
import Maintenance from '../features/maintenance/Maintenance.jsx';
import Payments from '../features/payments/Payments.jsx';
import Profile from '../features/profile/Profile.jsx';
import { api } from '../lib/api.js';
import { useData } from '../hooks/useData.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fmtMonth, taka } from '../utils/format.js';

const ITEMS = [['/owner', 'Overview', LayoutDashboard], ['/owner/properties', 'My Properties', Building2], ['/owner/add', 'Add Property', PlusSquare], ['/owner/applications', 'Rental Applications', ClipboardList], ['/owner/visits', 'Visit Requests', CalendarDays],
  ['/owner/tenants', 'Tenants', Users], ['/owner/agreements', 'Rental Agreements', FileText], ['/owner/maintenance', 'Maintenance Requests', Wrench], ['/owner/records', 'Rental Records', ReceiptText], ['/owner/profile', 'Profile', UserRound]];

function Overview() {
  const { user } = useAuth();
  const state = useData(async () => {
    const [props, apps, payments] = await Promise.all([api.list('properties', { eq: { owner_id: user.id } }), api.list('rental_applications'), api.list('payment_records', { order: ['period_month', true] })]);
    return { props: props.filter((p) => !p.is_archived), apps, payments };
  });
  return (
    <>
      <PageTitle title={`Welcome back, ${user.full_name.split(' ')[0]}`} sub="Your portfolio at a glance" />
      <Load state={state}>{({ props, apps, payments }) => {
        const months = Object.entries(payments.reduce((m, p) => ({ ...m, [p.period_month]: (m[p.period_month] || 0) + Number(p.amount) }), {})).slice(-6).map(([k, v]) => ({ name: fmtMonth(k).split(' ')[0], value: v }));
        return (
          <>
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <DashboardCard icon={Building2} label="Total properties" value={props.length} to="/owner/properties" />
              <DashboardCard icon={CheckCircle2} tone="green" label="Available" value={props.filter((p) => p.availability === 'available').length} />
              <DashboardCard icon={KeyRound} tone="blue" label="Rented" value={props.filter((p) => p.availability === 'rented').length} />
              <DashboardCard icon={Clock} tone="amber" label="Pending applications" value={apps.filter((a) => a.status === 'pending').length} to="/owner/applications" />
            </div>
            <div className="card mt-5 p-4"><h2 className="mb-3 font-bold">Rent recorded by month</h2>
              {!months.length ? <p className="text-sm text-slate-500">No payments recorded yet.</p> : <ResponsiveContainer width="100%" height={240}><BarChart data={months} margin={{ left: 0 }}><XAxis dataKey="name" fontSize={11} /><YAxis fontSize={11} width={55} /><Tooltip formatter={(v) => taka(v)} /><Bar dataKey="value" name="Rent" fill="#0f2a4a" radius={[6, 6, 0, 0]} maxBarSize={60} /></BarChart></ResponsiveContainer>}
            </div>
          </>
        );
      }}</Load>
    </>
  );
}

export default function OwnerDashboard() {
  return (
    <DashboardLayout items={ITEMS}>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="properties" element={<MyProperties />} />
        <Route path="add" element={<PropertyForm />} />
        <Route path="edit/:id" element={<PropertyForm />} />
        <Route path="applications" element={<Applications owner />} />
        <Route path="visits" element={<Visits owner />} />
        <Route path="tenants" element={<Tenants />} />
        <Route path="agreements" element={<Agreements owner />} />
        <Route path="maintenance" element={<Maintenance owner />} />
        <Route path="records" element={<Payments owner />} />
        <Route path="profile" element={<Profile />} />
      </Routes>
    </DashboardLayout>
  );
}
