import { Link } from 'react-router-dom';
import { PiCrosshair, PiEye, PiHandshake } from 'react-icons/pi';
import { EndBand, PageHeader, Shot, container, textLink, usePageTitle } from '../ui';

const VALUES = [
	{
		icon: PiCrosshair,
		title: 'Feito para o caso real',
		text: 'Loja pequena, internet instável, polegar no ecrã, clientes que voltam semana após semana. Cada decisão passa por este cenário antes de passar por qualquer outra coisa.',
	},
	{
		icon: PiEye,
		title: 'Claro, sem letras pequenas',
		text: 'Os dados são da loja e ficam primeiro no telemóvel. O que o servidor guarda, quem o pode ver e como se sai — tudo escrito para se poder ler.',
	},
	{
		icon: PiHandshake,
		title: 'Ao lado, não por cima',
		text: 'A Caixa não substitui o dono da loja nem a sua forma de trabalhar: tira as contas de cabeça e as folhas de cálculo, e deixa a decisão a quem sabe o negócio.',
	},
];

export function About() {
	usePageTitle('Sobre — Caixa');

	return (
		<>
			<PageHeader
				title="Sobre a Caixa"
				intro="Uma caixa de mercearia em Angola trabalha com números — e quase sempre na cabeça, no caderno ou num telemóvel que não fala com outro. A Caixa existe para mudar isso."
			/>

			<section className="border-y border-slate-200 bg-slate-50">
				<div className={`${container} grid items-center gap-10 py-12 sm:py-16 md:grid-cols-2`}>
					<Shot
						file="produtos.png"
						alt="Ecrã de produtos da Caixa com quantidades e preços"
						className="mx-auto w-full max-w-sm"
					/>
					<div>
						<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
							Começámos por uma pergunta simples
						</h2>
						<p className="mt-4 text-lg leading-relaxed text-slate-600">
							Porque é que uma loja que vende todos os dias não sabe, ao fim do dia, quanto entrou, quem ainda deve e se o
							bate-te ficou bem? As ferramentas que existiam ou eram caras, ou eram de outro país, ou exigiam internet que a
							loja não tem sempre.
						</p>
						<p className="mt-4 text-lg leading-relaxed text-slate-600">
							A Caixa resolve isso no telemóvel que já está no balcão: vende sem internet, junta os telemóveis quando há rede
							e responde às perguntas do dia em segundos.
						</p>
					</div>
				</div>
			</section>

			<section className={`${container} py-12 sm:py-16`}>
				<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Como trabalhamos</h2>
				<div className="mt-8 grid gap-5 md:grid-cols-3">
					{VALUES.map((v) => (
						<article key={v.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
							<v.icon className="h-7 w-7 text-brand-700" aria-hidden="true" />
							<h3 className="mt-4 text-lg font-bold text-slate-900">{v.title}</h3>
							<p className="mt-2 leading-relaxed text-slate-600">{v.text}</p>
						</article>
					))}
				</div>
			</section>

			<section className="border-y border-slate-200 bg-slate-50">
				<div className={`${container} py-12 sm:py-16`}>
					<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">Como a Caixa trata os seus dados</h2>
					<div className="mt-6 max-w-3xl space-y-4 text-lg leading-relaxed text-slate-600">
						<p>
							Os dados da loja começam e ficam no telemóvel. A conta e o servidor servem para juntar os telemóveis da mesma
							loja, para repor a app num aparelho novo e para a cópia de segurança — não para revenda, publicidade ou perfil
							de ninguém.
						</p>
						<p>
							Cada alteração importante fica com o registo de quem a fez, e a loja pode exportar tudo o que tem, quando
							quiser. Escrevemos isto por extenso nos{' '}
							<Link to="/termos" className={textLink}>
								Termos de uso
							</Link>{' '}
							e na{' '}
							<Link to="/privacidade" className={textLink}>
								Política de privacidade
							</Link>
							.
						</p>
					</div>
				</div>
			</section>

			<EndBand
				title="Quer ver a Caixa na sua loja?"
				text="A demonstração abre sem conta; o piloto começa com uma conversa."
				cta={{ to: '/contacto?assunto=demonstracao', label: 'Pedir demonstração' }}
			/>
		</>
	);
}
