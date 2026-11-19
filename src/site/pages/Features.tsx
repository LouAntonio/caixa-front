import {
	PiArrowsClockwise as ArrowsClockwise,
	PiCreditCard as CreditCard,
	PiPackage as Package,
	PiReceipt as Receipt,
	PiShieldCheck as ShieldCheck,
	PiWifiSlash as WifiSlash,
} from 'react-icons/pi';
import { APP_HREF, EndBand, PageHeader, Shot, container, textLink, usePageTitle } from '../ui';

/** One screen of the app per area: the screenshots are of the real app, not drawings. */
const AREAS = {
	vender: {
		icon: WifiSlash,
		title: 'Vender, com ou sem internet',
		shot: 'vender.png',
		alt: 'Ecrã de venda da Caixa com os produtos e o total da sacola',
		text: 'O ecrã de venda abre nos produtos mais usados: toque, quantidade, cobrar. A venda fica registada na hora, e a internet é apenas o que a leva aos outros telemóveis.',
		bullets: [
			'Numerário, Multicaixa Express, KWiK, transferência, cartão e crédito',
			'Leitura de código de barras e procura rápida',
			'Vendas a crédito com prazo, como o cliente combinou',
			'Devoluções ligadas à venda original',
		],
	},
	clientes: {
		icon: CreditCard,
		title: 'Clientes e crédito',
		shot: 'clientes.png',
		alt: 'Ecrã de clientes da Caixa com os saldos em aberto',
		text: 'Quem deve, quanto, desde quando e para quando. A app avisa quem está atrasado e quem paga hoje, e cada pagamento fica ligado ao que o cliente comprou.',
		bullets: [
			'Saldo de cada cliente, com o que está por pagar',
			'Prazos de 7, 15 ou 30 dias, ou data à escolha',
			'Recebimentos por numerário, devolução ou transferência',
			'Lembretes de cobrança com um toque (WhatsApp)',
		],
	},
	produtos: {
		icon: Package,
		title: 'Produtos, stock e fornecedores',
		shot: 'produtos.png',
		alt: 'Ecrã de produtos da Caixa com quantidades e preços',
		text: 'O stock não se escreve à mão: é o que entrou pelas compras menos o que saiu pelas vendas e devoluções. As compras a fornecedores e os pagamentos também ficam registados.',
		bullets: [
			'Preço, quantidade, unidade e código de barras',
			'Compras a fornecedores, com ou sem prazo',
			'Movimentações de stock com motivo (avaria, contagem…)',
			'Arquivar produtos sem apagar o histórico',
		],
	},
	hoje: {
		icon: Receipt,
		title: 'Hoje, a semana, o mês',
		shot: 'hoje.png',
		alt: 'Ecrã «Hoje» da Caixa com o resumo do dia',
		text: 'O ecrã «Hoje» responde às perguntas de sempre: quanto entrou, o que está por tratar e como está a loja. Os relatórios abrem a partir do mesmo sítio.',
		bullets: [
			'Vendas do dia por forma de pagamento',
			'Semana, mês e ficha da loja (com impressão)',
			'Contas da loja: entradas, saídas e lucro',
			'Procurar qualquer venda passada',
		],
	},
	loja: {
		icon: ArrowsClockwise,
		title: 'A loja toda, em todos os telemóveis',
		shot: 'mais.png',
		alt: 'Ecrã «Mais» da Caixa com as definições da loja',
		text: 'Cada telefone da loja trabalha primeiro no seu. Quando há rede, as alterações sobem e as dos outros descem, juntas pelas regras certas, sem ninguém perder o que registou.',
		bullets: [
			'Funcionários com PIN no próprio telemóvel',
			'Vendas e pagamentos contam uma vez, em conjunto',
			'Alterações de produtos e preços: fica a mais recente',
			'Cópias de segurança para repor num telemóvel novo',
		],
	},
	seguranca: {
		icon: ShieldCheck,
		title: 'Segurança e privacidade',
		shot: 'relatorio.png',
		alt: 'Relatório semanal da Caixa aberto num separador',
		text: 'Os dados começam e ficam no telemóvel. A conta serve para juntar os telemóveis da loja e para repor a app; cada acção deixa registo, para se perceber quem fez o quê.',
		bullets: [
			'Palavra-passe e verificação de e-mail na conta',
			'Cada alteração importante fica no histórico da loja',
			'Os dados não se vendem nem se usam para anúncios',
			'Termos e privacidade escritos para se lerem',
		],
	},
};

/** The type of one area, wherever it comes from in AREAS. */
type Area = (typeof AREAS)[keyof typeof AREAS];

/** The list under each area: a short brand rule instead of a bullet dot. */
function Bullets({ items }: { items: string[] }) {
	return (
		<ul className="mt-4 space-y-2">
			{items.map((b) => (
				<li key={b} className="flex gap-2.5 text-slate-700">
					<span className="mt-2.5 h-0.5 w-2.5 shrink-0 bg-brand-700" aria-hidden="true" />
					{b}
				</li>
			))}
		</ul>
	);
}

/** Text and screen side by side (the reading order stays text first in the markup). */
function Split({ area, shotFirst = false, tint = false }: { area: Area; shotFirst?: boolean; tint?: boolean }) {
	return (
		<section className={tint ? 'border-y border-slate-200 bg-slate-50' : undefined}>
			<div className={`${container} grid items-center gap-8 py-12 sm:py-14 md:grid-cols-2 md:gap-12`}>
				<div>
					<area.icon className="h-8 w-8 text-brand-700" aria-hidden="true" />
					<h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{area.title}</h2>
					<p className="mt-4 text-lg leading-relaxed text-slate-600">{area.text}</p>
					<Bullets items={area.bullets} />
				</div>
				<div className={shotFirst ? 'md:order-first' : undefined}>
					<Shot file={area.shot} alt={area.alt} className="mx-auto w-full max-w-[16rem]" />
				</div>
			</div>
		</section>
	);
}

export function Features() {
	usePageTitle('Funcionalidades · Caixa');

	return (
		<>
			<PageHeader
				title="Funcionalidades"
				intro="O que a Caixa faz, pela ordem em que uma loja precisa. Tudo pensado para o ecrã de um telemóvel, com o polegar."
			/>

			<Split area={AREAS.vender} />

			{/* Two areas that belong together, each with its own screen on top. */}
			<section className="border-y border-slate-200 bg-slate-50">
				<div className={`${container} grid gap-6 py-12 sm:py-14 md:grid-cols-2`}>
					{[AREAS.clientes, AREAS.produtos].map((area) => (
						<article key={area.title} className="rounded-2xl border border-slate-200 bg-white p-6">
							<Shot file={area.shot} alt={area.alt} className="mx-auto w-36" />
							<area.icon className="mt-6 h-7 w-7 text-brand-700" aria-hidden="true" />
							<h2 className="mt-4 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{area.title}</h2>
							<p className="mt-3 leading-relaxed text-slate-600">{area.text}</p>
							<Bullets items={area.bullets} />
						</article>
					))}
				</div>
			</section>

			<Split area={AREAS.hoje} shotFirst />
			<Split area={AREAS.loja} tint />

			{/* The screens stacked under their text, not beside it: a different rhythm before
			    the close. */}
			<section className={`${container} py-12 sm:py-14`}>
				<div className="max-w-3xl">
					<AREAS.seguranca.icon className="h-8 w-8 text-brand-700" aria-hidden="true" />
					<h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{AREAS.seguranca.title}</h2>
					<p className="mt-4 text-lg leading-relaxed text-slate-600">{AREAS.seguranca.text}</p>
					<Bullets items={AREAS.seguranca.bullets} />
				</div>
				<Shot file={AREAS.seguranca.shot} alt={AREAS.seguranca.alt} className="mx-auto mt-9 w-full max-w-[16rem]" />
			</section>

			<section className={`${container} pb-4`}>
				<p className="text-slate-600">
					Quer ver com os seus dados? A demonstração abre sem conta.{' '}
					<a href={APP_HREF} className={textLink}>
						Abrir a app
					</a>
				</p>
			</section>

			<EndBand
				title="Falta alguma coisa para o seu caso?"
				text="Diga-nos como a sua loja trabalha e respondemos com uma demonstração feita à medida."
				cta={{ to: '/contacto?assunto=demonstracao', label: 'Falar connosco' }}
			/>
		</>
	);
}
