import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Bath, BedDouble, CalendarDays, Check, Flag, GitCompare, Heart, MapPin, Phone, Ruler, Sofa, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { Load } from '../components/LoadingSpinner.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { Empty } from '../components/ui.jsx';
import ApplicationForm from '../features/applications/ApplicationForm.jsx';
import VisitForm from '../features/visits/VisitForm.jsx';
import ReportForm from '../features/properties/ReportForm.jsx';
import { fetchProperties } from '../services/propertyService.js';
import { api } from '../lib/api.js';
import { useData } from '../hooks/useData.js';
import { useFavourites } from '../hooks/useFavourites.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useCompare } from '../context/CompareContext.jsx';
import { hasPhotos, imagesOf } from '../utils/art.js';
import { fmtDate, taka } from '../utils/format.js';

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const compare = useCompare();
  const { isFav, toggle } = useFavourites();
  const [shot, setShot] = useState(0);
  const [modal, setModal] = useState('');
  const state = useData(async () => {
    const p = (await fetchProperties({ id }))[0];
    if (!p) return {};
    const [owner] = await api.rpc('get_owner_contact', { p_owner: p.owner_id });
    return { p, owner };
  }, [id, user?.id]);

  const open = (which) => {
    if (!user) { toast('Please log in as a tenant first'); return navigate('/login', { state: { from: `/properties/${id}` } }); }
    if (user.role !== 'tenant' && which !== 'report') return toast.error('Only tenant accounts can do this');
    setModal(which);
  };

  return (
    <div className="wrap py-6">
      <button onClick={() => navigate(-1)} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-navy-800"><ArrowLeft size={16} />Back</button>
      <Load state={state}>{({ p, owner }) => {
        if (!p) return <Empty title="Property not found" text="It may have been removed or is awaiting verification."><Link to="/properties" className="btn-primary">Browse properties</Link></Empty>;
        const images = imagesOf(p), main = images[shot] || images[0];
        const canApply = p.availability === 'available' && p.verification === 'verified' && !p.is_archived;
        return (
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="min-w-0 space-y-6">
              <div>
                <img src={main} alt={p.title} className="aspect-[8/5] w-full rounded-2xl object-cover shadow-soft" />
                <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                  {images.map((src, i) => <button key={i} onClick={() => setShot(i)} aria-label={`Photo ${i + 1}`} className={`shrink-0 overflow-hidden rounded-xl ring-2 ${main === src ? 'ring-emerald-500' : 'ring-transparent'}`}><img src={src} alt="" className="h-16 w-28 object-cover" /></button>)}
                </div>
                {!p.images.length && <p className="mt-1 text-xs text-slate-400">{hasPhotos ? 'Sample pictures shown' : 'Illustrations shown'}: no photos have been uploaded for this listing.</p>}
              </div>
              <div>
                <div className="flex flex-wrap gap-2"><StatusBadge status={p.availability} />{p.verification !== 'verified' && <StatusBadge status={p.verification} />}<StatusBadge status="type">{p.property_type}</StatusBadge></div>
                <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{p.title}</h1>
                <p className="mt-2 flex items-start gap-1.5 text-slate-500"><MapPin size={17} className="mt-0.5 shrink-0" />{p.address}, {p.area}, {p.city}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[[BedDouble, p.bedrooms, 'Bedrooms'], [Bath, p.bathrooms, 'Bathrooms'], [Ruler, p.size_sqft, 'Square feet'], [Sofa, p.furnishing, 'Furnishing']].map(([Icon, v, t]) => (
                  <div key={t} className="card p-4"><Icon size={19} className="text-emerald-600" /><b className="mt-2 block text-sm text-navy-800 sm:text-base">{v}</b><span className="text-xs text-slate-500">{t}</span></div>
                ))}
              </div>
              <section className="card p-5"><h2 className="font-bold">Description</h2><p className="mt-2 text-sm leading-relaxed">{p.description}</p></section>
              <section className="card p-5"><h2 className="font-bold">Facilities</h2>
                <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{p.facilities.map((f) => <li key={f} className="flex items-center gap-2 text-sm"><Check size={15} className="text-emerald-600" />{f}</li>)}</ul>
              </section>
            </div>
            <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
              <div className="card p-5">
                <p className="text-3xl font-extrabold text-emerald-600">{taka(p.monthly_rent)}<span className="text-sm font-medium text-slate-400"> / month</span></p>
                <p className="mt-1 text-sm text-slate-500">Security deposit {taka(p.security_deposit)}</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500"><CalendarDays size={15} />Available from {fmtDate(p.available_from)}</p>
                <div className="mt-4 grid gap-2">
                  <button className="btn-accent" disabled={!canApply} onClick={() => open('apply')}>Apply for rental</button>
                  <button className="btn-primary" disabled={!canApply} onClick={() => open('visit')}>Request a visit</button>
                  <div className="grid grid-cols-2 gap-2">
                    <button className="btn-ghost" onClick={() => toggle(p.id)}><Heart size={16} className={isFav(p.id) ? 'fill-rose-500 text-rose-500' : ''} />{isFav(p.id) ? 'Saved' : 'Save'}</button>
                    <button className="btn-ghost" onClick={() => compare.toggle(p.id)}><GitCompare size={16} />{compare.ids.includes(p.id) ? 'Added' : 'Compare'}</button>
                  </div>
                </div>
                {!canApply && <p className="mt-3 text-xs text-slate-500">This property is not currently accepting applications.</p>}
              </div>
              <div className="card p-5">
                <h3 className="text-sm font-bold">Property owner</h3>
                <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-navy-800"><User size={16} />{owner?.full_name || 'Owner'}</p>
                <p className="mt-2 flex items-center gap-2 text-sm"><Phone size={16} />{owner?.phone || <Link to="/login" className="text-emerald-600 underline">Log in to see phone</Link>}</p>
              </div>
              <button className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-rose-600" onClick={() => open('report')}><Flag size={14} />Report this listing</button>
            </aside>
            {modal === 'apply' && <ApplicationForm property={p} onClose={() => setModal('')} />}
            {modal === 'visit' && <VisitForm property={p} onClose={() => setModal('')} />}
            {modal === 'report' && <ReportForm property={p} onClose={() => setModal('')} />}
          </div>
        );
      }}</Load>
    </div>
  );
}
