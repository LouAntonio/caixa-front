import { apiUrl } from '../lib/api';

const TOKEN_KEY = 'caixa.sessionToken';

export interface SessionUser {
	id: string;
	email: string;
	name: string;
	emailVerified: boolean;
	role?: string;
}

export class AuthError extends Error {
	constructor(
		message: string,
		readonly status: number,
	) {
		super(message);
		this.name = 'AuthError';
	}
}

async function authRequest<T>(path: string, body?: unknown, token?: string | null): Promise<{ data: T; token: string | null }> {
	const res = await fetch(apiUrl(path), {
		method: body === undefined ? 'GET' : 'POST',
		headers: {
			...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
		...(body !== undefined ? { body: JSON.stringify(body) } : {}),
	});
	if (!res.ok) {
		const payload = (await res.json().catch(() => null)) as { message?: string } | null;
		throw new AuthError(payload?.message ?? `HTTP ${res.status}`, res.status);
	}
	const data = (await res.json().catch(() => null)) as T;
	const headerToken = res.headers.get('set-auth-token');
	return { data, token: headerToken };
}

export function getStoredToken(): string | null {
	try {
		return localStorage.getItem(TOKEN_KEY);
	} catch {
		return null;
	}
}

export function storeToken(token: string): void {
	try {
		localStorage.setItem(TOKEN_KEY, token);
	} catch {
		/* private mode */
	}
}

export function clearToken(): void {
	try {
		localStorage.removeItem(TOKEN_KEY);
	} catch {
		/* ignore */
	}
}

export async function requestMagicLink(email: string): Promise<void> {
	await authRequest('/auth/magic-link/request', { email });
}

export async function verifyMagicLink(token: string): Promise<{ token: string; user: SessionUser }> {
	const { data, token: headerToken } = await authRequest<{
		sessionToken?: string;
		user: SessionUser;
	}>('/auth/magic-link/verify', { token });
	const sessionToken = data?.sessionToken ?? headerToken;
	if (!sessionToken || !data?.user) throw new AuthError('Resposta inválida', 0);
	storeToken(sessionToken);
	return { token: sessionToken, user: data.user };
}

export async function signUp(email: string, password: string, name: string): Promise<{ token: string; user: SessionUser }> {
	const { data, token: headerToken } = await authRequest<{
		user: SessionUser;
		token?: string;
	}>('/auth/sign-up/email', { email, password, name });
	const sessionToken = data?.token ?? headerToken;
	if (!sessionToken || !data?.user) throw new AuthError('Resposta inválida', 0);
	storeToken(sessionToken);
	return { token: sessionToken, user: data.user };
}

export async function signIn(email: string, password: string): Promise<{ token: string; user: SessionUser }> {
	const { data, token: headerToken } = await authRequest<{
		user: SessionUser;
		token?: string;
	}>('/auth/sign-in/email', { email, password });
	const sessionToken = data?.token ?? headerToken;
	if (!sessionToken || !data?.user) throw new AuthError('Resposta inválida', 0);
	storeToken(sessionToken);
	return { token: sessionToken, user: data.user };
}

export async function getSession(): Promise<SessionUser | null> {
	const token = getStoredToken();
	if (!token) return null;
	try {
		const { data } = await authRequest<{ user?: SessionUser } | null>('/auth/get-session', undefined, token);
		return data?.user ?? null;
	} catch {
		return null;
	}
}

export async function signOut(): Promise<void> {
	const token = getStoredToken();
	try {
		if (token) await authRequest('/auth/sign-out', {}, token);
	} catch {
		// ignore
	}
	clearToken();
}
