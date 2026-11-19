import { PiCheck as Check } from 'react-icons/pi';
import { AppLink, EndBand, PageHeader, PrimaryLink, container, usePageTitle } from '../ui';

const INCLUDED = [
	'Instalação e configuração com a sua loja',
	'Entrada dos produtos, clientes e saldos iniciais',
	'Treino da equipa, no telemóvel, em português claro',
	'Acompanhamento nos primeiros dias de uso',
	'Os seus dados sempre exportáveis — sem amarras',
];

const FAQ = [
	{
		q: 'A demonstração é gratuita?',
		a: 'Sim. A app abre em demonstração sem conta e sem compromisso, com dados de exemplo — pode ver tudo antes de decidir.',
	},
	{
		q: 'Preciso de internet para vender?',
		a: 'Não. As vendas entram no telemóvel mesmo sem rede. A internet serve para juntar os telemóveis da loja e para a cópia de segurança.',
	},
	{
		q: 'Quantos telemóveis posso ligar?',
		a: 'Os que a loja usar. Cada um entra na mesma conta e as alterações de todos ficam em conjunto.',
	},
	{
		q: 'Quando o piloto começa e quanto dura?',
		a: 'Quando combinar consigo. Definimos juntos o período e o preço do piloto antes de começar — sem surpresas.',
	},
];

export function Pricing() {
	usePageTitle('Preços e piloto — Caixa');

	return (
		<>
			<PageHeader
				title="Preços e piloto"
				intro="Antes de pedir dinheiro, queremos que a loja veja a Caixa a servir. Por isso começa pelo piloto."
			/>

			<section className="mx-auto w-full max-w-5xl px-5 pb-4 sm:px-8">
				<div className="grid gap-6 md:grid-cols-2">
					{/* The pilot card: what is included, and the price being defined together. */}
					<article className="rounded-2xl border-2 border-brand-700 bg-white p-7 shadow-sm">
						<h2 className="text-xl font-extrabold text-slate-900">Piloto</h2>
						<p className="mt-1 text-sm font-semibold text-brand-700">Para a sua loja entrar com acompanhamento</p>
						<p className="mt-5 text-4xl font-extrabold text-slate-900">Preço a definir</p>
						<p className="mt-2 text-sm leading-relaxed text-slate-600">
							O valor combina-se consigo, antes de começar, em função do tamanho e do período do piloto.
						</p>
						<ul className="mt-6 space-y-3">
							{INCLUDED.map((item) => (
								<li key={item} className="flex gap-3 text-slate-700">
									<Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
									{item}
								</li>
							))}
						</ul>
						<div className="mt-7">
							<PrimaryLink to="/contacto?assunto=piloto" className="w-full">
								Falar sobre o piloto
							</PrimaryLink>
						</div>
					</article>

					<article className="rounded-2xl border border-slate-200 bg-slate-50 p-7">
						<h2 className="text-xl font-extrabold text-slate-900">Demonstração</h2>
						<p className="mt-1 text-sm font-semibold text-slate-600">Para ver a app antes de falar</p>
						<p className="mt-5 text-4xl font-extrabold text-slate-900">Grátis</p>
						<p className="mt-2 text-sm leading-relaxed text-slate-600">
							Sem conta e sem dados seus: uma loja de exemplo, com vendas, clientes e stock.
						</p>
						<ul className="mt-6 space-y-3 text-slate-700">
							<li className="flex gap-3">
								<Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
								Todas as funcionalidades, sem limites de tempo
							</li>
							<li className="flex gap-3">
								<Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
								Não escreve nada no seu telemóvel para além da demonstração
							</li>
							<li className="flex gap-3">
								<Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
								Pode sair e voltar quando quiser
							</li>
						</ul>
						<div className="mt-7">
							<AppLink className="w-full">Abrir a demonstração</AppLink>
						</div>
					</article>
				</div>
			</section>

			<section className={`${container} py-10 sm:py-14`}>
				<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Perguntas frequentes</h2>
				<dl className="mt-6 grid gap-5 md:grid-cols-2">
					{FAQ.map((item) => (
						<div key={item.q} className="rounded-2xl border border-slate-200 bg-white p-6">
							<dt className="font-bold text-slate-900">{item.q}</dt>
							<dd className="mt-2 leading-relaxed text-slate-600">{item.a}</dd>
						</div>
					))}
				</dl>
			</section>

			<EndBand
				title="Vamos combinar o piloto da sua loja?"
				text="Uma conversa curta chega para perceber o seu caso e propor preço e período — sem compromisso."
				cta={{ to: '/contacto?assunto=piloto', label: 'Falar sobre o piloto' }}
			/>
		</>
	);
}
