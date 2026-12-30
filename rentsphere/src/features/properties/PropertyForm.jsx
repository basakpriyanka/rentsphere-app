import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { ImagePlus, Trash2 } from 'lucide-react';
import { Load } from '../../components/LoadingSpinner.jsx';
import { Empty, Field, PageTitle } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { deleteImage, fetchProperties, saveProperty } from '../../services/propertyService.js';
import { useData, act } from '../../hooks/useData.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { CITIES, FACILITIES, FURNISHING, PROPERTY_TYPES } from '../../utils/constants.js';
import { isoDay } from '../../utils/format.js';

const LIMIT = api.isDemo ? 600_000 : 5_242_880;
const NUMBERS = ['monthly_rent', 'security_deposit', 'bedrooms', 'bathrooms', 'size_sqft'];

function Form({ existing, onRemovedImage }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  useEffect(() => { const u = files.map((f) => URL.createObjectURL(f)); setPreviews(u); return () => u.forEach(URL.revokeObjectURL); }, [files]);
  const defaults = existing
    ? Object.fromEntries(['title', 'property_type', 'description', 'address', 'city', 'area', 'furnishing', 'facilities', 'available_from', ...NUMBERS].map((k) => [k, existing[k]]))
    : { property_type: 'Apartment', city: 'Dhaka', furnishing: 'Unfurnished', facilities: [], bedrooms: 2, bathrooms: 2, available_from: isoDay() };
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: defaults });
  const submit = async (v) => {
    const row = { ...v, facilities: v.facilities || [], owner_id: user.id };
    NUMBERS.forEach((k) => { row[k] = Number(row[k]); });
    if (await act(() => saveProperty(row, files, existing), existing ? 'Property updated' : 'Property added. It will be public once verified.')) navigate('/owner/properties');
  };
  const req = { required: 'Required' };
  const num = (k, title, min = 0, step = 1) => <Field label={title} error={errors[k]}><input className="input" type="number" step={step} {...register(k, { ...req, min: { value: min, message: `Minimum ${min}` } })} /></Field>;
  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="card grid gap-4 p-5 sm:grid-cols-2">
      <Field label="Property title" error={errors.title} className="sm:col-span-2"><input className="input" {...register('title', { ...req, minLength: { value: 5, message: 'At least 5 characters' }, maxLength: { value: 120, message: 'At most 120' } })} /></Field>
      <Field label="Property type"><select className="input" {...register('property_type')}>{PROPERTY_TYPES.map((o) => <option key={o}>{o}</option>)}</select></Field>
      <Field label="Furnishing status"><select className="input" {...register('furnishing')}>{FURNISHING.map((o) => <option key={o}>{o}</option>)}</select></Field>
      <Field label="Description" error={errors.description} className="sm:col-span-2"><textarea className="input" rows={4} {...register('description', { ...req, minLength: { value: 20, message: 'At least 20 characters' } })} /></Field>
      {num('monthly_rent', 'Monthly rent (৳)', 1)}{num('security_deposit', 'Security deposit (৳)')}
      <Field label="Full address" error={errors.address} className="sm:col-span-2"><input className="input" placeholder="House, road, block" {...register('address', req)} /></Field>
      <Field label="City"><select className="input" {...register('city')}>{CITIES.map((o) => <option key={o}>{o}</option>)}</select></Field>
      <Field label="Area" error={errors.area}><input className="input" placeholder="e.g. Dhanmondi" {...register('area', req)} /></Field>
      {num('bedrooms', 'Bedrooms')}{num('bathrooms', 'Bathrooms')}{num('size_sqft', 'Property size (sqft)', 1)}
      <Field label="Availability date" error={errors.available_from}><input className="input" type="date" {...register('available_from', req)} /></Field>
      <fieldset className="sm:col-span-2"><legend className="mb-2 text-xs font-semibold text-slate-600">Available facilities</legend>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">{FACILITIES.map((f) => <label key={f} className="flex items-center gap-2 text-sm"><input type="checkbox" value={f} className="h-4 w-4 accent-emerald-600" {...register('facilities')} />{f}</label>)}</div>
      </fieldset>
      <div className="sm:col-span-2">
        <span className="mb-2 block text-xs font-semibold text-slate-600">Property images</span>
        <div className="flex flex-wrap gap-3">
          {existing?.images.map((i) => (
            <div key={i.id} className="relative"><img src={i.url} alt="" className="h-20 w-28 rounded-xl object-cover" />
              <button type="button" aria-label="Delete image" className="absolute -right-2 -top-2 rounded-full bg-white p-1.5 text-rose-600 shadow" onClick={async () => { await act(() => deleteImage(i.id), 'Image removed'); onRemovedImage(); }}><Trash2 size={13} /></button></div>
          ))}
          {previews.map((src) => <img key={src} src={src} alt="" className="h-20 w-28 rounded-xl object-cover ring-2 ring-emerald-500" />)}
          <label className="grid h-20 w-28 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-slate-400 hover:border-emerald-500"><ImagePlus />
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Upload images"
              onChange={(e) => { const all = [...e.target.files]; const ok = all.filter((f) => f.size <= LIMIT); setFiles(ok); if (ok.length < all.length) act(() => { throw new Error(`Some images exceed ${api.isDemo ? '600 KB (demo limit)' : '5 MB'}`); }); }} /></label>
        </div>
      </div>
      <div className="flex gap-2 sm:col-span-2"><button className="btn-accent" disabled={isSubmitting}>{existing ? 'Save changes' : 'Add property'}</button><button type="button" className="btn-ghost" onClick={() => navigate('/owner/properties')}>Cancel</button></div>
    </form>
  );
}

export default function PropertyForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const state = useData(async () => (id ? (await fetchProperties({ id }))[0] || null : null), [id]);
  return (
    <>
      <PageTitle title={id ? 'Edit property' : 'Add property'} sub={id ? 'Changing the title, description or address sends the listing for re-verification.' : 'New listings are reviewed by an administrator.'} />
      <Load state={state}>{(p) => (id && (!p || p.owner_id !== user.id) ? <Empty title="Property not found" /> : <Form key={id || 'new'} existing={p} onRemovedImage={state.reload} />)}</Load>
    </>
  );
}
