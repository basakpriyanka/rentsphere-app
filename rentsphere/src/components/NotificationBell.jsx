import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { fetchNotifications, markRead } from '../services/notificationService.js';
import { useData } from '../hooks/useData.js';
import { useAuth } from '../context/AuthContext.jsx';
import { fmtDate } from '../utils/format.js';

export default function NotificationBell() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { data, reload } = useData(fetchNotifications, [user.id, pathname]);
  const list = data || [];
  const unread = list.filter((n) => !n.is_read).length;
  return (
    <div className="relative">
      <button className="relative rounded-xl border border-slate-200 bg-white p-2.5 text-navy-800" aria-label={`Notifications, ${unread} unread`} onClick={() => { setOpen(!open); reload(); }}>
        <Bell size={18} />
        {unread > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-emerald-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="card fixed inset-x-3 top-16 z-40 max-h-96 overflow-y-auto sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <b className="text-sm text-navy-800">Notifications</b>
              {unread > 0 && <button className="text-xs font-semibold text-emerald-600" onClick={async () => { await markRead(list); reload(); }}>Mark all read</button>}
            </div>
            {!list.length && <p className="p-4 text-sm text-slate-500">Nothing new yet.</p>}
            {list.map((n) => (
              <button key={n.id} className={`block w-full border-b border-slate-50 px-4 py-3 text-left hover:bg-slate-50 ${n.is_read ? '' : 'bg-emerald-50/50'}`}
                onClick={async () => { setOpen(false); await markRead([n]); navigate(n.link); reload(); }}>
                <span className="block text-sm font-semibold text-navy-800">{n.title}</span>
                <span className="block text-xs text-slate-500">{n.body}</span>
                <span className="text-[11px] text-slate-400">{fmtDate(n.created_at)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
