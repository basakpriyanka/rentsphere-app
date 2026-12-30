import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { api } from '../lib/api.js';

export default function Footer() {
  return (
    <footer className="mt-20 bg-navy-900 text-slate-300">
      <div className="wrap grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2"><Logo light /><p className="mt-3 max-w-sm text-sm text-slate-400">Rental discovery, applications, visits, agreements and upkeep for tenants and property owners across Bangladesh.</p></div>
        <div className="text-sm"><h4 className="mb-3 font-bold text-white">Explore</h4>
          {[['/properties', 'All properties'], ['/properties?city=Dhaka', 'Rent in Dhaka'], ['/properties?city=Chattogram', 'Rent in Chattogram'], ['/properties?city=Sylhet', 'Rent in Sylhet']].map(([to, t]) => <Link key={to} to={to} className="block py-1 hover:text-white">{t}</Link>)}</div>
        <div className="text-sm"><h4 className="mb-3 font-bold text-white">Account</h4>
          {[['/register', 'Create account'], ['/login', 'Log in'], ['/forgot-password', 'Reset password']].map(([to, t]) => <Link key={to} to={to} className="block py-1 hover:text-white">{t}</Link>)}</div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} RentSphere · University software engineering project{api.isDemo && ' · All listings and people shown are fictitious demo data'}
      </div>
    </footer>
  );
}
