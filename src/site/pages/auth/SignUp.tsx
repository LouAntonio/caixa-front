import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authClient } from '../../auth-client';
import { AuthCard, AuthError, AuthOk, AuthSubmit, field } from './AuthCard';

/**
 * Create the account (e-mail + password): the server sends the confirmation e-mail, and until it is
 * confirmed the account can't sign in — so the success state waits on that link, not on the app.
 */
export function SignUp() {
	const navigate = useNavigate();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [sent, setSent] = useState(false);

	async function signUp(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');
		const { error: err } = await authClient.signUp.email({
			name: name.trim(),
			email,
			password,
			callbackURL: `${import.meta.env.BASE_URL}app/`,
		});
		setBusy(false);
		if (err) {
			setError(err.message ?? 'Não foi possível criar a conta. Tente outra vez.');
			return;
		}
		setSent(true);
	}

	if (sent) {
		return (
			<AuthCard
				pageTitle="Criar conta — Caixa"
				title="Confirme o seu e-mail"
				footer={
					<>
						Já confirmou?{' '}
						<button
							type="button"
							className="font-semibold text-brand-700 underline-offset-4 hover:underline"
							onClick={() => navigate('/entrar')}
						>
							Entrar
						</button>
						.
					</>
				}
			>
				<AuthOk
					title={`Enviamos um link para ${email}`}
					text="Abra o e-mail e toque no link para ativar a conta. Depois é só entrar — os telemóveis da loja juntam-se todos à mesma conta."
				/>
			</AuthCard>
		);
	}

	return (
		<AuthCard
			pageTitle="Criar conta — Caixa"
			title="Criar conta"
			intro="A conta junta os telemóveis da mesma loja e permite repor a app num aparelho novo."
			footer={
				<>
					Já tem conta?{' '}
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Entrar
					</Link>
				</>
			}
		>
			<form onSubmit={signUp} className="grid gap-4">
				<label className="block">
					<span className="text-sm font-semibold text-slate-700">Nome</span>
					<input
						required
						maxLength={60}
						value={name}
						onChange={(e) => setName(e.target.value)}
						className={field}
						placeholder="Como lhe chamamos"
						autoComplete="name"
						autoFocus
					/>
				</label>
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
					/>
				</label>
				<label className="block">
					<span className="text-sm font-semibold text-slate-700">Palavra-passe</span>
					<input
						required
						type="password"
						minLength={8}
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className={field}
						placeholder="Pelo menos 8 caracteres"
						autoComplete="new-password"
					/>
				</label>
				<AuthError message={error} />
				<AuthSubmit busy={busy}>Criar conta</AuthSubmit>
				<p className="text-center text-xs leading-relaxed text-slate-500">
					Ao criar conta aceita os{' '}
					<Link to="/termos" className="underline underline-offset-2">
						Termos de uso
					</Link>{' '}
					e a{' '}
					<Link to="/privacidade" className="underline underline-offset-2">
						Política de privacidade
					</Link>
					.
				</p>
			</form>
		</AuthCard>
	);
}
