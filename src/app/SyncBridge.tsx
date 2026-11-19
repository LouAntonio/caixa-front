import { useEffect } from 'react';
import { useApp } from './context';
import { useOptionalSession } from './session';
import { syncEngine } from '../data/sync/engine';

/**
 * The link between the session and the sync engine: while a signed-in account looks at the real
 * shop (never the demo), the phone keeps the server's copy of the shop in step. Signing out, or
 * switching to the demonstration, just stops the watching — the queue stays on the phone.
 */
export function SyncBridge() {
	const session = useOptionalSession();
	const { mode, store } = useApp();
	const status = session?.status;

	useEffect(() => {
		if (status === 'authenticated' && mode === 'store') void syncEngine.start(store.db);
		else syncEngine.stop();
		return () => syncEngine.stop();
	}, [status, mode, store]);

	return null;
}
