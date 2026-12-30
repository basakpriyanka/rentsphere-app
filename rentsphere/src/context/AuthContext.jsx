import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const refresh = useCallback(async () => {
    try { setUser(await api.getUser()); } catch { setUser(null); } finally { setLoading(false); }
  }, []);
  useEffect(() => {
    refresh();
    return api.onAuthChange((event) => { if (event === 'PASSWORD_RECOVERY') setRecovery(true); refresh(); });
  }, [refresh]);
  return <Ctx.Provider value={{ user, loading, refresh, recovery, clearRecovery: () => setRecovery(false) }}>{children}</Ctx.Provider>;
}
