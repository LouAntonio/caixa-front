import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { PiList as MenuIcon, PiX as CloseIcon } from 'react-icons/pi';
import { APP_HREF, container } from './ui';

const NAV = [
	{ to: '/funcionalidades', label: 'Funcionalidades' },
	{ to: '/precos', label: 'Preços' },
	{ to: '/sobre', label: 'Sobre' },
	{ to: '/contacto', label: 'Contacto' },
];

const navClass = ({ isActive }: { isActive: boolean }) =>
	`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold transition-colors duration-200 ${
		isActive ? 'text-brand-700' : 'text-slate-700 hover:text-slate-900'
	}`;

/** Header and footer shared by every institutional page (the app at /app has its own chrome). */
export function SiteLayout() {
	const [open, setOpen] = useState(false);

	return (
		<div className="flex min-h-dvh flex-col bg-white">
			<header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
				<div className={`${container} flex h-16 items-center justify-between gap-4`}>
					<Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
						<img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="h-8 w-8" />
						<span className="text-lg font-extrabold tracking-tight text-slate-900">Caixa</span>
					</Link>

					<nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
						{NAV.map((item) => (
							<NavLink key={item.to} to={item.to} className={navClass}>
								{item.label}
							</NavLink>
						))}
					</nav>

					<div className="hidden items-center gap-4 md:flex">
						<Link to="/entrar" className="text-sm font-semibold text-slate-700 hover:text-slate-900">
							Entrar
						</Link>
						<a
							href={APP_HREF}
							className="inline-flex min-h-10 items-center rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white transition-colors duration-200 hover:bg-brand-800"
						>
							Abrir a app
						</a>
					</div>

					<button
						type="button"
						className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-700 md:hidden"
						aria-expanded={open}
						aria-label={open ? 'Fechar menu' : 'Abrir menu'}
						onClick={() => setOpen((v) => !v)}
					>
						{open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
					</button>
				</div>

				{open && (
					<nav aria-label="Principal (móvel)" className="border-t border-slate-200 bg-white pb-4 md:hidden">
						<div className={`${container} flex flex-col gap-1 pt-3`}>
							{NAV.map((item) => (
								<NavLink key={item.to} to={item.to} className={navClass} onClick={() => setOpen(false)}>
									{item.label}
								</NavLink>
							))}
							<Link to="/entrar" className={navClass({ isActive: false })} onClick={() => setOpen(false)}>
								Entrar
							</Link>
							<a
								href={APP_HREF}
								className="mt-2 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-700 px-4 py-2 text-sm font-bold text-white"
								onClick={() => setOpen(false)}
							>
								Abrir a app
							</a>
						</div>
					</nav>
				)}
			</header>

			<main className="flex-1">
				<Outlet />
			</main>

			<footer className="border-t border-slate-200 bg-slate-50">
				<div className={`${container} grid gap-8 py-10 sm:grid-cols-3`}>
					<div>
						<div className="flex items-center gap-2.5">
							<img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="h-7 w-7" />
							<span className="font-extrabold text-slate-900">Caixa</span>
						</div>
						<p className="mt-3 text-sm leading-relaxed text-slate-600">
							A caixa da sua loja no telemóvel. Funciona sem internet e sincroniza os telemóveis da mesma loja quando há rede.
						</p>
					</div>
					<nav aria-label="Rodapé" className="flex flex-col gap-2 text-sm">
						<Link to="/funcionalidades" className="font-semibold text-slate-700 hover:text-slate-900">
							Funcionalidades
						</Link>
						<Link to="/precos" className="font-semibold text-slate-700 hover:text-slate-900">
							Preços e piloto
						</Link>
						<Link to="/sobre" className="font-semibold text-slate-700 hover:text-slate-900">
							Sobre
						</Link>
						<Link to="/contacto" className="font-semibold text-slate-700 hover:text-slate-900">
							Contacto
						</Link>
					</nav>
					<nav aria-label="Legal" className="flex flex-col gap-2 text-sm">
						<Link to="/termos" className="font-semibold text-slate-700 hover:text-slate-900">
							Termos de uso
						</Link>
						<Link to="/privacidade" className="font-semibold text-slate-700 hover:text-slate-900">
							Política de privacidade
						</Link>
						<a href={APP_HREF} className="font-semibold text-brand-700 hover:underline">
							Abrir a app
						</a>
					</nav>
				</div>
				<div className={`${container} border-t border-slate-200 py-5 text-sm text-slate-500`}>
					© {new Date().getFullYear()} Caixa · feito para lojas em Angola.
				</div>
			</footer>
		</div>
	);
}
