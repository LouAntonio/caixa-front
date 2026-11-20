import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authClient } from '../../auth-client';
import { AuthCard, AuthOk } from './AuthCard';

type Me = { id: string; email: string; name: string; emailVerified: boolean };

/**
 * The account area: who is signed in, confirmation status, the way into the app and out again.
 * Reads the session from the server once; no session is not an error — it is the sign-in page.
 */
export function Account() {
	const navigate = useNavigate();
	const [me, setMe] = useState<Me | null | 'loading'>('loading');
	const [signingOut, setSigningOut] = useState(false);

	useEffect(() => {
		let live = true;
		void (async () => {
			const { data } = await authClient.getSession();
			if (!live) return;
			setMe(data?.user ? (data.user as Me) : null);
		})();
		return () => {
			live = false;
		};
	}, []);

	async function signOut() {
		setSigningOut(true);
		try {
			await fetch(`${import.meta.env.BASE_URL}api/auth/sign-out`, { method: 'POST' });
		} finally {
			navigate('/', { replace: true });
			window.location.reload();
		}
	}

	if (me === 'loading') {
		return (
			<AuthCard pageTitle="Conta · Caixa" title="A carregar">
				<p className="py-4 text-center text-slate-600" role="status">
					A verificar a sessão…
				</p>
			</AuthCard>
		);
	}

	if (me === null) {
		return (
			<AuthCard
				pageTitle="Conta · Caixa"
				title="Não está a entrar"
				intro="Para ver a conta, entre primeiro com o seu e-mail."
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
			pageTitle="Conta · Caixa"
			title="A sua conta"
			intro="A conta junta os telemóveis da sua loja e permite repor a app num aparelho novo."
			footer={
				<Link to="/funcionalidades" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
					Ver todas as funcionalidades
				</Link>
			}
		>
			<div className="grid gap-5">
				<div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
					<p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Nome</p>
					<p className="mt-1 font-bold text-slate-900">{me.name || 'Sem nome'}</p>
					<p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">E-mail</p>
					<p className="mt-1 font-bold text-slate-900">{me.email}</p>
				</div>

				{me.emailVerified ? (
					<AuthOk title="E-mail confirmado" text="A sua conta está activa em todos os telemóveis." />
				) : (
					<div className="rounded-xl border border-amber-300 bg-amber-50 p-5">
						<p className="font-bold text-slate-900">E-mail por confirmar</p>
						<p className="mt-1 text-sm leading-relaxed text-slate-700">
							Abra o link que enviamos para confirmar o e-mail e activar a conta.
						</p>
					</div>
				)}

				<a
					href={`${import.meta.env.BASE_URL}app/`}
					className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-700 px-6 py-3 font-bold text-white transition-colors duration-200 hover:bg-brand-800"
				>
					Abrir a app
				</a>
				<button
					type="button"
					onClick={signOut}
					disabled={signingOut}
					className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 font-bold text-slate-700 transition-colors duration-200 hover:bg-slate-50 disabled:opacity-60"
				>
					{signingOut ? 'A sair…' : 'Terminar sessão'}
				</button>
			</div>
		</AuthCard>
	);
}
