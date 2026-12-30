import { supabase, createSupabaseApi } from './supabase.js';
import { createDemoApi } from './demo/db.js';

// Supabase when configured in .env, otherwise the browser-only demo.
export const api = supabase ? createSupabaseApi(supabase) : createDemoApi();
