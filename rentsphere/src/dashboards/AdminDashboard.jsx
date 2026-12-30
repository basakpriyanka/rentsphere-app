import { Route, Routes } from 'react-router-dom';
import { Building2, Flag, LayoutDashboard, UserRound, Users } from 'lucide-react';
import DashboardLayout from './DashboardLayout.jsx';
import { Listings, Overview, Reports, UsersPage } from '../features/admin/Admin.jsx';
import Profile from '../features/profile/Profile.jsx';

const ITEMS = [['/admin', 'Overview', LayoutDashboard], ['/admin/users', 'Users', Users], ['/admin/listings', 'Listings', Building2], ['/admin/reports', 'Reports', Flag], ['/admin/profile', 'Profile', UserRound]];

export default function AdminDashboard() {
  return (
    <DashboardLayout items={ITEMS}>
      <Routes>
        <Route index element={<Overview />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="listings" element={<Listings />} />
        <Route path="reports" element={<Reports />} />
        <Route path="profile" element={<Profile />} />
      </Routes>
    </DashboardLayout>
  );
}
