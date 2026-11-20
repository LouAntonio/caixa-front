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
import { Reveal } from '../Reveal';
import { Talao } from '../Talao';
import { APP_HREF, AppLink, EndBand, Section, Shot, container, textLink, usePageTitle } from '../ui';

/** How a shop starts: three verbs, in order, on one line. */
const STEPS = [
	{
		title: 'Abre a app',
		text: 'No telemóvel, no navegador. A demonstração abre já; para sincronizar, crie a sua conta para o app abrir e sincronizar.',
	},
	{
		title: 'Regista as vendas',
		text: 'Toque no produto, escolha a forma de pagamento e confirme. Funciona com ou sem internet.',
	},
	{
		title: 'Liga os telemóveis',
		text: 'Cada telemóvel da loja entra na mesma conta; as vendas de todos ficam em conjunto.',
	},
];

export function Home() {
	usePageTitle('Caixa · A caixa da sua loja no telemóvel');

	return (
		<>
			{/* Hero: what it is, for whom, and the one action. Text on the wide side, the real
			    screen on the narrow one; below lg everything stacks. */}
			<section className={`${container} grid items-center gap-10 pb-12 pt-14 sm:pb-16 sm:pt-20 lg:grid-cols-12 lg:gap-14`}>
				<div className="lg:col-span-7">
					<h1 className="max-w-xl text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
						A caixa da loja, <span className="text-brand-700">no telemóvel</span>.
					</h1>
					<p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
						Venda, cobre a crédito, acompanhe o stock e feche o dia, mesmo sem internet. Feita para as lojas de Angola.
					</p>
					<div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
						<AppLink>Abrir a app</AppLink>
						<Link to="/contacto" className={textLink}>
							Falar connosco
						</Link>
					</div>
				</div>
				<div className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
					<div className="absolute inset-x-8 inset-y-6 rounded-2xl bg-brand-50" aria-hidden="true" />
					<Shot
						file="vender.png"
						alt="Ecrã «Vender» da Caixa com os produtos da loja prontos para tocar e vender"
						className="relative mx-auto w-full max-w-[17rem]"
					/>
				</div>
			</section>

			{/* The six things a shopkeeper asks first, on one unequal board: a tinted cell, a
			    sentence set large, a real screen, and the rest quiet. */}
			<section className="border-y border-slate-200 bg-slate-50">
				<div className={`${container} py-12 sm:py-16`}>
					<h2 className="max-w-2xl text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
						Tudo o que a loja faz num dia, num só sítio
					</h2>

					<div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
						<Reveal as="article" className="rounded-2xl border border-brand-100 bg-brand-50 p-6 lg:col-span-5">
							<WifiSlash className="h-7 w-7 text-brand-700" aria-hidden="true" />
							<h3 className="mt-4 text-lg font-bold text-slate-900">Sem internet, sem desculpa</h3>
							<p className="mt-2 leading-relaxed text-slate-600">
								A venda entra na hora, mesmo com a rede em baixo. Quando a internet volta, os telemóveis da loja ficam
								iguais.
							</p>
						</Reveal>

						<Reveal as="article" delay={50} className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-4">
							<h3 className="text-balance text-xl font-extrabold leading-snug tracking-tight text-slate-900 sm:text-2xl">
								O que a colega registou no outro telemóvel aparece no seu
							</h3>
							<p className="mt-3 leading-relaxed text-slate-600">Cada registo guarda-se uma vez só.</p>
						</Reveal>

						<Reveal
							as="article"
							delay={50}
							className="rounded-2xl border border-slate-200 bg-white p-4 sm:col-span-2 lg:col-span-3 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:p-5"
						>
							<Shot
								file="clientes.png"
								alt="Ecrã de clientes da Caixa com os saldos em aberto"
								className="mx-auto w-44 border-0 shadow-none lg:w-full"
							/>
						</Reveal>

						<Reveal as="article" delay={100} className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">
							<TrendUp className="h-7 w-7 text-brand-700" aria-hidden="true" />
							<h3 className="mt-4 text-lg font-bold text-slate-900">Hoje, o que importa</h3>
							<p className="mt-2 leading-relaxed text-slate-600">
								Vendas do dia, o que está por cobrar e o que a loja lucrou, sem folhas de cálculo.
							</p>
						</Reveal>

						<Reveal as="article" delay={150} className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">
							<Package className="h-7 w-7 text-brand-700" aria-hidden="true" />
							<h3 className="mt-4 text-lg font-bold text-slate-900">Produtos e stock</h3>
							<p className="mt-2 leading-relaxed text-slate-600">
								Preços, quantidades, fornecedores e compras. O stock é calculado a partir das suas movimentações.
							</p>
						</Reveal>

						<Reveal as="article" delay={150} className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3">
							<Receipt className="h-7 w-7 text-brand-700" aria-hidden="true" />
							<h3 className="mt-4 text-lg font-bold text-slate-900">Fecho de caixa</h3>
							<p className="mt-2 leading-relaxed text-slate-600">
								Conta o dinheiro no fim do dia, por forma de pagamento, e guarda o histórico de cada fecho.
							</p>
						</Reveal>

						<Reveal as="article" delay={200} className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-12">
							<div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
								<div className="flex items-center gap-3 sm:w-52 sm:shrink-0">
									<ShieldCheck className="h-7 w-7 text-brand-700" aria-hidden="true" />
									<h3 className="text-lg font-bold text-slate-900">Os dados são seus</h3>
								</div>
								<p className="leading-relaxed text-slate-600 sm:pt-1.5">
									Primeiro no telemóvel, depois na sua cópia de segurança. Sem anúncios, sem revenda de dados.
								</p>
							</div>
						</Reveal>
					</div>

					<p className="mt-8">
						<Link to="/funcionalidades" className={textLink}>
							Ver todas as funcionalidades
						</Link>
					</p>
				</div>
			</section>

			{/* How it works: no numbered circles, one line with a mark where each step starts. */}
			<Section title="Como funciona" intro="Nada de instalações complicadas nem treinos longos.">
				<ol className="relative grid gap-8 sm:grid-cols-3 sm:gap-6">
					<div aria-hidden="true" className="absolute inset-x-0 top-0 hidden h-px bg-slate-300 sm:block" />
					{STEPS.map((step) => (
						<li key={step.title} className="relative pt-6">
							<span aria-hidden="true" className="absolute left-0 top-0 h-0.5 w-12 bg-brand-700" />
							<h3 className="text-lg font-bold text-slate-900">{step.title}</h3>
							<p className="mt-2 leading-relaxed text-slate-600">{step.text}</p>
						</li>
					))}
				</ol>
			</Section>

			{/* The receipt: what the till prints, in the product's own type. */}
			<section className={`${container} py-10 sm:py-14`}>
				<div className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
					<div>
						<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
							Registada na hora, com o talão do costume
						</h2>
						<p className="mt-4 text-lg leading-relaxed text-slate-600">
							Cada venda dá o seu talão: o que saiu do stock, como foi pago e o troco. Vai para o WhatsApp do cliente com as
							mesmas palavras de sempre e fica no histórico, para o dia do fecho.
						</p>
					</div>
					<Reveal delay={60}>
						<Talao
							lines={[
								{ name: 'Arroz 5 kg', qty: '2', amount: '6 400 Kz' },
								{ name: 'Sabão em pó 1 kg', qty: '1', amount: '1 850 Kz' },
								{ name: 'Pão', qty: '6', amount: '600 Kz' },
							]}
							total="8 850 Kz"
							paid="10 000 Kz"
							change="1 150 Kz"
						/>
					</Reveal>
				</div>
			</section>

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
							cada telefone, sem apagar o que ninguém pode perder: os factos (vendas, pagamentos, stock) só avançam.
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
								Cada alteração é de quem a fez, e há registo de tudo.
							</li>
						</ul>
					</div>
				</div>
			</section>

			<EndBand
				title="O shop começa com a sua conta"
				text="A demonstração abre num toque, traga a sua conta — o app abrir-se-á com o shop."
				cta={{ to: APP_HREF, label: 'Abrir a app' }}
			/>
		</>
	);
}
