import { useState } from 'react';
import { Download, FileText } from 'lucide-react';
import { Load } from '../../components/LoadingSpinner.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import Modal, { Confirm } from '../../components/Modal.jsx';
import { Empty, PageTitle, Table } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useData, act } from '../../hooks/useData.js';
import { fmtDate, taka } from '../../utils/format.js';
import { downloadAgreement } from '../../utils/pdf.js';

const load = () => api.list('rental_agreements', { order: ['created_at', false] });

export default function Agreements({ owner }) {
  const [view, setView] = useState(null);
  const [ending, setEnding] = useState(null);
  const state = useData(load);
  return (
    <>
      <PageTitle title="Rental agreements" sub="Download a PDF copy for printing and signing by hand" />
      <Load state={state}>{(list) => !list.length ? <Empty title="No agreements yet" text={owner ? 'Approve an application, then generate its agreement.' : 'Your agreement appears once an owner creates it.'} /> : (
        <div className="grid gap-4 md:grid-cols-2">{list.map((a) => (
          <article key={a.id} className="card p-5">
            <div className="flex justify-between gap-2"><FileText className="text-navy-600" /><StatusBadge status={a.status} /></div>
            <h3 className="mt-3 text-sm font-bold">{a.property_address}</h3>
            <p className="mt-1 text-sm text-slate-500">{owner ? `Tenant: ${a.tenant_name}` : `Owner: ${a.owner_name}`}</p>
            <p className="mt-2 text-sm"><b className="text-emerald-600">{taka(a.monthly_rent)}</b> / month · {fmtDate(a.start_date)} – {fmtDate(a.end_date)}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn-primary btn-sm" onClick={() => act(() => downloadAgreement(a))}><Download size={14} />Download PDF</button>
              <button className="btn-ghost btn-sm" onClick={() => setView(a)}>View</button>
              {owner && a.status === 'active' && <button className="btn-danger btn-sm" onClick={() => setEnding(a)}>End tenancy</button>}
            </div>
          </article>
        ))}</div>
      )}</Load>
      {view && (
        <Modal title="Rental agreement" onClose={() => setView(null)} wide>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            {[['Owner', view.owner_name], ['Tenant', view.tenant_name], ['Address', view.property_address], ['Monthly rent', taka(view.monthly_rent)], ['Security deposit', taka(view.security_deposit)], ['Period', `${fmtDate(view.start_date)} – ${fmtDate(view.end_date)}`]].map(([k, v]) => <div key={k}><dt className="text-xs text-slate-400">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
          </dl>
          <p className="mt-4 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm">{view.terms}</p>
          <p className="mt-3 text-xs text-slate-400">This record is not a digital signature or a legally binding signed contract.</p>
        </Modal>
      )}
      {ending && <Confirm title="End this tenancy?" text="The agreement is closed and the property becomes available again." action="End tenancy" onClose={() => setEnding(null)}
        onConfirm={async () => { await act(() => api.update('rental_agreements', ending.id, { status: 'ended' }), 'Tenancy ended'); state.reload(); }} />}
    </>
  );
}

export function Tenants() {
  const state = useData(load);
  return (
    <>
      <PageTitle title="Tenants" sub="Current and previous tenants from your agreements" />
      <Load state={state}>{(list) => ['active', 'ended'].map((s) => {
        const rows = list.filter((a) => a.status === s);
        return (
          <section key={s} className="mb-6"><h2 className="mb-2 font-bold">{s === 'active' ? 'Current' : 'Previous'} tenants</h2>
            {!rows.length ? <p className="card p-4 text-sm text-slate-500">None yet.</p> : (
              <Table head={['Tenant', 'Property', 'Rent', 'Period']}>{rows.map((a) => <tr key={a.id}><td className="font-semibold">{a.tenant_name}</td><td>{a.property_address}</td><td>{taka(a.monthly_rent)}</td><td>{fmtDate(a.start_date)} – {fmtDate(a.end_date)}</td></tr>)}</Table>
            )}
          </section>
        );
      })}</Load>
    </>
  );
}
