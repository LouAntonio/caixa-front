import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authClient } from '../../auth-client';
import { AuthCard, AuthError, AuthOk, AuthSubmit, field } from './AuthCard';

/**
 * Two pages, one column: «esqueci» asks for the e-mail (the server sends the link), and
 * «repor» uses the token that arrives in ?token= to set the new password.
 */
export function ForgotPassword() {
	const [email, setEmail] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [sent, setSent] = useState(false);

	async function request(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');
		const { error: err } = await authClient.requestPasswordReset({ email });
		setBusy(false);
		// Always the same answer: whether the e-mail exists is not the site's to say.
		if (err && err.message && !/envi|enviado|enviar/i.test(err.message)) {
			setError(err.message);
			return;
		}
		setSent(true);
	}

	if (sent) {
		return (
			<AuthCard
				pageTitle="Esqueci a palavra-passe — Caixa"
				title="Verifique o seu e-mail"
				footer={
					<>
						Não recebeu? Confirme o endereço ou{' '}
						<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
							voltar a entrar
						</Link>
						.
					</>
				}
			>
				<AuthOk
					title={`Se ${email} tiver conta, o link vai a caminho`}
					text="Abra o e-mail e toque no link para escolher uma palavra-passe nova. O link expira em poucos minutos, por segurança."
				/>
			</AuthCard>
		);
	}

	return (
		<AuthCard
			pageTitle="Esqueci a palavra-passe — Caixa"
			title="Esqueci a palavra-passe"
			intro="Escreva o e-mail da conta: enviamos-lhe um link para escolher uma nova palavra-passe."
			footer={
				<>
					Lembrou-se?{' '}
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Entrar
					</Link>
				</>
			}
		>
			<form onSubmit={request} className="grid gap-4">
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
				<AuthError message={error} />
				<AuthSubmit busy={busy}>Enviar o link</AuthSubmit>
			</form>
		</AuthCard>
	);
}

export function ResetPassword() {
	const [params] = useSearchParams();
	const token = params.get('token') ?? '';
	const [password, setPassword] = useState('');
	const [confirm, setConfirm] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [done, setDone] = useState(false);

	async function reset(e: React.FormEvent) {
		e.preventDefault();
		if (password !== confirm) {
			setError('As duas palavras-passe não são iguais.');
			return;
		}
		setBusy(true);
		setError('');
		const { error: err } = await authClient.resetPassword({ token, newPassword: password });
		setBusy(false);
		if (err) {
			setError(err.message ?? 'O link não é válido ou expirou. Peça outro.');
			return;
		}
		setDone(true);
	}

	if (!token) {
		return (
			<AuthCard
				pageTitle="Repor palavra-passe — Caixa"
				title="Link em falta"
				intro="Este link chegou incompleto. Peça um novo na página de reposição."
				footer={
					<Link to="/esqueci-palavra-passe" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Pedir um novo link
					</Link>
				}
			>
				<></>
			</AuthCard>
		);
	}

	if (done) {
		return (
			<AuthCard
				pageTitle="Repor palavra-passe — Caixa"
				title="Palavra-passe alterada"
				footer={
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Entrar com a nova palavra-passe
					</Link>
				}
			>
				<AuthOk title="Tudo certo" text="Já pode entrar com a palavra-passe nova, nos telemóveis todos." />
			</AuthCard>
		);
	}

	return (
		<AuthCard
			pageTitle="Repor palavra-passe — Caixa"
			title="Nova palavra-passe"
			intro="Escolha uma palavra-passe nova para a sua conta."
			footer={
				<>
					Pedido por engano?{' '}
					<Link to="/entrar" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
						Entrar
					</Link>
				</>
			}
		>
			<form onSubmit={reset} className="grid gap-4">
				<label className="block">
					<span className="text-sm font-semibold text-slate-700">Nova palavra-passe</span>
					<input
						required
						type="password"
						minLength={8}
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className={field}
						placeholder="Pelo menos 8 caracteres"
						autoComplete="new-password"
						autoFocus
					/>
				</label>
				<label className="block">
					<span className="text-sm font-semibold text-slate-700">Repetir palavra-passe</span>
					<input
						required
						type="password"
						value={confirm}
						onChange={(e) => setConfirm(e.target.value)}
						className={field}
						placeholder="A mesma, outra vez"
						autoComplete="new-password"
					/>
				</label>
				<AuthError message={error} />
				<AuthSubmit busy={busy}>Guardar palavra-passe</AuthSubmit>
			</form>
		</AuthCard>
	);
}
