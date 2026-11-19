import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authClient } from '../site/auth-client';

export interface SessionUser {
	id: string;
	email: string;
	name: string;
	emailVerified: boolean;
	role?: string;
}

/**
 * - `checking`: the one session request hasn't answered yet (the app already works);
 * - `authenticated` / `anonymous`: the server answered;
 * - `offline`: no answer (no network, or the API isn't reachable) — the shop keeps working with
 *   the data on the phone and the status is re-checked when it comes back.
 */
export type SessionStatus = 'checking' | 'authenticated' | 'anonymous' | 'offline';

interface SessionState {
	status: SessionStatus;
	user: SessionUser | null;
	/** Asks the server again (after entering or leaving on the site's pages). */
	refresh: () => Promise<void>;
}

const Ctx = createContext<SessionState | null>(null);

/**
 * The session check when the app opens — never a wall in front of the shop: the screens render
 * immediately, and only the status changes when (and if) the server answers. Offline is a normal
 * state, not an error: the data lives on the phone.
 */
export function SessionGate({ children }: { children: ReactNode }) {
	const [status, setStatus] = useState<SessionStatus>('checking');
	const [user, setUser] = useState<SessionUser | null>(null);

	const refresh = useCallback(async () => {
		try {
			const { data, error } = await authClient.getSession();
			if (error || !data?.user) {
				setUser(null);
				setStatus('anonymous');
				return;
			}
			setUser({
				id: data.user.id,
				email: data.user.email,
				name: data.user.name,
				emailVerified: data.user.emailVerified ?? false,
				role: (data.user as { role?: string }).role,
			});
			setStatus('authenticated');
		} catch {
			// No answer: treat as offline and move on (never blocks the app).
			setUser(null);
			setStatus('offline');
		}
	}, []);

	useEffect(() => {
		void refresh();
		// Coming back online re-asks: the status must not stay «offline» forever.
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

/**
 * For components that may render outside the gate (the app's screens are also rendered by tests
 * and, one day, maybe by the site): no gate means «no session known», never a crash.
 */
export function useOptionalSession(): SessionState | null {
	return useContext(Ctx);
}
