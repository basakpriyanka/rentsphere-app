import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { act } from './useData.js';

export function useFavourites() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favs, setFavs] = useState([]);
  const load = useCallback(async () => setFavs(user?.role === 'tenant' ? await api.list('favourites') : []), [user?.id, user?.role]);
  useEffect(() => { load().catch(() => {}); }, [load]);
  const toggle = async (propertyId) => {
    if (!user) { toast('Log in as a tenant to save properties'); return navigate('/login'); }
    if (user.role !== 'tenant') return toast('Only tenant accounts can save properties');
    const f = favs.find((x) => x.property_id === propertyId);
    await act(() => (f ? api.remove('favourites', f.id) : api.insert('favourites', { tenant_id: user.id, property_id: propertyId })), f ? 'Removed from saved' : 'Saved');
    load();
  };
  return { favs, isFav: (id) => favs.some((f) => f.property_id === id), toggle, reload: load };
}
