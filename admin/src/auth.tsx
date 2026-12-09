import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { auth, http } from './api/client';

interface AuthState { email: string | null; ready: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void }
const AuthContext = createContext<AuthState>(null!);
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => { auth.set(null); setEmail(null); }, []);

  useEffect(() => {
    auth.onExpired = logout;
    if (!auth.token) { setReady(true); return; }
    http.get<{ email: string }>('/api/auth/me').then((me) => setEmail(me.email)).catch(() => auth.set(null)).finally(() => setReady(true));
  }, [logout]);

  const login = useCallback(async (e: string, password: string) => {
    const result = await http.post<{ token: string; email: string }>('/api/auth/login', { email: e, password });
    auth.set(result.token);
    setEmail(result.email);
  }, []);

  return <AuthContext.Provider value={{ email, ready, login, logout }}>{children}</AuthContext.Provider>;
}
