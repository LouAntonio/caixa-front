import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CaixaDB } from '../db';
import { Store } from '../store';
import { syncEngine } from './engine';
import type { SyncBatch } from './batch';

/**
 * The engine against a fake server: the shop is created, the first sync sends everything, afterwards
 * only the queue travels, and a new phone takes what the server has (docs/SINCRONIZACAO.md).
 */

let n = 0;
const opened: CaixaDB[] = [];
const newDb = () => {
	const db = new CaixaDB(`test-engine-${n++}`);
	opened.push(db);
	return db;
};

interface PushBody {
	shopId: string;
	deviceId: string;
	rows: { t: string; id: string; v: string }[];
	records: SyncBatch['records'];
}

let pushes: PushBody[];
/** What «the server» holds for the other phones (answered to the pull that asks for it). */
let remote: SyncBatch['records'];
/** The server's change log cursor: every push adds one, like SyncChange's ids grow. */
let serverCursor: number;
/** The working fake server (kept so a test can put it back after simulating an outage). */
let serverFetch: ReturnType<typeof vi.fn>;

beforeEach(() => {
	pushes = [];
	remote = {};
	serverCursor = 0;

	const storage = new Map<string, string>();
	vi.stubGlobal('localStorage', {
		getItem: (k: string) => storage.get(k) ?? null,
		setItem: (k: string, v: string) => void storage.set(k, v),
		removeItem: (k: string) => void storage.delete(k),
	});
	vi.stubGlobal('window', { addEventListener: () => {}, removeEventListener: () => {} });

	serverFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
		const url = new URL(String(input), 'http://localhost');
		const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;
		if (url.pathname === '/api/shops') return ok({ id: 'shop-1', name: 'Loja' });
		if (url.pathname === '/api/sync/push') {
			const body = JSON.parse(String(init?.body)) as PushBody;
			pushes.push(body);
			serverCursor += 1;
			return ok({ taken: body.rows });
		}
		if (url.pathname === '/api/sync/snapshot') {
			return ok({ batch: { format: 1, deviceId: '', records: {} } });
		}
		if (url.pathname === '/api/sync/pull') {
			// Changes since the phone's cursor — never its own (the server filters by device).
			const since = Number(url.searchParams.get('since') ?? '0');
			const records = since < serverCursor ? remote : {};
			return ok({ batch: { format: 1, deviceId: 'other-phone', records }, cursor: String(serverCursor) });
		}
		if (url.pathname === '/api/sync/status') {
			return ok({ cursor: String(serverCursor), records: 0, lastSyncAt: '2026-11-18T10:00:00.000Z' });
		}
		throw new Error(`unexpected fetch: ${url.pathname}`);
	});
	vi.stubGlobal('fetch', serverFetch);
});

afterEach(async () => {
	syncEngine.stop();
	vi.unstubAllGlobals();
	for (const db of opened.splice(0)) await db.delete();
});

const clock = () => new Date(2026, 10, 18, 10, 0);

describe('sync engine', () => {
	it('the first sync creates the shop, sends everything and clears the queue', async () => {
		const db = newDb();
		const store = new Store(db, clock);
		const rice = await store.products.create({ name: 'Arroz 1 kg', priceCents: 120_000, minStock: 0 }, 5);

		await syncEngine.start(db);

		expect(syncEngine.getState().phase).toBe('ok');
		expect(localStorage.getItem('caixa.shopId')).toBe('shop-1');
		expect(localStorage.getItem('caixa.sync.cursor.shop-1')).toBe('1');
		expect(pushes).toHaveLength(1);
		expect(pushes[0]!.shopId).toBe('shop-1');
		expect(pushes[0]!.records.products?.map((p) => p.id)).toEqual([rice.id]);
		// The queue was taken: everything the phone had is on the server.
		expect(await db.changes.count()).toBe(0);
		// Tracking is on: the next change is noted from the start.
		expect(db.sync.on).toBe(true);
	});

	it('afterwards only what changed travels, and the queue empties', async () => {
		const db = newDb();
		const store = new Store(db, clock);
		await store.products.create({ name: 'Arroz 1 kg', priceCents: 120_000, minStock: 0 }, 5);
		await syncEngine.start(db);
		pushes = [];

		const oil = await store.products.create({ name: 'Óleo de cozinha', priceCents: 900_000, minStock: 0 }, 2);
		await syncEngine.syncNow();

		expect(pushes).toHaveLength(1);
		// The product and its entry of stock were queued — the first product's rows never were.
		expect(pushes[0]!.records.products?.map((p) => p.id)).toEqual([oil.id]);
		expect(pushes[0]!.rows.some((r) => r.id === oil.id)).toBe(true);
		expect(pushes[0]!.rows.some((r) => r.t === 'products' && r.id !== oil.id)).toBe(false);
		expect(await db.changes.count()).toBe(0);
		expect(syncEngine.getState().phase).toBe('ok');
	});

	it('a new phone takes from the server what the other phones already sent', async () => {
		remote = {
			products: [
				{
					id: 'p-from-server',
					name: 'Sabão em pó',
					priceCents: 45_000,
					minStock: 2,
					createdAt: '2026-11-17T08:00:00.000Z',
					updatedAt: '2026-11-18T09:00:00.000Z',
				},
			],
		};
		const db = newDb();

		await syncEngine.start(db);

		const found = await db.products.get('p-from-server');
		expect(found?.name).toBe('Sabão em pó');
		expect(syncEngine.getState().phase).toBe('ok');
		// The incoming copy doesn't queue: what the server sends never goes back by itself.
		expect(await db.changes.count()).toBe(0);
	});

	it('a failed sync keeps the queue: nothing is lost while the server is unreachable', async () => {
		const db = newDb();
		const store = new Store(db, clock);
		await store.products.create({ name: 'Arroz 1 kg', priceCents: 120_000, minStock: 0 }, 5);
		await syncEngine.start(db);

		vi.stubGlobal(
			'fetch',
			vi.fn(async () => {
				throw new TypeError('fetch failed');
			}),
		);
		const sugar = await store.products.create({ name: 'Açúcar', priceCents: 200_000, minStock: 0 }, 3);
		await syncEngine.syncNow();

		expect(syncEngine.getState().phase).toBe('offline');
		// Everything queued while the server was unreachable is still on the phone.
		expect(await db.changes.count()).toBeGreaterThan(0);
		const queued = await db.changes.toArray();
		expect(queued.some((r) => r.id === sugar.id)).toBe(true);

		// The network comes back: the queued change goes up on the next run.
		vi.stubGlobal('fetch', serverFetch);
		const before = pushes.length;
		await syncEngine.syncNow();
		expect(syncEngine.getState().phase).toBe('ok');
		expect(pushes.length).toBe(before + 1);
		expect(pushes.at(-1)!.records.products?.map((p) => p.id)).toEqual([sugar.id]);
		expect(await db.changes.count()).toBe(0);
	});
});
