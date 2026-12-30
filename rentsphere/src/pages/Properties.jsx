import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';
import FilterPanel from '../components/FilterPanel.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { Load } from '../components/LoadingSpinner.jsx';
import { Empty, PageTitle } from '../components/ui.jsx';
import { fetchProperties, isPublic } from '../services/propertyService.js';
import { useData } from '../hooks/useData.js';
import { useFavourites } from '../hooks/useFavourites.js';
import { emptyFilters, filterProperties } from '../utils/filterProperties.js';

const PAGE = 6;
export default function Properties({ embedded }) {
  const [params] = useSearchParams();
  const fromUrl = () => ({ ...emptyFilters, ...Object.fromEntries([...params].filter(([k]) => k in emptyFilters && k !== 'facilities')) });
  const [filters, setFilters] = useState(fromUrl);
  const [page, setPage] = useState(1);
  const [show, setShow] = useState(false);
  const [seen, setSeen] = useState(params.toString());
  if (seen !== params.toString()) { setSeen(params.toString()); setFilters(fromUrl()); setPage(1); }
  const state = useData(() => fetchProperties());
  const { isFav, toggle } = useFavourites();
  const set = (patch) => { setFilters((f) => ({ ...f, ...patch })); setPage(1); };

  return (
    <div className={embedded ? '' : 'wrap py-8'}>
      <PageTitle title="Browse properties" sub="Verified rental listings in Bangladesh" />
      <div className="mb-5 flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1"><Search size={17} className="absolute left-3.5 top-3 text-slate-400" /><input className="input pl-10" placeholder="Search by title, area, city or road" aria-label="Search properties" value={filters.q} onChange={(e) => set({ q: e.target.value })} /></label>
        <select className="input sm:w-52" aria-label="Sort by" value={filters.sort} onChange={(e) => set({ sort: e.target.value })}>
          <option value="newest">Newest first</option><option value="rent_low">Rent: low to high</option><option value="rent_high">Rent: high to low</option><option value="size">Largest first</option>
        </select>
        <button className={`btn-ghost ${embedded ? '' : 'lg:hidden'}`} onClick={() => setShow(!show)} aria-expanded={show}><SlidersHorizontal size={16} />Filters</button>
      </div>
      <div className={embedded ? '' : 'lg:grid lg:grid-cols-[250px_1fr] lg:gap-6'}>
        <div className={`mb-5 ${show ? '' : 'hidden'} ${embedded ? '' : 'lg:block'}`}><FilterPanel filters={filters} set={set} reset={() => set(emptyFilters)} /></div>
        <Load state={state}>{(all) => {
          const list = filterProperties(all.filter(isPublic), filters);
          const pages = Math.max(1, Math.ceil(list.length / PAGE));
          const current = Math.min(page, pages);
          return (
            <div>
              <p className="mb-3 text-sm text-slate-500" aria-live="polite">{list.length} {list.length === 1 ? 'property' : 'properties'} found</p>
              {!list.length && <Empty title="No properties match" text="Try a wider rent range or remove some filters."><button className="btn-primary" onClick={() => set(emptyFilters)}>Clear filters</button></Empty>}
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.slice((current - 1) * PAGE, current * PAGE).map((p) => <PropertyCard key={p.id} p={p} saved={isFav(p.id)} onToggleFav={toggle} />)}</div>
              {pages > 1 && (
                <nav className="mt-8 flex justify-center gap-1.5" aria-label="Pagination">
                  <button className="btn-ghost btn-sm" disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Previous page"><ChevronLeft size={16} /></button>
                  {Array.from({ length: pages }, (_, i) => <button key={i} className={`btn-sm ${current === i + 1 ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setPage(i + 1)}>{i + 1}</button>)}
                  <button className="btn-ghost btn-sm" disabled={current === pages} onClick={() => setPage(current + 1)} aria-label="Next page"><ChevronRight size={16} /></button>
                </nav>
              )}
            </div>
          );
        }}</Load>
      </div>
    </div>
  );
}
