import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Image, Plus } from 'lucide-react';
import { Load } from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Modal from '../../components/Modal.jsx';
import { Empty, Field, PageTitle } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { fetchProperties } from '../../services/propertyService.js';
import { useData, act } from '../../hooks/useData.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { CATEGORIES } from '../../utils/constants.js';
import { fmtDate, label } from '../../utils/format.js';

function RequestForm({ rentals, onClose }) {
  const { user } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { priority: 'medium' } });
  const submit = async ({ file, ...v }) => {
    if (await act(async () => {
      const image_path = file?.[0] ? (await api.upload('maintenance-images', file[0])).path : null;
      await api.insert('maintenance_requests', { ...v, tenant_id: user.id, image_path });
    }, 'Request submitted')) onClose();
  };
  return (
    <Modal title="New maintenance request" onClose={onClose}>
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-3 sm:grid-cols-2">
        <Field label="Property" className="sm:col-span-2"><select className="input" {...register('property_id')}>{rentals.map((g) => <option key={g.id} value={g.property_id}>{g.property_address}</option>)}</select></Field>
        <Field label="Issue category"><select className="input" {...register('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
        <Field label="Priority"><select className="input" {...register('priority')}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></Field>
        <Field label="Issue description" error={errors.description} className="sm:col-span-2"><textarea className="input" rows={3} {...register('description', { required: 'Required', minLength: { value: 10, message: 'At least 10 characters' } })} /></Field>
        <Field label="Photo (optional)" error={errors.file} className="sm:col-span-2"><input className="input" type="file" accept="image/jpeg,image/png,image/webp" {...register('file', { validate: (f) => !f?.[0] || f[0].size <= (api.isDemo ? 600_000 : 5_242_880) || (api.isDemo ? 'Demo mode: use an image under 600 KB' : 'Image must be under 5 MB') })} /></Field>
        <button className="btn-accent sm:col-span-2" disabled={isSubmitting}>Submit request</button>
      </form>
    </Modal>
  );
}

export default function Maintenance({ owner }) {
  const [form, setForm] = useState(false);
  const [photo, setPhoto] = useState('');
  const state = useData(async () => {
    const [requests, props, agreements] = await Promise.all([api.list('maintenance_requests', { order: ['created_at', false] }), fetchProperties(), api.list('rental_agreements')]);
    return { rentals: agreements.filter((g) => g.status === 'active'), list: requests.map((r) => ({ ...r, property: props.find((p) => p.id === r.property_id) })) };
  });
  return (
    <>
      <PageTitle title="Maintenance requests" sub={owner ? 'Update the status as work progresses' : 'Report problems in the home you rent'}>
        {!owner && <button className="btn-accent" disabled={!state.data?.rentals.length} onClick={() => setForm(true)}><Plus size={16} />New request</button>}
      </PageTitle>
      <Load state={state}>{({ list, rentals }) => !list.length ? <Empty title="No maintenance requests" text={!owner && !rentals.length ? 'You can report issues once you have an active rental agreement.' : 'Nothing reported yet.'} /> : (
        <div className="space-y-3">{list.map((r) => (
          <article key={r.id} className="card p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <div><h3 className="font-bold">{r.category}</h3><p className="text-xs text-slate-500">{r.property?.title} · {fmtDate(r.created_at)}</p></div>
              <div className="flex gap-2"><StatusBadge status={r.priority}>{label(r.priority)} priority</StatusBadge><StatusBadge status={r.status} /></div>
            </div>
            <p className="mt-2 text-sm">{r.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {r.image_path && <button className="btn-ghost btn-sm" onClick={() => act(async () => setPhoto(await api.fileUrl('maintenance-images', r.image_path)))}><Image size={14} />View photo</button>}
              {owner && <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">Status
                <select className="input w-40 py-1.5" value={r.status} onChange={async (e) => { await act(() => api.update('maintenance_requests', r.id, { status: e.target.value }), 'Status updated'); state.reload(); }}>
                  {['submitted', 'in_progress', 'resolved', 'rejected'].map((s) => <option key={s} value={s}>{label(s)}</option>)}
                </select></label>}
            </div>
          </article>
        ))}</div>
      )}</Load>
      {form && <RequestForm rentals={state.data.rentals} onClose={() => { setForm(false); state.reload(); }} />}
      {photo && <Modal title="Attachment" onClose={() => setPhoto('')}><img src={photo} alt="Maintenance attachment" className="w-full rounded-xl" /></Modal>}
    </>
  );
}
