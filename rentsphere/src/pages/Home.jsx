import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CalendarCheck, FileText, Search, Send, ShieldCheck, Wrench, Wallet } from 'lucide-react';
import SearchBar from '../components/SearchBar.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { Load } from '../components/LoadingSpinner.jsx';
import { fetchProperties, isPublic } from '../services/propertyService.js';
import { useData } from '../hooks/useData.js';
import { useFavourites } from '../hooks/useFavourites.js';
import { cityArt, heroArt } from '../utils/art.js';

const Heading = ({ title, sub }) => <div className="mb-8"><h2 className="text-2xl font-extrabold sm:text-3xl">{title}</h2><p className="mt-2 text-slate-500">{sub}</p></div>;

export default function Home() {
  const state = useData(() => fetchProperties());
  const { isFav, toggle } = useFavourites();
  return (
    <>
      <section className="relative overflow-hidden bg-navy-800">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="wrap relative grid items-center gap-10 pb-28 pt-14 lg:grid-cols-2 lg:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-emerald-300"><BadgeCheck size={14} />Admin-verified listings across Bangladesh</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight text-white sm:text-5xl">Find Your Perfect Home, <span className="text-emerald-400">Manage Your Rental Journey.</span></h1>
            <p className="mt-5 max-w-lg text-slate-300">From Dhanmondi to Zindabazar: discover a home, book a visit, apply online and keep your agreement, rent records and repairs in one place.</p>
          </div>
          <img alt="" className="hidden aspect-[8/5] w-full rounded-3xl object-cover shadow-2xl lg:block" src={heroArt} />
        </div>
      </section>
      <div className="wrap relative -mt-14"><SearchBar /></div>

      <section className="wrap mt-16">
        <div className="flex flex-wrap items-end justify-between"><Heading title="Featured properties" sub="Freshly listed and ready to move in" /><Link to="/properties" className="mb-8 flex items-center gap-1 text-sm font-bold text-emerald-600">View all <ArrowRight size={16} /></Link></div>
        <Load state={state}>{(list) => <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.filter((p) => isPublic(p) && p.availability === 'available').slice(0, 6).map((p) => <PropertyCard key={p.id} p={p} saved={isFav(p.id)} onToggleFav={toggle} />)}</div>}</Load>
      </section>

      <section className="wrap mt-20">
        <Heading title="Popular locations" sub="Explore rentals by city" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna', 'Mymensingh'].map((c) => {
            const n = (state.data || []).filter((p) => isPublic(p) && p.city === c).length;
            return (
              <Link key={c} to={`/properties?city=${c}`} className="group relative overflow-hidden rounded-2xl">
                <img src={cityArt(c)} alt="" className="aspect-[8/5] w-full object-cover transition group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-navy-900/90 via-navy-900/20" />
                <span className="absolute bottom-3 left-4 text-white"><b className="block text-lg">{c}</b><span className="text-xs text-slate-200">{n} {n === 1 ? 'property' : 'properties'}</span></span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="wrap mt-20">
        <Heading title="How RentSphere works" sub="Four steps from searching to settled" />
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[[Search, 'Discover', 'Filter by rent, area, rooms and facilities, then compare your shortlist.'], [CalendarCheck, 'Visit', 'Pick a date and time. The owner accepts or suggests another slot.'],
            [Send, 'Apply', 'Send one application and follow its status from pending to approved.'], [FileText, 'Move in', 'Get your agreement as a PDF and track rent and repairs.']].map(([Icon, t, d], i) => (
            <li key={t} className="card p-5"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-600"><Icon size={20} /></span><h3 className="mt-4 font-bold">{i + 1}. {t}</h3><p className="mt-1 text-sm text-slate-500">{d}</p></li>
          ))}
        </ol>
      </section>

      <section className="wrap mt-20 grid gap-5 md:grid-cols-3">
        {[[ShieldCheck, 'Verified and protected', 'Listings are reviewed by an administrator, and each account sees only its own records.'], [Wallet, 'Clear rent records', 'Owners record bKash, Nagad, bank or cash payments that tenants can check.'], [Wrench, 'Repairs that get tracked', 'Report plumbing or electrical faults with a photo and follow them to resolved.']].map(([Icon, t, d]) => (
          <div key={t} className="card p-6"><Icon className="text-navy-600" /><h3 className="mt-3 font-bold">{t}</h3><p className="mt-1 text-sm text-slate-500">{d}</p></div>
        ))}
      </section>

      <section className="wrap mt-20">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-emerald-700 p-8 text-white md:flex-row md:items-center md:p-12">
          <div><h2 className="text-2xl font-extrabold text-white">Have a property to rent out?</h2><p className="mt-2 text-emerald-100">List it, review applicants and manage tenants from one dashboard.</p></div>
          <Link to="/register?role=owner" className="btn bg-white text-emerald-800 hover:bg-emerald-50">List your property <ArrowRight size={16} /></Link>
        </div>
      </section>
    </>
  );
}
