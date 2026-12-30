import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock } from 'lucide-react';
import { Load } from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Modal from '../../components/Modal.jsx';
import { Empty, Field, PageTitle } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { fetchProperties } from '../../services/propertyService.js';
import { useData, act } from '../../hooks/useData.js';
import { fmtDate, fmtTime, isoDay } from '../../utils/format.js';

export default function Visits({ owner }) {
  const [slot, setSlot] = useState(null);
  const state = useData(async () => {
    const [visits, props] = await Promise.all([api.list('visit_requests', { order: ['created_at', false] }), fetchProperties()]);
    return visits.map((v) => ({ ...v, property: props.find((p) => p.id === v.property_id) }));
  });
  const update = async (v, patch, msg) => { const ok = await act(() => api.update('visit_requests', v.id, patch), msg); state.reload(); return ok; };
  return (
    <>
      <PageTitle title="Visit requests" sub={owner ? 'Accept, reject or suggest another time' : 'Track your property visits'} />
      <Load state={state}>{(list) => !list.length ? <Empty title="No visit requests" text="Visits are requested from a property page." /> : (
        <div className="space-y-3">{list.map((v) => (
          <article key={v.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex gap-3">
              <CalendarClock className="mt-0.5 shrink-0 text-navy-600" />
              <div>
                <Link to={`/properties/${v.property_id}`} className="font-bold text-navy-800 hover:underline">{v.property?.title || 'Listing unavailable'}</Link>
                <p className="text-sm">{fmtDate(v.preferred_date)} at {fmtTime(v.preferred_time)}</p>
                {v.status === 'rescheduled' && <p className="text-sm font-semibold text-sky-700">Suggested instead: {fmtDate(v.proposed_date)} at {fmtTime(v.proposed_time)}</p>}
                {v.message && <p className="text-sm text-slate-500">“{v.message}”</p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={v.status} />
              {owner && ['pending', 'rescheduled'].includes(v.status) && <>
                <button className="btn-accent btn-sm" onClick={() => update(v, { status: 'accepted' }, 'Visit accepted')}>Accept</button>
                <button className="btn-ghost btn-sm" onClick={() => setSlot({ v, date: isoDay(1), time: v.preferred_time.slice(0, 5) })}>Suggest time</button>
                <button className="btn-danger btn-sm" onClick={() => update(v, { status: 'rejected' }, 'Visit rejected')}>Reject</button></>}
              {!owner && v.status === 'rescheduled' && <button className="btn-accent btn-sm" onClick={() => update(v, { status: 'accepted' }, 'New time accepted')}>Accept new time</button>}
              {!owner && ['pending', 'accepted', 'rescheduled'].includes(v.status) && <button className="btn-danger btn-sm" onClick={() => update(v, { status: 'cancelled' }, 'Visit cancelled')}>Cancel visit</button>}
            </div>
          </article>
        ))}</div>
      )}</Load>
      {slot && (
        <Modal title="Suggest another time" onClose={() => setSlot(null)}>
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={async (e) => { e.preventDefault(); if (await update(slot.v, { status: 'rescheduled', proposed_date: slot.date, proposed_time: slot.time }, 'New time suggested')) setSlot(null); }}>
            <Field label="Date"><input className="input" type="date" required min={isoDay()} value={slot.date} onChange={(e) => setSlot({ ...slot, date: e.target.value })} /></Field>
            <Field label="Time"><input className="input" type="time" required value={slot.time} onChange={(e) => setSlot({ ...slot, time: e.target.value })} /></Field>
            <button className="btn-accent sm:col-span-2">Send suggestion</button>
          </form>
        </Modal>
      )}
    </>
  );
}
