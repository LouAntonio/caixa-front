import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { APP_HREF } from '../../ui';
import { apiUrl } from '../../../lib/api';
import { storeToken } from '../../../data/auth';
import { authClient } from '../../auth-client';
import { AuthCard, AuthError, AuthOk } from './AuthCard';

/**
 * The confirmation link in the e-mail (?token=): verifies on arrival and lands the person
 * already signed in — one less step between the mail and the shop.
 */
export function VerifyEmail() {
	const [params] = useSearchParams();
	const token = params.get('token') ?? '';
	const [state, setState] = useState<'checking' | 'ok' | 'error'>('checking');
	const [error, setError] = useState('');
	const started = useRef(false);

	useEffect(() => {
		if (!token || started.current) return;
		started.current = true;
		void (async () => {
			const { error: err } = await authClient.verifyEmail({ query: { token } });
			if (err) {
				setError(err.message ?? 'O link não é válido ou já foi usado.');
				setState('error');
				return;
			}
			setState('ok');
			// Into the app: a full load (its tree has its own router).
			setTimeout(() => window.location.assign(APP_HREF), 1500);
		})();
	}, [token]);

	if (!token) {
		return (
			<AuthCard
				pageTitle="Verificar e-mail · Caixa"
				title="Link em falta"
				intro="Este link chegou incompleto. Peça um novo ao entrar ou ao criar conta."
				footer={
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Entrar
					</Link>
				}
			>
				<></>
			</AuthCard>
		);
	}

	return (
		<AuthCard
			pageTitle="Verificar e-mail · Caixa"
			title="A confirmar o seu e-mail"
			footer={
				state === 'error' ? (
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Entrar
					</Link>
				) : undefined
			}
		>
			{state === 'checking' && (
				<p className="py-6 text-center text-slate-600" role="status">
					A confirmar…
				</p>
			)}
			{state === 'ok' && <AuthOk title="E-mail confirmado" text="A sua conta está activa. A abrir a app…" />}
			{state === 'error' && <AuthError message={error} />}
		</AuthCard>
	);
}

/**
 * The magic link in the e-mail (?token=): the server exchanges it for the session (the cookie
 * arrives with the answer) and the person goes straight to the shop.
 */
export function MagicLink() {
	const [params] = useSearchParams();
	const token = params.get('token') ?? '';
	const [state, setState] = useState<'checking' | 'error'>('checking');
	const [error, setError] = useState('');
	const started = useRef(false);

	useEffect(() => {
		if (!token || started.current) return;
		started.current = true;
		void (async () => {
			try {
				const res = await fetch(apiUrl('/auth/magic-link/verify'), {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ token }),
				});
				if (!res.ok) {
					const body = (await res.json().catch(() => null)) as { message?: string } | null;
					throw new Error(body?.message ?? 'O link não é válido ou expirou.');
				}
				const data = (await res.json().catch(() => null)) as { sessionToken?: string } | null;
				if (data?.sessionToken) storeToken(data.sessionToken);
				// The session token is now stored; into the app (its tree has its own router).
				window.location.assign(APP_HREF);
			} catch (err) {
				setError(err instanceof Error ? err.message : 'Não foi possível entrar com este link.');
				setState('error');
			}
		})();
	}, [token]);

	if (!token) {
		return (
			<AuthCard
				pageTitle="Entrar por link · Caixa"
				title="Link em falta"
				intro="Este link chegou incompleto. Peça um novo na página de entrada."
				footer={
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Entrar
					</Link>
				}
			>
				<></>
			</AuthCard>
		);
	}

	return (
		<AuthCard
			pageTitle="Entrar por link · Caixa"
			title="A entrar"
			footer={
				state === 'error' ? (
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Voltar a entrar
					</Link>
				) : undefined
			}
		>
			{state === 'checking' && (
				<p className="py-6 text-center text-slate-600" role="status">
					A abrir a sua loja…
				</p>
			)}
			{state === 'error' && <AuthError message={error} />}
		</AuthCard>
	);
}
