import { Link } from 'react-router-dom';
import {
	PiArrowsClockwise as ArrowsClockwise,
	PiClock as Clock,
	PiPackage as Package,
	PiReceipt as Receipt,
	PiShieldCheck as ShieldCheck,
	PiTrendUp as TrendUp,
	PiWifiSlash as WifiSlash,
} from 'react-icons/pi';
import { AppLink, Section, Shot, container, textLink, usePageTitle } from '../ui';

const HIGHLIGHTS = [
	{
		icon: WifiSlash,
		title: 'Sem internet, sem desculpa',
		text: 'A venda entra na hora, mesmo com a rede em baixo. Quando a internet volta, os telemóveis da loja ficam iguais.',
	},
	{
		icon: ArrowsClockwise,
		title: 'Vários telemóveis, uma loja',
		text: 'O que a colega registou no outro telemóvel aparece no seu. Cada registo guarda-se uma vez só.',
	},
	{
		icon: TrendUp,
		title: 'Hoje, o que importa',
		text: 'Vendas do dia, o que está por cobrar e o que a loja lucrou — sem folhas de cálculo.',
	},
	{
		icon: Package,
		title: 'Produtos e stock',
		text: 'Preços, quantidades, fornecedores e compras. O stock é calculado a partir das suas movimentações.',
	},
	{
		icon: Receipt,
		title: 'Fecho de caixa',
		text: 'Conta o dinheiro no fim do dia, por forma de pagamento, e guarda o histórico de cada fecho.',
	},
	{
		icon: ShieldCheck,
		title: 'Os dados são seus',
		text: 'Primeiro no telemóvel, depois na sua cópia de segurança. Sem anúncios, sem revenda de dados.',
	},
];

export function Home() {
	usePageTitle('Caixa — A caixa da sua loja no telemóvel');

	return (
		<>
			{/* Hero: what it is, for whom, and the one action. */}
			<section className={`${container} grid items-center gap-10 py-12 sm:py-16 md:grid-cols-2 md:gap-14`}>
				<div>
					<h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
						A caixa da sua loja <span className="text-brand-700">no telemóvel</span>.
					</h1>
					<p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
						Venda, cobre a crédito, acompanhe o stock e feche o dia. A Caixa funciona sem internet e sincroniza os telemóveis da
						mesma loja quando há rede — feita para as lojas de Angola.
					</p>
					<div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
						<AppLink>Abrir a app</AppLink>
						<Link to="/contacto" className={textLink}>
							Pedir uma demonstração
						</Link>
					</div>
					<p className="mt-6 text-sm font-semibold text-slate-500">
						Experimente já: a demonstração abre sem conta e os dados ficam só no seu telemóvel.
					</p>
				</div>
				<div className="relative mx-auto w-full max-w-sm">
					<div className="absolute inset-6 rounded-[2.5rem] bg-brand-100 blur-2xl" aria-hidden="true" />
					<Shot
						file="vender.png"
						alt="Ecrã «Vender» da Caixa com os produtos da loja prontos para tocar e vender"
						className="relative mx-auto w-full max-w-[19rem]"
					/>
				</div>
			</section>

			{/* The six things a shopkeeper asks first. */}
			<section className="border-y border-slate-200 bg-slate-50">
				<div className={`${container} py-12 sm:py-16`}>
					<h2 className="max-w-2xl text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
						Tudo o que a loja faz num dia, num só sítio
					</h2>
					<div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{HIGHLIGHTS.map((h) => (
							<article key={h.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
								<h.icon className="h-7 w-7 text-brand-700" aria-hidden="true" />
								<h3 className="mt-4 text-lg font-bold text-slate-900">{h.title}</h3>
								<p className="mt-2 leading-relaxed text-slate-600">{h.text}</p>
							</article>
						))}
					</div>
					<p className="mt-8">
						<Link to="/funcionalidades" className={textLink}>
							Ver todas as funcionalidades
						</Link>
					</p>
				</div>
			</section>

			{/* How it works, in three steps. */}
			<Section title="Como funciona" intro="Nada de instalações complicadas nem treinos longos.">
				<ol className="grid gap-6 sm:grid-cols-3">
					{[
						{
							n: '1',
							title: 'Abre a app',
							text: 'No telemóvel, no navegador. A demonstração abre já; para sincronizar, crie a sua conta.',
						},
						{
							n: '2',
							title: 'Regista as vendas',
							text: 'Toque no produto, escolha a forma de pagamento e confirme. Funciona com ou sem internet.',
						},
						{
							n: '3',
							title: 'Liga os telemóveis',
							text: 'Cada telemóvel da loja entra na mesma conta; as vendas de todos ficam em conjunto.',
						},
					].map((step) => (
						<li key={step.n} className="rounded-2xl border border-slate-200 bg-white p-6">
							<span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
								{step.n}
							</span>
							<h3 className="mt-4 text-lg font-bold text-slate-900">{step.title}</h3>
							<p className="mt-2 leading-relaxed text-slate-600">{step.text}</p>
						</li>
					))}
				</ol>
			</Section>

			{/* Offline, in one picture. */}
			<section className="border-y border-slate-200 bg-slate-50">
				<div className={`${container} grid items-center gap-10 py-12 sm:py-16 md:grid-cols-2`}>
					<Shot
						file="hoje.png"
						alt="Ecrã «Hoje» da Caixa com as vendas do dia e o estado da loja"
						className="mx-auto w-full max-w-md"
					/>
					<div>
						<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">A rede cai? A loja continua.</h2>
						<p className="mt-4 text-lg leading-relaxed text-slate-600">
							Tudo se escreve primeiro no telemóvel, como sempre. O servidor guarda a cópia da loja e junta as alterações de
							cada telefone — sem apagar o que ninguém pode perder: os factos (vendas, pagamentos, stock) só avançam.
						</p>
						<ul className="mt-5 space-y-2 text-slate-700">
							<li className="flex gap-2.5">
								<Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
								Fila de alterações pendente até haver rede.
							</li>
							<li className="flex gap-2.5">
								<ArrowsClockwise className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
								Cada telemóvel recebe o que os outros mudaram, na ordem certa.
							</li>
							<li className="flex gap-2.5">
								<ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
								Cada alteração é de quem a fez — há registo de tudo.
							</li>
						</ul>
					</div>
				</div>
			</section>

			<section className={`${container} py-12 text-center sm:py-16`}>
				<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Experimente com os dados da sua loja</h2>
				<p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">
					A demonstração abre num toque, sem conta. Quando quiser levar para o dia a dia, fale connosco — o piloto acompanha a
					entrada dos seus dados.
				</p>
				<div className="mt-7 flex justify-center">
					<AppLink>Ver a demonstração</AppLink>
				</div>
			</section>
		</>
	);
}
