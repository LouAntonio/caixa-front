import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { container, usePageTitle } from '../../ui';

/**
 * The shell of the account pages (entrar, criar conta, repor palavra-passe…): one narrow column,
 * the site's header and footer around it, nothing to distract from the one form.
 */
export function AuthCard({
	title,
	intro,
	footer,
	pageTitle,
	children,
}: {
	title: string;
	intro?: string;
	/** The line under the form (a link to the next step). */
	footer?: ReactNode;
	pageTitle: string;
	children: ReactNode;
}) {
	usePageTitle(pageTitle);

	return (
		<div className={`${container} max-w-md py-12 sm:py-16`}>
			<div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-8">
				<Link to="/" className="mb-6 flex items-center justify-center gap-2.5">
					<img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="h-8 w-8" />
					<span className="text-lg font-extrabold tracking-tight text-slate-900">Caixa</span>
				</Link>
				<h1 className="text-center text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
				{intro && <p className="mt-2 text-center leading-relaxed text-slate-600">{intro}</p>}
				<div className="mt-7">{children}</div>
			</div>
			{footer && <p className="mt-6 text-center text-sm leading-relaxed text-slate-600">{footer}</p>}
		</div>
	);
}

/** The form fields share the same look as the contact form. */
export const field =
	'min-h-12 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-brand-700 focus-visible:outline-2 focus-visible:outline-brand-700';

/** The full-width solid button of the auth forms. */
export function AuthSubmit({ busy, children }: { busy: boolean; children: ReactNode }) {
	return (
		<button
			type="submit"
			disabled={busy}
			className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-700 px-6 py-3 font-bold text-white transition-colors duration-200 hover:bg-brand-800 disabled:opacity-60"
		>
			{busy ? 'Aguarde…' : children}
		</button>
	);
}

/** An error the server (or the network) returned, in the form's own words. */
export function AuthError({ message }: { message: string }) {
	if (!message) return null;
	return (
		<p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
			{message}
		</p>
	);
}

/** The success state of a page («check your e-mail», «password changed»…). */
export function AuthOk({ title, text }: { title: string; text: string }) {
	return (
		<div className="rounded-xl border border-brand-700 bg-brand-50 p-5 text-center">
			<h2 className="font-bold text-slate-900">{title}</h2>
			<p className="mt-1.5 text-sm leading-relaxed text-slate-700">{text}</p>
		</div>
	);
}
