import { Loader2 } from 'lucide-react';

export default function LoadingSpinner() {
  return <div className="grid place-items-center py-20" role="status" aria-label="Loading"><Loader2 className="animate-spin text-emerald-600" size={32} /></div>;
}
export function Load({ state, children }) {
  if (state.loading) return <LoadingSpinner />;
  if (state.error) return <div className="card p-8 text-center text-sm text-rose-600">{state.error} <button className="btn-ghost btn-sm ml-2" onClick={state.reload}>Try again</button></div>;
  return children(state.data);
}
