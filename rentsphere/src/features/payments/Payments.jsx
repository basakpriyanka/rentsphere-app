import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus } from 'lucide-react';
import { Load } from '../../components/LoadingSpinner.jsx';
import Modal from '../../components/Modal.jsx';
import { Empty, Field, PageTitle, Table } from '../../components/ui.jsx';
import DashboardCard from '../../components/DashboardCard.jsx';
import { api } from '../../lib/api.js';
import { useData, act } from '../../hooks/useData.js';
import { METHODS } from '../../utils/constants.js';
import { fmtDate, fmtMonth, isoDay, taka } from '../../utils/format.js';
import { ReceiptText, Wallet } from 'lucide-react';

function PaymentForm({ agreements, onClose }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { agreement_id: agreements[0].id, month: isoDay().slice(0, 7), amount: agreements[0].monthly_rent, paid_on: isoDay(), method: 'bKash' } });
  const submit = async ({ month, ...v }) => {
    const g = agreements.find((x) => x.id === v.agreement_id);
    if (await act(() => api.insert('payment_records', { ...v, amount: Number(v.amount), period_month: `${month}-01`, tenant_id: g.tenant_id, owner_id: g.owner_id }), 'Payment recorded')) onClose();
  };
  return (
    <Modal title="Record a rent payment" onClose={onClose}>
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-3 sm:grid-cols-2">
        <Field label="Agreement" className="sm:col-span-2"><select className="input" {...register('agreement_id')}>{agreements.map((g) => <option key={g.id} value={g.id}>{g.tenant_name} — {g.property_address}</option>)}</select></Field>
        <Field label="Rent month" error={errors.month}><input className="input" type="month" {...register('month', { required: 'Required' })} /></Field>
        <Field label="Amount (৳)" error={errors.amount}><input className="input" type="number" {...register('amount', { required: 'Required', min: { value: 1, message: 'Must be positive' } })} /></Field>
        <Field label="Paid on" error={errors.paid_on}><input className="input" type="date" max={isoDay()} {...register('paid_on', { required: 'Required' })} /></Field>
        <Field label="Method"><select className="input" {...register('method')}>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></Field>
        <Field label="Note" className="sm:col-span-2"><input className="input" {...register('note')} /></Field>
        <button className="btn-accent sm:col-span-2" disabled={isSubmitting}>Save record</button>
      </form>
    </Modal>
  );
}

export default function Payments({ owner }) {
  const [form, setForm] = useState(false);
  const state = useData(async () => {
    const [payments, agreements] = await Promise.all([api.list('payment_records', { order: ['period_month', false] }), api.list('rental_agreements')]);
    return { payments: payments.map((p) => ({ ...p, agreement: agreements.find((g) => g.id === p.agreement_id) })), active: agreements.filter((g) => g.status === 'active') };
  });
  return (
    <>
      <PageTitle title={owner ? 'Rental records' : 'Payment records'} sub="A ledger of rent received. RentSphere does not process money.">
        {owner && <button className="btn-accent" disabled={!state.data?.active.length} onClick={() => setForm(true)}><Plus size={16} />Record payment</button>}
      </PageTitle>
      <Load state={state}>{({ payments }) => !payments.length ? <Empty title="No payment records" text={owner ? 'Record rent as you receive it.' : 'Your owner’s records appear here.'} /> : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <DashboardCard icon={Wallet} tone="green" label={owner ? 'Total rent recorded' : 'Total rent paid'} value={taka(payments.reduce((s, p) => s + Number(p.amount), 0))} />
            <DashboardCard icon={ReceiptText} label="Records" value={payments.length} />
          </div>
          <Table head={['Month', owner ? 'Tenant' : 'Owner', 'Amount', 'Method', 'Paid on', 'Note']}>
            {payments.map((p) => <tr key={p.id}><td className="font-semibold">{fmtMonth(p.period_month)}</td><td>{owner ? p.agreement?.tenant_name : p.agreement?.owner_name}</td><td>{taka(p.amount)}</td><td>{p.method}</td><td>{fmtDate(p.paid_on)}</td><td>{p.note || '—'}</td></tr>)}
          </Table>
        </>
      )}</Load>
      {form && <PaymentForm agreements={state.data.active} onClose={() => { setForm(false); state.reload(); }} />}
    </>
  );
}
