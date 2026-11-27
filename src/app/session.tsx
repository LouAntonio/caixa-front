import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getSession, getStoredToken, type SessionUser } from '../data/auth';

export type SessionStatus = 'checking' | 'authenticated' | 'anonymous' | 'offline';

interface SessionState {
	status: SessionStatus;
	user: SessionUser | null;
	refresh: () => Promise<void>;
}

const Ctx = createContext<SessionState | null>(null);

export function SessionGate({ children }: { children: ReactNode }) {
	const [status, setStatus] = useState<SessionStatus>('checking');
	const [user, setUser] = useState<SessionUser | null>(null);

	const refresh = useCallback(async () => {
		const token = getStoredToken();
		if (!token) {
			setUser(null);
			setStatus('anonymous');
			return;
		}
		try {
			const u = await getSession();
			if (!u) {
				setUser(null);
				setStatus('anonymous');
				return;
			}
			setUser(u);
			setStatus('authenticated');
		} catch {
			setUser(null);
			setStatus('offline');
		}
	}, []);

	useEffect(() => {
		void refresh();
		const onOnline = () => void refresh();
		window.addEventListener('online', onOnline);
		return () => window.removeEventListener('online', onOnline);
	}, [refresh]);

	const value = useMemo(() => ({ status, user, refresh }), [status, user, refresh]);
	return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): SessionState {
	const v = useContext(Ctx);
	if (!v) throw new Error('useSession outside SessionGate');
	return v;
}

export function useOptionalSession(): SessionState | null {
	return useContext(Ctx);
}
