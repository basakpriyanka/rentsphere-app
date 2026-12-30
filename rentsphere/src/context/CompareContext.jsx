import { createContext, useContext, useState } from 'react';
import toast from 'react-hot-toast';

const Ctx = createContext(null);
export const useCompare = () => useContext(Ctx);
export function CompareProvider({ children }) {
  const [ids, setIds] = useState([]);
  const toggle = (id) => {
    if (!ids.includes(id) && ids.length === 3) return toast.error('You can compare up to 3 properties');
    setIds(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
  };
  return <Ctx.Provider value={{ ids, toggle, clear: () => setIds([]) }}>{children}</Ctx.Provider>;
}
