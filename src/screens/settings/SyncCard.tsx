import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useApp } from '../../app/context';
import { useOptionalSession } from '../../app/session';
import { subscribeSync, syncEngine, type SyncState } from '../../data/sync/engine';
import { t } from '../../i18n/pt-AO';
import { formatDateTime } from '../../lib/dates';
import { Button, Card } from '../../ui/kit';
import { ICON, LineIcon } from '../../ui/icons';

const s = () => t.sync;

/** The engine's state, as the card sees it (subscribed while mounted). */
function useSyncState(): SyncState {
	const [state, setState] = useState<SyncState>(() => syncEngine.getState());
	useEffect(() => subscribeSync(setState), []);
	return state;
}

/** The dot beside the status: green when everything is up, amber while it waits. */
function Dot({ phase }: { phase: SyncState['phase'] }) {
	const colour =
		phase === 'ok' ? 'bg-brand-600' : phase === 'error' ? 'bg-red-500' : phase === 'syncing' ? 'bg-amber-400' : 'bg-slate-400';
	return <span className={`inline-block h-2.5 w-2.5 rounded-full ${colour}`} aria-hidden="true" />;
}

/**
 * «Sincronização» on «Mais»: whether this phone is in step with the shop's other phones, how many
 * changes wait for the network, and the way in or out of the account. Never in the demonstration —
 * the demo is local and stays local.
 */
export function SyncCard() {
	const { mode, store } = useApp();
	const session = useOptionalSession();
	const state = useSyncState();
	// Live: the number grows with each queued change and drops when the server takes them.
	const pending = useLiveQuery(() => store.db.changes.count(), [store], 0);
	const [busy, setBusy] = useState(false);
	if (mode === 'demo') return null;

	const tr = s();

	async function syncNow() {
		setBusy(true);
		try {
			await syncEngine.syncNow();
		} finally {
			setBusy(false);
		}
	}

	async function signOut() {
		try {
			await fetch(`${import.meta.env.BASE_URL}api/auth/sign-out`, { method: 'POST' });
		} finally {
			window.location.reload();
		}
	}

	const signedIn = session?.status === 'authenticated';
	const statusLine = !signedIn
		? tr.off
		: state.phase === 'syncing'
			? tr.syncing
			: state.phase === 'ok'
				? pending > 0
					? tr.pending(pending)
					: tr.ok
				: state.phase === 'offline'
					? tr.offline
					: state.phase === 'error'
						? tr.error
						: tr.waiting;

	return (
		<Card className="space-y-2">
			<h3 className="flex items-center gap-2 text-lg font-bold">
				<LineIcon d={ICON.sync} className="h-5 w-5 text-brand-700" />
				{tr.title}
			</h3>
			<p className="text-sm text-slate-600">{tr.hint}</p>

			<p className="flex items-center gap-2 text-sm font-semibold text-slate-800" role="status">
				<Dot phase={signedIn ? state.phase : 'off'} />
				{statusLine}
			</p>
			{signedIn && state.phase === 'error' && state.message && (
				<p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{state.message}</p>
			)}
			{signedIn && (
				<p className="text-sm text-slate-600">
					{tr.last} {state.lastSyncAt ? formatDateTime(state.lastSyncAt) : tr.never}
				</p>
			)}

			{signedIn ? (
				<>
					<Button variant="secondary" disabled={busy || state.phase === 'syncing'} onClick={syncNow}>
						{busy || state.phase === 'syncing' ? tr.syncing : tr.now}
					</Button>
					<p className="break-all text-sm text-slate-600">
						{tr.signedInAs} {session.user?.email}
					</p>
					<Button variant="secondary" onClick={signOut}>
						{tr.signOut}
					</Button>
				</>
			) : (
				<Button variant="secondary" onClick={() => window.location.assign(`${import.meta.env.BASE_URL}entrar`)}>
					{tr.signIn}
				</Button>
			)}
		</Card>
	);
}
