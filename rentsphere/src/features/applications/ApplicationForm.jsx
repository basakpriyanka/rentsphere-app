import { useForm } from 'react-hook-form';
import Modal from '../../components/Modal.jsx';
import { Field } from '../../components/ui.jsx';
import { submitApplication } from '../../services/applicationService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { act } from '../../hooks/useData.js';
import { PHONE_RULE } from '../../utils/constants.js';
import { isoDay } from '../../utils/format.js';

export default function ApplicationForm({ property, onClose }) {
  const { user } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { full_name: user.full_name, phone: user.phone, occupants: 1 } });
  const submit = async (v) => {
    if (await act(() => submitApplication({ ...v, occupants: Number(v.occupants), property_id: property.id, tenant_id: user.id }), 'Application submitted')) onClose();
  };
  return (
    <Modal title="Apply for rental" onClose={onClose}>
      <p className="-mt-2 mb-4 text-sm text-slate-500">{property.title}</p>
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-3 sm:grid-cols-2">
        <Field label="Full name" error={errors.full_name}><input className="input" {...register('full_name', { required: 'Required' })} /></Field>
        <Field label="Phone number" error={errors.phone}><input className="input" {...register('phone', PHONE_RULE)} /></Field>
        <Field label="Occupation" error={errors.occupation}><input className="input" {...register('occupation', { required: 'Required' })} /></Field>
        <Field label="Number of occupants" error={errors.occupants}><input className="input" type="number" {...register('occupants', { required: 'Required', min: { value: 1, message: 'At least 1' }, max: { value: 20, message: 'At most 20' } })} /></Field>
        <Field label="Expected move-in date" error={errors.move_in_date} className="sm:col-span-2"><input className="input" type="date" min={isoDay()} {...register('move_in_date', { required: 'Required', validate: (v) => v >= isoDay() || 'Cannot be in the past' })} /></Field>
        <Field label="Additional message (optional)" className="sm:col-span-2"><textarea className="input" rows={3} maxLength={1000} {...register('message')} /></Field>
        <button className="btn-accent sm:col-span-2" disabled={isSubmitting}>Submit application</button>
      </form>
    </Modal>
  );
}
