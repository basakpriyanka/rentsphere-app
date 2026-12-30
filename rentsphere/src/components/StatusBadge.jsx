import { label } from '../utils/format.js';

const TONES = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200', amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200', red: 'bg-rose-50 text-rose-700 ring-rose-200', gray: 'bg-slate-100 text-slate-600 ring-slate-200',
};
const MAP = { approved: 'green', accepted: 'green', available: 'green', verified: 'green', resolved: 'green', active: 'green', paid: 'green',
  pending: 'amber', submitted: 'amber', open: 'amber', medium: 'amber', under_review: 'blue', in_progress: 'blue', rescheduled: 'blue', rented: 'blue',
  rejected: 'red', high: 'red', deactivated: 'red' };

export default function StatusBadge({ status, children }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${TONES[MAP[status] || 'gray']}`}>{children || label(status)}</span>;
}
