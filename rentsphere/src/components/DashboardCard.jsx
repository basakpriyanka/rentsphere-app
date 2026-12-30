import { Link } from 'react-router-dom';

export default function DashboardCard({ icon: Icon, label, value, to, tone = 'navy' }) {
  const tones = { navy: 'bg-navy-50 text-navy-700', green: 'bg-emerald-50 text-emerald-600', amber: 'bg-amber-50 text-amber-600', blue: 'bg-sky-50 text-sky-600' };
  const body = (
    <>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon size={21} /></span>
      <span><span className="block text-2xl font-extrabold text-navy-800">{value}</span><span className="text-xs font-medium text-slate-500">{label}</span></span>
    </>
  );
  const cls = 'card flex items-center gap-4 p-4';
  return to ? <Link to={to} className={`${cls} transition hover:-translate-y-0.5`}>{body}</Link> : <div className={cls}>{body}</div>;
}
