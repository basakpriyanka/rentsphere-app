import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, Wallet, Home } from 'lucide-react';
import { CITIES, PROPERTY_TYPES } from '../utils/constants.js';

export default function SearchBar() {
  const navigate = useNavigate();
  const [f, setF] = useState({ q: '', city: '', type: '', max: '' });
  const bind = (k) => ({ value: f[k], onChange: (e) => setF({ ...f, [k]: e.target.value }) });
  const submit = (e) => { e.preventDefault(); navigate('/properties?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v))); };
  const cell = 'flex items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-emerald-500';
  const input = 'w-full bg-transparent py-3 text-sm text-navy-900 outline-none';
  return (
    <form onSubmit={submit} className="card grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
      <label className={cell}><Search size={17} className="text-slate-400" /><input className={input} placeholder="Area or keyword" aria-label="Area or keyword" {...bind('q')} /></label>
      <label className={cell}><MapPin size={17} className="text-slate-400" /><select className={input} aria-label="Location" {...bind('city')}><option value="">All cities</option>{CITIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className={cell}><Home size={17} className="text-slate-400" /><select className={input} aria-label="Property type" {...bind('type')}><option value="">Any type</option>{PROPERTY_TYPES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <label className={cell}><Wallet size={17} className="text-slate-400" /><input className={input} type="number" min="0" step="1000" placeholder="Max rent (৳)" aria-label="Maximum rent" {...bind('max')} /></label>
      <button className="btn-accent px-6"><Search size={17} />Search</button>
    </form>
  );
}
