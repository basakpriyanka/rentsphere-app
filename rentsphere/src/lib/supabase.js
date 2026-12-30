import { createClient } from '@supabase/supabase-js';

// Only the public anon key belongs here. Never put the service-role key in frontend code.
const url = import.meta.env?.VITE_SUPABASE_URL;
const key = import.meta.env?.VITE_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;

const unwrap = ({ data, error }) => {
  if (!error) return data;
  if (error.code === '23505') throw new Error('This record already exists (duplicate).');
  if (error.code === '42501') throw new Error('You do not have permission to do that.');
  throw new Error(error.message);
};

export function createSupabaseApi(sb) {
  return {
    isDemo: false,
    async getUser() {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) return null;
      const p = unwrap(await sb.from('profiles').select('*').eq('id', session.user.id).single());
      if (!p.is_active) { await sb.auth.signOut(); return null; }
      return p;
    },
    onAuthChange(f) {
      // Deferred so Supabase's auth lock is released before we query.
      const { data } = sb.auth.onAuthStateChange((event) => setTimeout(() => f(event), 0));
      return () => data.subscription.unsubscribe();
    },
    async signIn(email, password) {
      const { user } = unwrap(await sb.auth.signInWithPassword({ email, password }));
      const p = unwrap(await sb.from('profiles').select('is_active').eq('id', user.id).single());
      if (!p.is_active) { await sb.auth.signOut(); throw new Error('This account has been deactivated'); }
    },
    async signUp({ full_name, email, password, phone, role }) {
      const d = unwrap(await sb.auth.signUp({ email, password, options: { data: { full_name, phone, role }, emailRedirectTo: location.origin } }));
      return { needsConfirmation: !d.session };
    },
    async signOut() { unwrap(await sb.auth.signOut()); },
    async resetPassword(email) { unwrap(await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/reset-password` })); },
    async updatePassword(password) { unwrap(await sb.auth.updateUser({ password })); },
    async list(table, { eq = {}, order } = {}) {
      let q = sb.from(table).select('*').match(eq);
      if (order) q = q.order(order[0], { ascending: order[1] });
      return unwrap(await q);
    },
    async insert(table, row) { return unwrap(await sb.from(table).insert(row).select().single()); },
    async update(table, id, patch) { return unwrap(await sb.from(table).update(patch).eq('id', id).select().single()); },
    async remove(table, id) {
      const rows = unwrap(await sb.from(table).delete().eq('id', id).select('id'));
      if (!rows.length) throw new Error('You do not have permission to do that.');
    },
    async rpc(name, args) { return unwrap(await sb.rpc(name, args)); },
    async upload(bucket, file) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error('Use a JPG, PNG or WebP image under 5 MB');
      const { data: { user } } = await sb.auth.getUser();
      const path = `${user.id}/${crypto.randomUUID()}.${file.type.split('/')[1]}`;
      unwrap(await sb.storage.from(bucket).upload(path, file));
      return { path, url: bucket === 'property-images' ? sb.storage.from(bucket).getPublicUrl(path).data.publicUrl : null };
    },
    async fileUrl(bucket, path) { return unwrap(await sb.storage.from(bucket).createSignedUrl(path, 300)).signedUrl; },
  };
}
