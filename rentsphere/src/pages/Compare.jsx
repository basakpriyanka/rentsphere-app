import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { Load } from '../components/LoadingSpinner.jsx';
import { Empty, PageTitle } from '../components/ui.jsx';
import { fetchProperties } from '../services/propertyService.js';
import { useData } from '../hooks/useData.js';
import { useCompare } from '../context/CompareContext.jsx';
import { imagesOf } from '../utils/art.js';
import { fmtDate, taka } from '../utils/format.js';

export default function Compare() {
  const { ids, toggle } = useCompare();
  const state = useData(() => fetchProperties());
  const rows = [['Monthly rent', (p) => <b className="text-emerald-600">{taka(p.monthly_rent)}</b>], ['Security deposit', (p) => taka(p.security_deposit)], ['Location', (p) => `${p.area}, ${p.city}`], ['Type', (p) => p.property_type],
    ['Bedrooms', (p) => p.bedrooms], ['Bathrooms', (p) => p.bathrooms], ['Size', (p) => `${p.size_sqft} sqft`], ['Rent per sqft', (p) => taka(Math.round(p.monthly_rent / p.size_sqft))],
    ['Furnishing', (p) => p.furnishing], ['Available from', (p) => fmtDate(p.available_from)], ['Facilities', (p) => p.facilities.join(', ')]];
  return (
    <div className="wrap py-8">
      <PageTitle title="Compare properties" sub="Choose up to three with the compare button on any listing" />
      <Load state={state}>{(all) => {
        const picked = ids.map((id) => all.find((p) => p.id === id)).filter(Boolean);
        if (!picked.length) return <Empty title="Nothing to compare yet" text="Add properties from the listings page."><Link className="btn-primary" to="/properties">Browse properties</Link></Empty>;
        return (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[560px] table-fixed text-sm">
              <thead><tr><th className="w-36 p-3" />{picked.map((p) => (
                <th key={p.id} className="p-3 text-left align-top">
                  <img src={imagesOf(p)[0]} alt="" className="aspect-[8/5] w-full rounded-xl object-cover" />
                  <span className="mt-2 flex items-start justify-between gap-2"><Link to={`/properties/${p.id}`} className="font-bold text-navy-800 hover:underline">{p.title}</Link><button onClick={() => toggle(p.id)} aria-label="Remove"><X size={16} /></button></span>
                </th>))}</tr></thead>
              <tbody className="divide-y divide-slate-100">{rows.map(([name, f]) => <tr key={name}><th className="p-3 text-left text-xs font-semibold text-slate-400">{name}</th>{picked.map((p) => <td key={p.id} className="p-3 align-top">{f(p)}</td>)}</tr>)}</tbody>
            </table>
          </div>
        );
      }}</Load>
    </div>
  );
}
