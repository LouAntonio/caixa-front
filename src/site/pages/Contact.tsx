import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PiCheckCircle, PiEnvelopeSimple, PiWhatsappLogo } from 'react-icons/pi';
import { PageHeader, container, usePageTitle } from '../ui';

/** The subjects the API accepts (see CreateContactDto in the back). */
const SUBJECTS = [
	{ value: 'demonstracao', label: 'Quero uma demonstração' },
	{ value: 'piloto', label: 'Falar sobre o piloto' },
	{ value: 'precos', label: 'Perguntar preços' },
	{ value: 'contacto', label: 'Outro assunto' },
] as const;

const inputClass =
	'min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-700 focus-visible:outline-2 focus-visible:outline-brand-700';

/**
 * The one form of the site: it goes to POST /api/contact (same origin) and a person answers.
 * «?assunto=» pre-fills the subject, so links from Preços arrive already aimed.
 */
export function Contact() {
	usePageTitle('Contacto · Caixa');
	const [params] = useSearchParams();
	const prefill = SUBJECTS.find((s) => s.value === params.get('assunto'))?.value ?? 'contacto';

	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [phone, setPhone] = useState('');
	const [subject, setSubject] = useState<string>(prefill);
	const [message, setMessage] = useState('');
	const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
	const [error, setError] = useState('');

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setState('sending');
		setError('');
		try {
			const res = await fetch(`${import.meta.env.BASE_URL}api/contact`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: name.trim(),
					email: email.trim() || undefined,
					phone: phone.trim() || undefined,
					subject,
					message: message.trim(),
				}),
			});
			if (!res.ok) throw new Error(String(res.status));
			setState('sent');
		} catch {
			setState('error');
			setError('Não foi possível enviar agora. Tente outra vez ou fale connosco pelos contactos ao lado.');
		}
	}

	return (
		<>
			<PageHeader
				title="Fale connosco"
				intro="Demonstração, piloto ou uma dúvida sobre a sua loja: escreva e respondemos, em português, sem robotzinho."
			/>

			<section className={`${container} pb-14`}>
				<div className="grid gap-10 md:grid-cols-3">
					<div className="md:col-span-2">
						{state === 'sent' ? (
							<div className="rounded-2xl border border-brand-700 bg-brand-50 p-8">
								<PiCheckCircle className="h-8 w-8 text-brand-700" aria-hidden="true" />
								<h2 className="mt-4 text-xl font-extrabold text-slate-900">Mensagem enviada</h2>
								<p className="mt-2 leading-relaxed text-slate-700">
									Obrigado. Respondemos para o seu e-mail ou telefone o mais rápido possível, normalmente um dia útil.
								</p>
								<button
									type="button"
									className="mt-5 min-h-11 rounded-xl border border-brand-700 px-5 py-2.5 font-semibold text-brand-700 transition-colors duration-200 hover:bg-brand-50"
									onClick={() => {
										setName('');
										setEmail('');
										setPhone('');
										setMessage('');
										setState('idle');
									}}
								>
									Enviar outra mensagem
								</button>
							</div>
						) : (
							<form onSubmit={submit} className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
								<div className="grid gap-5 sm:grid-cols-2">
									<label className="block">
										<span className="text-sm font-semibold text-slate-700">Nome *</span>
										<input
											required
											maxLength={120}
											value={name}
											onChange={(e) => setName(e.target.value)}
											className={inputClass}
											placeholder="Como se chama"
											autoComplete="name"
										/>
									</label>
									<label className="block">
										<span className="text-sm font-semibold text-slate-700">E-mail</span>
										<input
											type="email"
											value={email}
											onChange={(e) => setEmail(e.target.value)}
											className={inputClass}
											placeholder="para lhe responder"
											autoComplete="email"
										/>
									</label>
								</div>
								<div className="grid gap-5 sm:grid-cols-2">
									<label className="block">
										<span className="text-sm font-semibold text-slate-700">Telefone</span>
										<input
											value={phone}
											onChange={(e) => setPhone(e.target.value)}
											className={inputClass}
											placeholder="+244 9…"
											inputMode="tel"
											autoComplete="tel"
										/>
									</label>
									<label className="block">
										<span className="text-sm font-semibold text-slate-700">Assunto</span>
										<select value={subject} onChange={(e) => setSubject(e.target.value)} className={inputClass}>
											{SUBJECTS.map((s) => (
												<option key={s.value} value={s.value}>
													{s.label}
												</option>
											))}
										</select>
									</label>
								</div>
								<label className="block">
									<span className="text-sm font-semibold text-slate-700">Mensagem *</span>
									<textarea
										required
										maxLength={4000}
										rows={6}
										value={message}
										onChange={(e) => setMessage(e.target.value)}
										className={inputClass}
										placeholder="Conte-nos sobre a sua loja: onde fica, o que vende, quantos telemóveis usam…"
									/>
								</label>
								{state === 'error' && (
									<p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
										{error}
									</p>
								)}
								<div>
									<button
										type="submit"
										disabled={state === 'sending'}
										className="inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-700 px-7 py-3 font-bold text-white transition-colors duration-200 hover:bg-brand-800 disabled:opacity-60"
									>
										{state === 'sending' ? 'A enviar…' : 'Enviar mensagem'}
									</button>
								</div>
							</form>
						)}
					</div>

					<aside className="space-y-6 text-slate-700">
						<div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
							<PiEnvelopeSimple className="h-6 w-6 text-brand-700" aria-hidden="true" />
							<h2 className="mt-3 font-bold text-slate-900">Por e-mail</h2>
							<p className="mt-1 text-sm leading-relaxed">
								<a href="mailto:ola@caixa.ao" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
									ola@caixa.ao
								</a>
							</p>
						</div>
						<div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
							<PiWhatsappLogo className="h-6 w-6 text-brand-700" aria-hidden="true" />
							<h2 className="mt-3 font-bold text-slate-900">Por telefone</h2>
							<p className="mt-1 text-sm leading-relaxed">
								+244 923 000 000
								<br />
								segunda a sexta, das 8h às 18h (Luanda)
							</p>
						</div>
						<p className="text-sm leading-relaxed text-slate-600">
							Os seus dados servem apenas para responder à mensagem, tal como a{' '}
							<Link to="/privacidade" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
								política de privacidade
							</Link>{' '}
							diz.
						</p>
					</aside>
				</div>
			</section>
		</>
	);
}
