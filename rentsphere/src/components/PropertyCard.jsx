import { Link } from 'react-router-dom';
import { Bath, BedDouble, GitCompare, Heart, MapPin, Ruler } from 'lucide-react';
import StatusBadge from './StatusBadge.jsx';
import { imagesOf } from '../utils/art.js';
import { taka } from '../utils/format.js';
import { useCompare } from '../context/CompareContext.jsx';

export default function PropertyCard({ p, saved, onToggleFav }) {
  const compare = useCompare();
  const comparing = compare.ids.includes(p.id);
  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative">
        <Link to={`/properties/${p.id}`}><img src={imagesOf(p)[0]} alt={p.title} className="aspect-[8/5] w-full object-cover" /></Link>
        <div className="absolute left-3 top-3 flex gap-1.5"><span className="rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-navy-800">{p.property_type}</span>
          {p.availability !== 'available' && <StatusBadge status={p.availability} />}</div>
        {onToggleFav && (
          <button onClick={() => onToggleFav(p.id)} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save property'} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 shadow">
            <Heart size={17} className={saved ? 'fill-rose-500 text-rose-500' : 'text-navy-800'} />
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-lg font-extrabold text-emerald-600">{taka(p.monthly_rent)}<span className="text-xs font-medium text-slate-400"> / month</span></p>
        <h3 className="mt-1 line-clamp-1 font-bold">{p.title}</h3>
        <p className="mt-1 flex items-center gap-1 text-sm text-slate-500"><MapPin size={14} />{p.area}, {p.city}</p>
        <div className="mt-3 flex gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
          <span className="flex items-center gap-1.5"><BedDouble size={15} />{p.bedrooms} Bed</span>
          <span className="flex items-center gap-1.5"><Bath size={15} />{p.bathrooms} Bath</span>
          <span className="flex items-center gap-1.5"><Ruler size={15} />{p.size_sqft} sqft</span>
        </div>
        <div className="mt-4 flex gap-2">
          <Link to={`/properties/${p.id}`} className="btn-primary flex-1">View details</Link>
          <button onClick={() => compare.toggle(p.id)} aria-pressed={comparing} title="Compare" aria-label="Compare" className={comparing ? 'btn-accent' : 'btn-ghost'}><GitCompare size={16} /></button>
        </div>
      </div>
    </article>
  );
}
