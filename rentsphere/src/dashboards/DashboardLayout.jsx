import Sidebar from '../components/Sidebar.jsx';

export default function DashboardLayout({ items, children }) {
  return <div className="wrap flex flex-col gap-4 py-6 lg:flex-row lg:gap-6"><Sidebar items={items} /><div className="min-w-0 flex-1">{children}</div></div>;
}
