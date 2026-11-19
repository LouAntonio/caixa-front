import { CaixaDB } from '../db';
import { uuid } from '../../lib/ids';
import { SETTINGS_ID } from '../repos/shared';
import { isOfflineError, syncApi } from './api';
import { acknowledge, applyBatch, buildBatch, pendingChanges, snapshotBatch, startTracking } from './batch';

/**
 * Keeping this phone's shop in step with the server (docs/SINCRONIZACAO.md, now with a server):
 * the queue goes out, what the other phones changed comes in and is joined by `applyBatch`.
 *
 * The rules that matter here:
 * - **the shop always works first**: a failed sync is a state, never a block — the data stays on
 *   the phone and the next attempt (or the «Sincronizar agora» button) picks the queue up;
 * - **the first run migrates the shop**: tracking starts, the server's copy arrives first (a new
 *   phone joins an existing shop), then everything this phone holds goes up once;
 * - **the demo never syncs** (the caller only starts the engine in store mode).
 */

/** What the «Sincronização» card shows. */
export type SyncPhase = 'off' | 'waiting' | 'syncing' | 'ok' | 'offline' | 'error';

export interface SyncState {
	phase: SyncPhase;
	/** Changes on the phone waiting for the server. */
	pending: number;
	/** When the server last took anything from the shop (server's clock). */
	lastSyncAt: string | null;
	/** The server's message, when there is one to show. */
	message: string | null;
}

const SHOP_KEY = 'caixa.shopId';
const cursorKey = (shopId: string) => `caixa.sync.cursor.${shopId}`;

const readShopId = (): string | null => {
	try {
		return localStorage.getItem(SHOP_KEY);
	} catch {
		return null;
	}
};

const writeShopId = (id: string) => {
	try {
		localStorage.setItem(SHOP_KEY, id);
	} catch {
		/* private mode: the shop id is asked for again next time */
	}
};

const readCursor = (shopId: string): string | null => {
	try {
		return localStorage.getItem(cursorKey(shopId));
	} catch {
		return null;
	}
};

const writeCursor = (shopId: string, cursor: string) => {
	try {
		localStorage.setItem(cursorKey(shopId), cursor);
	} catch {
		/* the next pull simply starts from where the server says */
	}
};

/** This phone's id, created once (same key the Store uses for its audit trail). */
async function ensureDeviceId(db: CaixaDB): Promise<string> {
	const row = await db.meta.get('deviceId');
	if (typeof row?.value === 'string') return row.value;
	const id = uuid();
	await db.meta.put({ key: 'deviceId', value: id });
	return id;
}

/** The shop on the server, created the first time from what the app already knows about the shop. */
async function ensureShop(db: CaixaDB): Promise<string> {
	const existing = readShopId();
	if (existing) return existing;
	const settings = await db.settings.get(SETTINGS_ID);
	const shop = await syncApi.createShop({
		name: settings?.storeName?.trim() || 'Loja',
		...(settings?.phone ? { phone: settings.phone } : {}),
		...(settings?.nif ? { nif: settings.nif } : {}),
		...(settings?.businessTypes?.length ? { businessTypes: settings.businessTypes } : {}),
	});
	writeShopId(shop.id);
	return shop.id;
}

const CHUNK = 500; // the queue's page size (pendingChanges' default)

class SyncEngine {
	private state: SyncState = { phase: 'off', pending: 0, lastSyncAt: null, message: null };
	private listeners = new Set<(s: SyncState) => void>();
	private db: CaixaDB | null = null;
	private timer: ReturnType<typeof setInterval> | null = null;
	private running = false;

	getState = (): SyncState => this.state;

	/** Subscribes to the state (the card re-renders on each change). */
	subscribe = (fn: (s: SyncState) => void): (() => void) => {
		this.listeners.add(fn);
		return () => this.listeners.delete(fn);
	};

	private set(patch: Partial<SyncState>) {
		this.state = { ...this.state, ...patch };
		for (const fn of this.listeners) fn(this.state);
	}

	/** Starts watching a store-mode database: tracking on immediately, a sync now and every minute. */
	async start(db: CaixaDB): Promise<void> {
		const same = this.db === db;
		this.db = db;
		window.addEventListener('online', this.onOnline);
		// Queue from now on, even before the first answer: an offline edit after signing in is queued.
		try {
			await startTracking(db); // the demo never syncs; store mode is the caller's guarantee
		} catch {
			/* ignore */
		}
		if (!same) {
			this.set({ phase: 'waiting', message: null, pending: 0 });
			if (this.timer) clearInterval(this.timer);
			this.timer = setInterval(() => void this.run(), 60_000);
		}
		return this.run();
	}

	/** Stops watching (sign-out, demo mode). The queue stays on the phone for the next sign-in. */
	stop() {
		this.db = null;
		window.removeEventListener('online', this.onOnline);
		if (this.timer) clearInterval(this.timer);
		this.timer = null;
		this.set({ phase: 'off', pending: 0, message: null });
	}

	/** The button on «Mais». */
	syncNow = (): Promise<void> => this.run();

	private onOnline = () => void this.run();

	/** One full cycle: shop → push the queue → pull the others' changes → status. */
	private async run(): Promise<void> {
		const db = this.db;
		if (!db || this.running) return;
		this.running = true;
		try {
			this.set({ phase: 'syncing', message: null });
			const shopId = await ensureShop(db);
			const deviceId = await ensureDeviceId(db);
			const cursor = readCursor(shopId);

			if (cursor === null) {
				// First sync of this phone: the server's copy lands first (it may know more than us),
				// then everything this phone holds goes up in one push.
				const { batch } = await syncApi.snapshot(shopId);
				await applyBatch(db, batch);
				const rows = await pendingChanges(db, CHUNK);
				const snapshot = await snapshotBatch(db);
				await syncApi.push({ shopId, deviceId, rows, records: snapshot.records });
				await acknowledge(db, rows);
			} else {
				// Afterwards: only the queue, in chunks (the ack is per chunk, so a change made
				// while a chunk is travelling stays queued for the next run).
				for (;;) {
					const rows = await pendingChanges(db, CHUNK);
					if (rows.length === 0) break;
					const batch = await buildBatch(db, rows);
					await syncApi.push({ shopId, deviceId, rows, records: batch.records });
					await acknowledge(db, rows);
					if (rows.length < CHUNK) break;
				}
			}

			// The others' changes, page by page, until the server has nothing new for us.
			let since = readCursor(shopId) ?? '0';
			for (let page = 0; page < 50; page += 1) {
				const { batch, cursor: next } = await syncApi.pull(shopId, deviceId, since);
				if (Object.keys(batch.records).length > 0) await applyBatch(db, batch);
				if (next === since) break;
				since = next;
				writeCursor(shopId, next);
			}

			const [pending, status] = await Promise.all([db.changes.count(), syncApi.status(shopId)]);
			this.set({ phase: 'ok', pending, lastSyncAt: status.lastSyncAt, message: null });
		} catch (err) {
			const pending = await db.changes.count().catch(() => this.state.pending);
			if (isOfflineError(err)) {
				// Normal state, not a failure: the phone keeps working and the queue waits.
				this.set({ phase: 'offline', pending, message: null });
			} else if (err instanceof Error && 'status' in err && (err as { status: number }).status === 401) {
				this.set({ phase: 'off', pending, message: null });
			} else {
				this.set({ phase: 'error', pending, message: err instanceof Error ? err.message : String(err) });
			}
		} finally {
			this.running = false;
		}
	}
}

/** The one engine of the app (SyncBridge starts and stops it with the session). */
export const syncEngine = new SyncEngine();

/** Subscribes a component to the engine's state (unsubscribes on unmount). */
export function subscribeSync(fn: (s: SyncState) => void): () => void {
	return syncEngine.subscribe(fn);
}
