import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';

export function useData(loader, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const reload = useCallback(async () => {
    try { setState({ data: await loader(), loading: false, error: '' }); }
    catch (e) { setState({ data: null, loading: false, error: e.message }); }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}

/** Run a write, toast the outcome, and report success. */
export async function act(fn, message) {
  try { await fn(); if (message) toast.success(message); return true; }
  catch (e) { toast.error(e.message || 'Something went wrong'); return false; }
}
