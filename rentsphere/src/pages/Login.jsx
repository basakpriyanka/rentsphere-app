import { useForm } from 'react-hook-form';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { LogIn, RotateCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import AuthShell from './AuthShell.jsx';
import { Field } from '../components/ui.jsx';
import { api } from '../lib/api.js';
import { DEMO_PASSWORD } from '../lib/demo/seed.js';
import { useAuth } from '../context/AuthContext.jsx';
import { act } from '../hooks/useData.js';

export default function Login() {
  const { user, refresh } = useAuth();
  const from = useLocation().state?.from;
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  if (user) return <Navigate to={from && (from.startsWith('/properties') || from.startsWith(`/${user.role}`)) ? from : `/${user.role}`} replace />;
  const login = (email, password) => act(async () => { await api.signIn(email, password); await refresh(); }, 'Welcome back');
  return (
    <AuthShell title="Log in" sub="Access your RentSphere dashboard">
      <form noValidate onSubmit={handleSubmit((v) => login(v.email, v.password))} className="space-y-4">
        <Field label="Email" error={errors.email}><input className="input" type="email" autoComplete="email" {...register('email', { required: 'Email is required' })} /></Field>
        <Field label="Password" error={errors.password}><input className="input" type="password" autoComplete="current-password" {...register('password', { required: 'Password is required' })} /></Field>
        <div className="text-right"><Link to="/forgot-password" className="text-xs font-semibold text-emerald-600">Forgot password?</Link></div>
        <button className="btn-primary w-full" disabled={isSubmitting}><LogIn size={16} />Log in</button>
      </form>
      <p className="mt-4 text-center text-sm">New here? <Link to="/register" className="font-bold text-emerald-600">Create an account</Link></p>
      {api.isDemo && (
        <div className="mt-6 rounded-xl border border-dashed border-emerald-300 bg-emerald-50/60 p-4">
          <p className="text-xs font-bold text-emerald-800">Demo accounts — one click to enter</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {[['Tenant', 'tenant'], ['Owner', 'owner'], ['Admin', 'admin']].map(([t, m]) => <button key={t} className="btn-ghost btn-sm" onClick={() => login(`${m}@rentsphere.demo`, DEMO_PASSWORD)}>{t}</button>)}
          </div>
          <p className="mt-2 text-xs text-slate-500">Password for all: <code>{DEMO_PASSWORD}</code>. Data stays in this browser only.</p>
          <button className="mt-2 flex items-center gap-1 text-xs font-semibold text-slate-500" onClick={() => { api.reset(); toast.success('Demo data reset'); }}><RotateCcw size={12} />Reset demo data</button>
        </div>
      )}
    </AuthShell>
  );
}
