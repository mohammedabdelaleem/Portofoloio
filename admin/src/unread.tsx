import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { http } from './api/client';
import type { Dashboard } from './api/types';

const UnreadContext = createContext<{ count: number; refresh: () => void }>({ count: 0, refresh: () => {} });
// eslint-disable-next-line react-refresh/only-export-components
export const useUnread = () => useContext(UnreadContext).count;
// eslint-disable-next-line react-refresh/only-export-components
export const useRefreshUnread = () => useContext(UnreadContext).refresh;

export function UnreadProvider({ children }: { children: ReactNode }) {
  const [count, setCount] = useState(0);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    http.get<Dashboard>('/api/admin/dashboard').then((d) => setCount(d.unreadMessages)).catch(() => {});
  }, [tick]);
  return <UnreadContext.Provider value={{ count, refresh: () => setTick((t) => t + 1) }}>{children}</UnreadContext.Provider>;
}
