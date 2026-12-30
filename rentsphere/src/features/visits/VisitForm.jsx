import { useForm } from 'react-hook-form';
import Modal from '../../components/Modal.jsx';
import { Field } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { act } from '../../hooks/useData.js';
import { isoDay } from '../../utils/format.js';

export default function VisitForm({ property, onClose }) {
  const { user } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const submit = async (v) => { if (await act(() => api.insert('visit_requests', { ...v, property_id: property.id, tenant_id: user.id }), 'Visit requested')) onClose(); };
  return (
    <Modal title="Request a visit" onClose={onClose}>
      <form noValidate onSubmit={handleSubmit(submit)} className="grid gap-3 sm:grid-cols-2">
        <Field label="Preferred date" error={errors.preferred_date}><input className="input" type="date" min={isoDay()} {...register('preferred_date', { required: 'Required', validate: (v) => v >= isoDay() || 'Cannot be in the past' })} /></Field>
        <Field label="Preferred time" error={errors.preferred_time}><input className="input" type="time" {...register('preferred_time', { required: 'Required' })} /></Field>
        <Field label="Message (optional)" className="sm:col-span-2"><textarea className="input" rows={3} maxLength={500} {...register('message')} /></Field>
        <button className="btn-accent sm:col-span-2" disabled={isSubmitting}>Send request</button>
      </form>
    </Modal>
  );
}
