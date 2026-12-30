import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Load } from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import { Confirm } from '../../components/Modal.jsx';
import { Empty, PageTitle } from '../../components/ui.jsx';
import AgreementForm from '../agreements/AgreementForm.jsx';
import { api } from '../../lib/api.js';
import { setApplicationStatus, withdrawApplication } from '../../services/applicationService.js';
import { fetchProperties } from '../../services/propertyService.js';
import { useData, act } from '../../hooks/useData.js';
import { fmtDate } from '../../utils/format.js';

export default function Applications({ owner }) {
  const [confirm, setConfirm] = useState(null);
  const [agreement, setAgreement] = useState(null);
  const [filter, setFilter] = useState('');
  const state = useData(async () => {
    const [apps, props, agreements] = await Promise.all([api.list('rental_applications', { order: ['created_at', false] }), fetchProperties(), api.list('rental_agreements')]);
    return apps.map((a) => ({ ...a, property: props.find((p) => p.id === a.property_id), agreement: agreements.find((g) => g.application_id === a.id) }));
  });
  const change = async (a, status, msg) => { await act(() => setApplicationStatus(a.id, status), msg); state.reload(); };
  return (
    <>
      <PageTitle title={owner ? 'Rental applications' : 'My applications'} sub={owner ? 'Review, approve or reject applicants' : 'Track the status of each request'}>
        <select className="input w-44" aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option><option value="pending">Pending</option><option value="under_review">Under review</option><option value="approved">Approved</option><option value="rejected">Rejected</option>
        </select>
      </PageTitle>
      <Load state={state}>{(all) => {
        const list = all.filter((a) => !filter || a.status === filter);
        if (!list.length) return <Empty title="No applications" text={owner ? 'Applications for your listings appear here.' : 'Apply from any property page.'}>{!owner && <Link to="/properties" className="btn-primary">Browse properties</Link>}</Empty>;
        return (
          <div className="space-y-3">{list.map((a) => (
            <article key={a.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><Link to={`/properties/${a.property_id}`} className="font-bold text-navy-800 hover:underline">{a.property?.title || 'Listing unavailable'}</Link>
                  <p className="text-xs text-slate-500">Submitted {fmtDate(a.created_at)}</p></div>
                <StatusBadge status={a.status} />
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-5">
                {[['Applicant', a.full_name], ['Phone', a.phone], ['Occupation', a.occupation], ['Occupants', a.occupants], ['Move in', fmtDate(a.move_in_date)]].map(([k, v]) => <div key={k}><dt className="text-xs text-slate-400">{k}</dt><dd className="font-medium">{v}</dd></div>)}
              </dl>
              {a.message && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">{a.message}</p>}
              <div className="mt-3 flex flex-wrap gap-2">
                {owner && a.status === 'pending' && <button className="btn-ghost btn-sm" onClick={() => change(a, 'under_review', 'Marked under review')}>Mark under review</button>}
                {owner && ['pending', 'under_review'].includes(a.status) && <>
                  <button className="btn-accent btn-sm" onClick={() => change(a, 'approved', 'Application approved')}>Accept</button>
                  <button className="btn-danger btn-sm" onClick={() => setConfirm({ title: 'Reject application?', text: `${a.full_name} will be notified.`, action: 'Reject', onConfirm: () => change(a, 'rejected', 'Application rejected') })}>Reject</button></>}
                {owner && a.status === 'approved' && !a.agreement && <button className="btn-primary btn-sm" onClick={() => setAgreement(a)}>Generate agreement</button>}
                {a.agreement && <Link className="btn-ghost btn-sm" to={owner ? '/owner/agreements' : '/tenant/agreements'}>View agreement</Link>}
                {!owner && a.status === 'pending' && <button className="btn-danger btn-sm" onClick={() => setConfirm({ title: 'Withdraw application?', text: 'This removes your pending application.', action: 'Withdraw', onConfirm: async () => { await act(() => withdrawApplication(a.id), 'Application withdrawn'); state.reload(); } })}>Withdraw</button>}
              </div>
            </article>
          ))}</div>
        );
      }}</Load>
      {confirm && <Confirm {...confirm} onClose={() => setConfirm(null)} />}
      {agreement && <AgreementForm application={agreement} onClose={() => { setAgreement(null); state.reload(); }} />}
    </>
  );
}
