import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Building, KeyRound, MailCheck } from 'lucide-react';
import AuthShell from './AuthShell.jsx';
import { Field } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { act } from '../hooks/useData.js';
import { PHONE_RULE } from '../utils/constants.js';

export default function Register() {
  const { user, refresh } = useAuth();
  const [params] = useSearchParams();
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm({ defaultValues: { role: params.get('role') === 'owner' ? 'owner' : 'tenant' } });
  if (user) return <Navigate to={`/${user.role}`} replace />;
  if (sent) return <AuthShell title="Check your email" sub="We sent a confirmation link. Open it, then log in."><MailCheck className="text-emerald-600" size={40} /><Link to="/login" className="btn-primary mt-5 w-full">Go to login</Link></AuthShell>;
  const submit = (v) => act(async () => { const r = await api.signUp(v); if (r.needsConfirmation) setSent(true); else await refresh(); });
  const role = watch('role');
  return (
    <AuthShell title="Create your account" sub={api.isDemo ? 'Demo mode: please do not use a real password.' : 'Join RentSphere as a tenant or an owner'}>
      <form noValidate onSubmit={handleSubmit(submit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Account type">
          {[['tenant', 'Tenant', KeyRound], ['owner', 'Owner', Building]].map(([v, t, Icon]) => (
            <label key={v} className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-bold ${role === v ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-slate-200'}`}>
              <input type="radio" value={v} className="sr-only" {...register('role')} /><Icon size={17} />{t}
            </label>
          ))}
        </div>
        <Field label="Full name" error={errors.full_name}><input className="input" autoComplete="name" {...register('full_name', { required: 'Full name is required', minLength: { value: 2, message: 'Too short' } })} /></Field>
        <Field label="Email" error={errors.email}><input className="input" type="email" autoComplete="email" {...register('email', { required: 'Email is required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' } })} /></Field>
        <Field label="Phone number" error={errors.phone}><input className="input" type="tel" placeholder="01712345678" {...register('phone', PHONE_RULE)} /></Field>
        <Field label="Password" error={errors.password} hint="At least 8 characters with a letter and a number"><input className="input" type="password" autoComplete="new-password" {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'At least 8 characters' }, pattern: { value: /(?=.*[A-Za-z])(?=.*\d)/, message: 'Include a letter and a number' } })} /></Field>
        <button className="btn-accent w-full" disabled={isSubmitting}>Create account</button>
      </form>
      <p className="mt-4 text-center text-sm">Already registered? <Link to="/login" className="font-bold text-emerald-600">Log in</Link></p>
    </AuthShell>
  );
}
