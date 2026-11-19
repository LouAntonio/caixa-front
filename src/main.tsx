import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, HashRouter } from 'react-router-dom';
// One voice for the whole product (site and app): Manrope speaks, IBM Plex Mono counts (Kz).
// Self-hosted, because the security policy only allows our own files (font-src 'self').
import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-ext-400.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-ext-600.css';
import './index.css';
import { AppProvider } from './app/context';
import { App } from './App';
import { ErrorBoundary } from './app/ErrorBoundary';
import { PinProvider } from './ui/pin';
import { TeamProvider } from './app/team';
import { SessionGate } from './app/session';
import { SyncBridge } from './app/SyncBridge';
import { Site } from './site/Site';

// The app reads the phone (IndexedDB), not a server: one retry and a short stale time are enough,
// and nothing refetches just because the window gained focus. The site shares this client (its
// few requests: contact form, session).
const queryClient = new QueryClient({
	defaultOptions: { queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false } },
});

// The site and GitHub Pages (tests) can live under a base path (/caixa-e2e/); both routers must
// strip it before matching ("/caixa-e2e/app/" → "/app/").
const base = import.meta.env.BASE_URL;
const basename = base === '/' ? undefined : base.replace(/\/+$/, '');
const here =
	(basename && window.location.pathname.startsWith(basename)
		? window.location.pathname.slice(basename.length)
		: window.location.pathname) || '/';
const inApp = here === '/app' || here.startsWith('/app/');

/**
 * The app itself, at /app on the same site as the institutional pages — and the only place with
 * a HashRouter (its URLs are the ones the service worker and the alerts already use: /app/#/sell).
 * A Router cannot be rendered inside another Router, so the two trees are mounted one at a time:
 * this page's path decides which one, and going from one to the other loads the page again.
 */
function AppTree() {
	return (
		<HashRouter>
			<SessionGate>
				<AppProvider>
					<SyncBridge />
					<PinProvider>
						<TeamProvider>
							<App />
						</TeamProvider>
					</PinProvider>
				</AppProvider>
			</SessionGate>
		</HashRouter>
	);
}

/** The institutional pages (and the account flows from the e-mails) under one BrowserRouter. */
function SiteTree() {
	return (
		<BrowserRouter basename={basename}>
			<Site />
		</BrowserRouter>
	);
}

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<ErrorBoundary>
			<QueryClientProvider client={queryClient}>{inApp ? <AppTree /> : <SiteTree />}</QueryClientProvider>
		</ErrorBoundary>
	</StrictMode>,
);
