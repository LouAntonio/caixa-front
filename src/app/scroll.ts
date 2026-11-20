import { useEffect, type DependencyList } from 'react';

/** Scrolls to the top when it runs — the caller decides what a "navigation" is. */
export function useScrollToTop(deps: DependencyList) {
	useEffect(() => {
		window.scrollTo(0, 0);
	}, deps);
}
