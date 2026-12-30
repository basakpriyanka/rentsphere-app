import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import AuthShell from './AuthShell.jsx';
import { Field } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { act } from '../hooks/useData.js';

export function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  return (
    <AuthShell title="Forgot password" sub="We will email you a reset link">
      {sent ? <p className="text-sm">{api.isDemo ? 'Demo mode cannot send email. With Supabase connected, a reset link is sent to registered addresses.' : 'If that address is registered, a reset link is on its way.'}</p> : (
        <form noValidate onSubmit={handleSubmit((v) => act(async () => { await api.resetPassword(v.email); setSent(true); }))} className="space-y-4">
          <Field label="Email" error={errors.email}><input className="input" type="email" {...register('email', { required: 'Email is required' })} /></Field>
          <button className="btn-primary w-full" disabled={isSubmitting}>Send reset link</button>
        </form>
      )}
      <Link to="/login" className="mt-4 block text-center text-sm font-bold text-emerald-600">Back to login</Link>
    </AuthShell>
  );
}

export function ResetPassword() {
  const { user, clearRecovery } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  if (!user) return <AuthShell title="Reset password" sub="Open the link in your reset email to continue."><Link to="/forgot-password" className="btn-primary w-full">Request a link</Link></AuthShell>;
  const submit = async (v) => { if (await act(() => api.updatePassword(v.password), 'Password updated')) { clearRecovery(); navigate(`/${user.role}`); } };
  return (
    <AuthShell title="Set a new password" sub={user.email}>
      <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
        <Field label="New password" error={errors.password}><input className="input" type="password" autoComplete="new-password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' } })} /></Field>
        <button className="btn-primary w-full" disabled={isSubmitting}>Update password</button>
      </form>
    </AuthShell>
  );
}
