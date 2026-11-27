import { useState } from 'react';
import { Link } from 'react-router-dom';
import { APP_HREF } from '../../ui';
import { apiUrl } from '../../../lib/api';
import { signIn as signInApi } from '../../../data/auth';
import { authClient } from '../../auth-client';
import { AuthCard, AuthError, AuthOk, AuthSubmit, field } from './AuthCard';

/**
 * Sign in: e-mail + password (the usual), magic link («sem palavra-passe») and Google. All three
 * end in the same place — the shop at /app — so the page has one form and two quiet alternatives.
 */
export function SignIn() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');

	// Magic link: sent state (the form becomes a confirmation).
	const [magicSent, setMagicSent] = useState(false);
	const [magicBusy, setMagicBusy] = useState(false);

	async function signIn(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');
		try {
			await signInApi(email, password);
		} catch (err) {
			setBusy(false);
			setError((err as Error)?.message ?? 'Não foi possível entrar. Verifique o e-mail e a palavra-passe.');
			return;
		}
		setBusy(false);
		// Into the app: a full load (its tree has its own router, and the shop opens on the phone).
		window.location.assign(APP_HREF);
	}

	async function sendMagic() {
		if (!email.trim()) {
			setError('Escreva o seu e-mail primeiro, que o link vai para lá.');
			return;
		}
		setMagicBusy(true);
		setError('');
		try {
			const res = await fetch(apiUrl('/auth/magic-link/request'), {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: email.trim() }),
			});
			if (!res.ok) throw new Error();
			setMagicSent(true);
		} catch {
			setError('Não foi possível enviar o link agora. Tente outra vez em instantes.');
		} finally {
			setMagicBusy(false);
		}
	}

	async function google() {
		setError('');
		const { error: err } = await authClient.signIn.social({
			provider: 'google',
			callbackURL: APP_HREF,
		});
		if (err) setError(err.message ?? 'Não foi possível entrar com o Google.');
	}

	if (magicSent) {
		return (
			<AuthCard
				pageTitle="Entrar · Caixa"
				title="Link enviado"
				footer={
					<>
						Não recebeu? Verifique a caixa de spam ou{' '}
						<button
							type="button"
							className="font-semibold text-brand-700 underline-offset-4 hover:underline"
							onClick={() => setMagicSent(false)}
						>
							tentar outra vez
						</button>
						.
					</>
				}
			>
				<AuthOk
					title={`Enviamos um link para ${email}`}
					text="Abra o e-mail e toque no link para entrar. Ele é válido durante 15 minutos, e não precisa de palavra-passe."
				/>
			</AuthCard>
		);
	}

	return (
		<AuthCard
			pageTitle="Entrar · Caixa"
			title="Entrar"
			intro="Entre para ver a sua loja, os seus telemóveis e as contas do dia."
			footer={
				<>
					Ainda não tem conta?{' '}
					<Link to="/criar-conta" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Criar conta
					</Link>
				</>
			}
		>
			<form onSubmit={signIn} className="grid gap-4">
				<label className="block">
					<span className="text-sm font-semibold text-slate-700">E-mail</span>
					<input
						required
						type="email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						className={field}
						placeholder="o.seu@email.com"
						autoComplete="email"
						autoFocus
					/>
				</label>
				<label className="block">
					<span className="text-sm font-semibold text-slate-700">Palavra-passe</span>
					<input
						required
						type="password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className={field}
						placeholder="A sua palavra-passe"
						autoComplete="current-password"
					/>
				</label>
				<AuthError message={error} />
				<AuthSubmit busy={busy}>Entrar</AuthSubmit>
				<div className="flex items-center justify-between gap-3 text-sm">
					<Link to="/esqueci-palavra-passe" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Esqueci a palavra-passe
					</Link>
					<button
						type="button"
						disabled={magicBusy}
						onClick={sendMagic}
						className="min-h-11 font-semibold text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline disabled:opacity-60"
					>
						{magicBusy ? 'A enviar…' : 'Entrar sem palavra-passe'}
					</button>
				</div>
			</form>

			<div className="my-6 flex items-center gap-4 text-xs font-semibold uppercase tracking-wide text-slate-400">
				<span className="h-px flex-1 bg-slate-200" />
				ou
				<span className="h-px flex-1 bg-slate-200" />
			</div>

			<button
				type="button"
				onClick={google}
				className="inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-6 py-3 font-bold text-slate-700 transition-colors duration-200 hover:bg-slate-50"
			>
				{/* The multi-colour G of Google, drawn as paths (no image request). */}
				<svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
					<path
						fill="#EA4335"
						d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
					/>
					<path
						fill="#4285F4"
						d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
					/>
					<path
						fill="#FBBC05"
						d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
					/>
					<path
						fill="#34A853"
						d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
					/>
				</svg>
				Entrar com Google
			</button>
		</AuthCard>
	);
}
