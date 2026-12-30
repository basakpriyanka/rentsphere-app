import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { Load } from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { Confirm } from '../../components/Modal.jsx';
import { Empty, PageTitle } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { fetchProperties, removeProperty } from '../../services/propertyService.js';
import { useData, act } from '../../hooks/useData.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { imagesOf } from '../../utils/art.js';
import { label, taka } from '../../utils/format.js';

export default function MyProperties() {
  const { user } = useAuth();
  const [doomed, setDoomed] = useState(null);
  const state = useData(async () => (await fetchProperties({ owner_id: user.id })).filter((p) => !p.is_archived));
  return (
    <>
      <PageTitle title="My properties"><Link to="/owner/add" className="btn-accent"><Plus size={16} />Add property</Link></PageTitle>
      <Load state={state}>{(list) => !list.length ? <Empty title="No properties yet" text="Add your first listing." /> : (
        <div className="space-y-3">{list.map((p) => (
          <article key={p.id} className="card flex flex-col gap-4 p-3 sm:flex-row">
            <img src={imagesOf(p)[0]} alt="" className="h-32 w-full rounded-xl object-cover sm:w-44" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2"><StatusBadge status={p.verification} /><StatusBadge status={p.availability} /></div>
              <h3 className="mt-2 font-bold">{p.title}</h3>
              <p className="text-sm text-slate-500">{p.area}, {p.city} · <b className="text-emerald-600">{taka(p.monthly_rent)}</b></p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Link to={`/properties/${p.id}`} className="btn-ghost btn-sm"><Eye size={14} />View</Link>
                <Link to={`/owner/edit/${p.id}`} className="btn-ghost btn-sm"><Pencil size={14} />Edit</Link>
                <button className="btn-danger btn-sm" onClick={() => setDoomed(p)}><Trash2 size={14} />Delete</button>
                <select className="input w-40 py-1.5 text-xs" aria-label="Availability" value={p.availability} disabled={p.availability === 'rented'}
                  onChange={async (e) => { await act(() => api.update('properties', p.id, { availability: e.target.value }), 'Availability updated'); state.reload(); }}>
                  {(p.availability === 'rented' ? ['rented'] : ['available', 'unavailable']).map((s) => <option key={s} value={s}>{label(s)}</option>)}
                </select>
              </div>
            </div>
          </article>
        ))}</div>
      )}</Load>
      {doomed && <Confirm title="Delete this property?" text={`“${doomed.title}” will be removed. Listings with rental history are archived so records are kept.`} action="Delete" onClose={() => setDoomed(null)}
        onConfirm={async () => { await act(() => removeProperty(doomed.id), 'Property removed'); state.reload(); }} />}
    </>
  );
}
