import type { SyncBatch } from './batch';
import type { ChangeRow } from './outbox';

/**
 * The API of the same origin (`/api/…`, served by the same server as this site — see
 * docs/SERVIDOR.md). Cookies are first-party; the browser's own `connect-src 'self'` is what
 * allows the requests. Every answer that isn't 2xx becomes an error with the server's message.
 */
export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
		this.name = 'ApiError';
	}
}

/** True when the request never reached the server (no network, API down): not an error to show. */
export const isOfflineError = (err: unknown): boolean => err instanceof TypeError || (err instanceof ApiError && err.status === 0);

import { apiUrl } from '../../lib/api';
import { getStoredToken } from '../auth';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
	let res: Response;
	const token = getStoredToken();
	try {
		res = await fetch(apiUrl(path), {
			...init,
			headers: {
				...(init?.body ? { 'Content-Type': 'application/json' } : {}),
				...(token ? { Authorization: `Bearer ${token}` } : {}),
				...init?.headers,
			},
		});
	} catch (err) {
		// fetch only throws when the request couldn't be sent: offline, server down.
		throw new ApiError(err instanceof Error ? err.message : 'offline', 0);
	}
	if (!res.ok) {
		const body = (await res.json().catch(() => null)) as { message?: string } | null;
		throw new ApiError(body?.message ?? `HTTP ${res.status}`, res.status);
	}
	return (await res.json()) as T;
}

export interface ShopInfo {
	id: string;
	name: string;
}

export interface SyncStatusInfo {
	cursor: string;
	records: number;
	lastSyncAt: string | null;
}

/** What the phone needs from the server to keep the shop's copy in step (docs/SINCRONIZACAO.md). */
export const syncApi = {
	/** Sends the queue rows and the current version of those records; the server answers what it took. */
	push: (body: { shopId: string; deviceId: string; rows: ChangeRow[]; records: SyncBatch['records'] }) =>
		request<{ taken: ChangeRow[] }>('/sync/push', {
			method: 'POST',
			body: JSON.stringify({ format: 1, ...body }),
		}),

	/** What other phones changed since `since` (a cursor as a string, because it is a BigInt). */
	pull: (shopId: string, deviceId: string, since: string) =>
		request<{ batch: SyncBatch; cursor: string }>(
			`/sync/pull?shopId=${encodeURIComponent(shopId)}&deviceId=${encodeURIComponent(deviceId)}&since=${encodeURIComponent(since)}`,
		),

	/** Everything the server holds for the shop — a new phone's first read. */
	snapshot: (shopId: string) => request<{ batch: SyncBatch }>(`/sync/snapshot?shopId=${encodeURIComponent(shopId)}`),

	/** The server's view, for the sync status on «Mais». */
	status: (shopId: string) => request<SyncStatusInfo>(`/sync/status?shopId=${encodeURIComponent(shopId)}`),

	/** The shop of this account (created once, the first time this phone syncs). */
	createShop: (body: { name: string; phone?: string; nif?: string; businessTypes?: string[] }) =>
		request<ShopInfo>('/shops', { method: 'POST', body: JSON.stringify(body) }),
};
