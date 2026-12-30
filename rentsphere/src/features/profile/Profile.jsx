import { useForm } from 'react-hook-form';
import { Field, PageTitle } from '../../components/ui.jsx';
import { api } from '../../lib/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { act } from '../../hooks/useData.js';
import { PHONE_RULE } from '../../utils/constants.js';
import { label } from '../../utils/format.js';

export default function Profile() {
  const { user, refresh } = useAuth();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ defaultValues: { full_name: user.full_name, phone: user.phone } });
  const pw = useForm();
  return (
    <>
      <PageTitle title="Profile" sub={`${user.email} · ${label(user.role)}`} />
      <div className="grid gap-5 lg:grid-cols-2">
        <form noValidate className="card space-y-4 p-5" onSubmit={handleSubmit(async (v) => { await act(() => api.update('profiles', user.id, v), 'Profile saved'); refresh(); })}>
          <h2 className="font-bold">Your details</h2>
          <Field label="Full name" error={errors.full_name}><input className="input" {...register('full_name', { required: 'Required', minLength: { value: 2, message: 'Too short' } })} /></Field>
          <Field label="Phone number" error={errors.phone}><input className="input" {...register('phone', PHONE_RULE)} /></Field>
          <button className="btn-primary" disabled={isSubmitting}>Save changes</button>
        </form>
        <form noValidate className="card space-y-4 self-start p-5" onSubmit={pw.handleSubmit(async (v) => { if (await act(() => api.updatePassword(v.password), 'Password changed')) pw.reset(); })}>
          <h2 className="font-bold">Change password</h2>
          <Field label="New password" error={pw.formState.errors.password}><input className="input" type="password" autoComplete="new-password" {...pw.register('password', { required: 'Required', minLength: { value: 8, message: 'At least 8 characters' } })} /></Field>
          <button className="btn-ghost">Update password</button>
        </form>
      </div>
    </>
  );
}
