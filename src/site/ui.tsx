import { useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

/** The pages are read on the same phone as the app: one column, generous line height. */
export const container = 'mx-auto w-full max-w-5xl px-5 sm:px-8';

/** Sets the browser title (each page names itself; the home uses the site's). */
export function usePageTitle(title: string) {
	useEffect(() => {
		document.title = title;
	}, [title]);
}

/**
 * A screenshot of the real app (taken from the app itself, not a mock-up). The files live in
 * public/site/shots and are not part of the offline cache of the app.
 */
export function Shot({ file, alt, className = '' }: { file: string; alt: string; className?: string }) {
	return (
		<img
			src={`${import.meta.env.BASE_URL}site/shots/${file}`}
			alt={alt}
			loading="lazy"
			className={`rounded-2xl border border-slate-200 shadow-lg ${className}`}
		/>
	);
}

/** The one solid button of a section (one intent, one CTA). */
export function PrimaryLink({ to, children, className = '' }: { to: string; children: ReactNode; className?: string }) {
	return (
		<Link
			to={to}
			className={`inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-700 px-6 py-3 text-base font-bold text-white shadow-sm transition-colors duration-200 hover:bg-brand-800 ${className}`}
		>
			{children}
		</Link>
	);
}

/** The address of the app on this site (/app/, under the same base path as the site). */
export const APP_HREF = `${import.meta.env.BASE_URL}app/`;

/**
 * Into the app: a plain link, not a router one — the app is a separate tree with its own HashRouter,
 * so this loads the page again (it opens at the last screen, the shop's data is on the phone).
 */
export function AppLink({ children, className = '' }: { children: ReactNode; className?: string }) {
	return (
		<a
			href={APP_HREF}
			className={`inline-flex min-h-12 items-center justify-center rounded-xl bg-brand-700 px-6 py-3 text-base font-bold text-white shadow-sm transition-colors duration-200 hover:bg-brand-800 ${className}`}
		>
			{children}
		</a>
	);
}

/** The quiet alternative next to a CTA (a link, never a second button). */
export const textLink = 'inline-flex min-h-11 items-center font-semibold text-brand-700 underline-offset-4 hover:underline';

/** Big page title used by the inner pages. */
export function PageHeader({ title, intro }: { title: string; intro?: string }) {
	return (
		<header className={`${container} pt-12 pb-8 sm:pt-16`}>
			<h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
			{intro && <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">{intro}</p>}
		</header>
	);
}

/** A titled block of the page (used sparingly — the page should breathe). */
export function Section({ title, intro, children }: { title?: string; intro?: string; children: ReactNode }) {
	return (
		<section className={`${container} py-10 sm:py-14`}>
			{title && <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>}
			{intro && <p className="mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">{intro}</p>}
			{children && <div className={title || intro ? 'mt-8' : ''}>{children}</div>}
		</section>
	);
}

/** The closing band of a page: one sentence, one CTA. The app CTA must be a plain link (see AppLink). */
export function EndBand({ title, text, cta }: { title: string; text: string; cta: { to: string; label: string } }) {
	return (
		<section className="border-t border-slate-200 bg-slate-50">
			<div className={`${container} py-12 text-center sm:py-16`}>
				<h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h2>
				<p className="mx-auto mt-3 max-w-2xl text-lg leading-relaxed text-slate-600">{text}</p>
				<div className="mt-7">
					{cta.to === APP_HREF ? <AppLink>{cta.label}</AppLink> : <PrimaryLink to={cta.to}>{cta.label}</PrimaryLink>}
				</div>
			</div>
		</section>
	);
}
