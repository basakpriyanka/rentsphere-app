import { useForm } from 'react-hook-form';
import Modal from '../../components/Modal.jsx';
import { Field } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { act } from '../../hooks/useData.js';
import { DEFAULT_TERMS } from '../../utils/constants.js';
import { isoDay } from '../../utils/format.js';

export default function AgreementForm({ application: a, onClose }) {
  const { user } = useAuth();
  const start = a.move_in_date > isoDay() ? a.move_in_date : isoDay();
  const end = new Date(start + 'T00:00:00Z'); end.setUTCFullYear(end.getUTCFullYear() + 1);
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm({ defaultValues: {
    monthly_rent: a.property.monthly_rent, security_deposit: a.property.security_deposit, start_date: start, end_date: end.toISOString().slice(0, 10), terms: DEFAULT_TERMS } });
  const submit = async (v) => {
    const p = a.property;
    const row = { ...v, monthly_rent: Number(v.monthly_rent), security_deposit: Number(v.security_deposit), application_id: a.id, property_id: p.id, tenant_id: a.tenant_id, owner_id: user.id,
      tenant_name: a.full_name, owner_name: user.full_name, property_address: `${p.address}, ${p.area}, ${p.city}` };
    if (await act(() => api.insert('rental_agreements', row), 'Agreement created')) onClose();
  };
  return (
    <Modal title="Generate rental agreement" onClose={onClose} wide>
      <p className="mb-4 rounded-xl bg-slate-50 p-3 text-sm">Between <b>{user.full_name}</b> (owner) and <b>{a.full_name}</b> (tenant) for {a.property.title}.</p>
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-3 sm:grid-cols-2">
        <Field label="Monthly rent (৳)" error={errors.monthly_rent}><input className="input" type="number" {...register('monthly_rent', { required: 'Required', min: { value: 1, message: 'Must be positive' } })} /></Field>
        <Field label="Security deposit (৳)" error={errors.security_deposit}><input className="input" type="number" {...register('security_deposit', { required: 'Required', min: { value: 0, message: 'Cannot be negative' } })} /></Field>
        <Field label="Start date" error={errors.start_date}><input className="input" type="date" {...register('start_date', { required: 'Required' })} /></Field>
        <Field label="End date" error={errors.end_date}><input className="input" type="date" {...register('end_date', { required: 'Required', validate: (v) => v > getValues('start_date') || 'Must be after the start date' })} /></Field>
        <Field label="Rental terms and conditions" error={errors.terms} className="sm:col-span-2"><textarea className="input" rows={8} {...register('terms', { required: 'Required' })} /></Field>
        <button className="btn-accent sm:col-span-2" disabled={isSubmitting}>Create agreement</button>
      </form>
    </Modal>
  );
}
