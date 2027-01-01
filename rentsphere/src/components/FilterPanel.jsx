import { CITIES, FACILITIES, FURNISHING, PROPERTY_TYPES } from '../utils/constants.js';
import { Field } from './ui.jsx';

export default function FilterPanel({ filters, set, reset }) {
  const sel = (k, title, options, any = 'Any', suffix = '') => (
    <Field label={title}><select className="input" value={filters[k]} onChange={(e) => set({ [k]: e.target.value })}><option value="">{any}</option>{options.map((o) => <option key={o} value={o}>{o}{suffix}</option>)}</select></Field>
  );
  return (
    <div className="card space-y-4 p-4">
      <div className="flex items-center justify-between"><h3 className="font-bold">Filters</h3><button className="text-xs font-semibold text-emerald-600" onClick={reset}>Clear all</button></div>
      {sel('city', 'City', CITIES)}
      <div className="grid grid-cols-2 gap-2">
        {[['min', 'Min rent ৳'], ['max', 'Max rent ৳']].map(([k, t]) => <Field key={k} label={t}><input className="input" type="number" min="0" step="1000" placeholder={k === 'min' ? 'e.g. 10000' : 'e.g. 25000'} value={filters[k]} onChange={(e) => set({ [k]: e.target.value })} /></Field>)}
      </div>
      {sel('type', 'Property type', PROPERTY_TYPES)}
      <div className="grid grid-cols-2 gap-2">{sel('beds', 'Bedrooms', [1, 2, 3, 4], 'Any', '+')}{sel('baths', 'Bathrooms', [1, 2, 3, 4], 'Any', '+')}</div>
      {sel('furnishing', 'Furnishing', FURNISHING)}
      <fieldset><legend className="mb-2 text-xs font-semibold text-slate-600">Facilities</legend>
        <div className="grid grid-cols-2 gap-x-2 gap-y-2 lg:grid-cols-1">
          {FACILITIES.map((x) => (
            <label key={x} className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-emerald-600" checked={filters.facilities.includes(x)}
              onChange={(e) => set({ facilities: e.target.checked ? [...filters.facilities, x] : filters.facilities.filter((y) => y !== x) })} />{x}</label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
