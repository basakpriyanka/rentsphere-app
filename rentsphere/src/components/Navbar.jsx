import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import InstallButton from './InstallButton.jsx';
import NotificationBell from './NotificationBell.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const link = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'text-emerald-600' : 'text-slate-600 hover:text-navy-800'}`;
  const links = <><NavLink to="/" end className={link}>Home</NavLink><NavLink to="/properties" className={link}>Properties</NavLink><NavLink to="/compare" className={link}>Compare</NavLink></>;
  const account = user
    ? <Link to={`/${user.role}`} className="btn-primary"><LayoutDashboard size={16} />Dashboard</Link>
    : <><Link to="/login" className="btn-ghost">Log in</Link><Link to="/register" className="btn-accent">Sign up</Link></>;
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Logo />
        <nav className="hidden gap-1 md:flex">{links}</nav>
        <div className="flex items-center gap-2">
          <InstallButton />
          {user && <NotificationBell />}
          <div className="hidden gap-2 md:flex">{account}</div>
          <button className="rounded-xl border border-slate-200 p-2.5 md:hidden" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {open && <div className="wrap flex flex-col gap-1 border-t border-slate-100 py-3 md:hidden">{links}<div className="mt-2 flex gap-2">{account}</div></div>}
    </header>
  );
}
