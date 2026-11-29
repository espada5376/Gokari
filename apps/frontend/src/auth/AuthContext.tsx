import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { toast } from 'sonner';
import { api, setCsrfToken, UNAUTHENTICATED_EVENT } from '../lib/api';
import type { SessionInfo } from '../lib/types';

interface AuthValue {
  session: SessionInfo | undefined;
  loading: boolean;
  setSession: (session: SessionInfo) => void;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);
const KEY = ['auth', 'me'];

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: KEY,
    queryFn: ({ signal }) => api.get<SessionInfo>('/auth/me', signal),
    staleTime: Infinity,
    retry: false,
  });

  useEffect(() => {
    setCsrfToken(query.data?.csrfToken);
  }, [query.data?.csrfToken]);

  const setSession = useCallback(
    (session: SessionInfo) => {
      setCsrfToken(session.csrfToken);
      queryClient.setQueryData(KEY, session);
    },
    [queryClient],
  );

  // Session expirée détectée par n'importe quelle requête : retour à l'authentification (3.6.4).
  useEffect(() => {
    const handler = (event: Event) => {
      const code = (event as CustomEvent<string>).detail;
      queryClient.clear();
      queryClient.setQueryData(KEY, {
        authenticated: false,
        sessionExpired: code === 'SESSION_EXPIRED',
      });
    };
    window.addEventListener(UNAUTHENTICATED_EVENT, handler);
    return () => window.removeEventListener(UNAUTHENTICATED_EVENT, handler);
  }, [queryClient]);

  const value = useMemo<AuthValue>(
    () => ({
      session: query.data,
      loading: query.isLoading,
      setSession,
      refresh: async () => {
        await queryClient.invalidateQueries({ queryKey: KEY });
      },
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } catch (error) {
          toast.error(error instanceof Error ? error.message : 'La déconnexion a échoué.');
          return;
        }
        queryClient.clear();
        setSession({ authenticated: false });
      },
    }),
    [query.data, query.isLoading, queryClient, setSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
}

export function useIsAdmin(): boolean {
  return useAuth().session?.user?.role === 'ADMIN';
}
