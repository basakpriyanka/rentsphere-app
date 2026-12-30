export const taka = (n) => '৳' + Number(n || 0).toLocaleString('en-IN');
export const fmtDate = (d) => d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const fmtMonth = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
export const fmtTime = (t) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
export const isoDay = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
export const label = (s = '') => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
