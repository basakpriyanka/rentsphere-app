import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export default function Logo({ light }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="RentSphere home">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-600 text-white"><Building2 size={19} /></span>
      <span className={`text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-navy-800'}`}>Rent<span className="text-emerald-500">Sphere</span></span>
    </Link>
  );
}
