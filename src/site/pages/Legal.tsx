import { Link } from 'react-router-dom';
import { LEGAL_DOCS, legalDoc, type LegalDocId } from '../../legal/documents';
import { Markdown } from '../../ui/Markdown';
import { container, usePageTitle } from '../ui';

const TITLES: Record<LegalDocId, string> = {
	termos: 'Termos de uso',
	privacidade: 'Política de privacidade',
	piloto: 'Condições do piloto',
	credito: 'Condições de crédito e stock',
};

const INTROS: Record<LegalDocId, string> = {
	termos: 'As regras de usar a Caixa, escritas para se lerem.',
	privacidade: 'O que guardamos, porquê, e o que é seu.',
	piloto: 'O que está incluído no período de piloto da sua loja.',
	credito: 'Como a app trata vendas a crédito, prazos e stock.',
};

/** The URL of each document (the footer links to /termos and /privacidade). */
const PATHS: Record<LegalDocId, string> = {
	termos: '/termos',
	privacidade: '/privacidade',
	piloto: '/condicoes-do-piloto',
	credito: '/condicoes-credito-stock',
};

/** One legal document, straight from docs/legal (the same text the app shows offline). */
export function Legal({ id }: { id: LegalDocId }) {
	usePageTitle(`${TITLES[id]} · Caixa`);

	return (
		<article className={`${container} max-w-3xl pb-16 pt-12`}>
			<nav aria-label="Documentos legais" className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
				{LEGAL_DOCS.map((doc) => (
					<Link
						key={doc.id}
						to={PATHS[doc.id]}
						className={doc.id === id ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900'}
						aria-current={doc.id === id ? 'page' : undefined}
					>
						{TITLES[doc.id]}
					</Link>
				))}
			</nav>

			<header className="mt-8 border-b border-slate-200 pb-6">
				<h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{TITLES[id]}</h1>
				<p className="mt-2 text-lg text-slate-600">{INTROS[id]}</p>
			</header>

			<div className="mt-8">
				<Markdown source={legalDoc(id).body} />
			</div>

			<p className="mt-10 border-t border-slate-200 pt-6 text-sm text-slate-500">
				Dúvidas sobre este documento?{' '}
				<Link to="/contacto" className="font-semibold text-brand-700 underline-offset-4 hover:underline">
					Falar connosco
				</Link>
				.
			</p>
		</article>
	);
}
