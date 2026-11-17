import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter } from 'react-router-dom';
import './index.css';
import { AppProvider } from './app/context';
import { App } from './App';
import { ErrorBoundary } from './app/ErrorBoundary';
import { PinProvider } from './ui/pin';
import { TeamProvider } from './app/team';

// The app reads the phone (IndexedDB), not a server: one retry and a short stale time are enough,
// and nothing refetches just because the window gained focus.
const queryClient = new QueryClient({
	defaultOptions: { queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false } },
});

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<ErrorBoundary>
			<QueryClientProvider client={queryClient}>
				<AppProvider>
					<PinProvider>
						<TeamProvider>
							{/* HashRouter keeps the URLs the service worker and the alerts already use (#/today, #/credit). */}
							<HashRouter>
								<App />
							</HashRouter>
						</TeamProvider>
					</PinProvider>
				</AppProvider>
			</QueryClientProvider>
		</ErrorBoundary>
	</StrictMode>,
);
