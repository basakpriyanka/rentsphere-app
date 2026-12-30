export const emptyFilters = { q: '', city: '', type: '', min: '', max: '', beds: '', baths: '', furnishing: '', facilities: [], sort: 'newest' };

export function filterProperties(list, f) {
  const q = f.q.trim().toLowerCase();
  const out = list.filter((p) =>
    (!q || `${p.title} ${p.area} ${p.city} ${p.address}`.toLowerCase().includes(q)) &&
    (!f.city || p.city === f.city) &&
    (!f.type || p.property_type === f.type) &&
    (!f.min || Number(p.monthly_rent) >= Number(f.min)) &&
    (!f.max || Number(p.monthly_rent) <= Number(f.max)) &&
    (!f.beds || p.bedrooms >= Number(f.beds)) &&
    (!f.baths || p.bathrooms >= Number(f.baths)) &&
    (!f.furnishing || p.furnishing === f.furnishing) &&
    f.facilities.every((x) => p.facilities.includes(x)));
  const by = {
    newest: (a, b) => b.created_at.localeCompare(a.created_at),
    rent_low: (a, b) => a.monthly_rent - b.monthly_rent,
    rent_high: (a, b) => b.monthly_rent - a.monthly_rent,
    size: (a, b) => b.size_sqft - a.size_sqft,
  }[f.sort];
  return out.sort(by);
}
