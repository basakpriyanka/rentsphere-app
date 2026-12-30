import { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { act } from '../hooks/useData.js';
import { label } from '../utils/format.js';

export default function Sidebar({ items }) {
  const { user, refresh } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const logout = async () => { navigate('/'); await act(api.signOut.bind(api), 'Logged out'); refresh(); };
  return (
    <aside className="lg:w-64 lg:shrink-0">
      <button className="btn-ghost mb-3 w-full lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}><Menu size={16} />Dashboard menu</button>
      <div className={`card p-3 lg:sticky lg:top-20 lg:block ${open ? '' : 'hidden'}`}>
        <div className="mb-3 flex items-center gap-3 border-b border-slate-100 px-2 pb-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-800 text-sm font-bold text-white">{user.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>
          <span className="min-w-0"><b className="block truncate text-sm text-navy-800">{user.full_name}</b><span className="text-xs text-slate-500">{label(user.role)} account</span></span>
        </div>
        <nav>
          {items.map(([to, text, Icon]) => (
            <NavLink key={to} to={to} end={to.split('/').length === 2} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-navy-800 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              <Icon size={17} />{text}
            </NavLink>
          ))}
          <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"><LogOut size={17} />Logout</button>
        </nav>
      </div>
    </aside>
  );
}
