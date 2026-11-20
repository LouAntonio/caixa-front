import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * A section of the site enters as it is seen, never before: the element is marked in the layout
 * effect (before the first paint, so nothing flashes) and revealed when it reaches the viewport.
 *
 * With reduced motion, or without IntersectionObserver, it is never marked: the content is just
 * there, which is also what a screenshot and a screen reader find.
 */
export function useReveal<T extends HTMLElement>(delayMs = 0) {
	const ref = useRef<T | null>(null);

	useLayoutEffect(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		el.classList.add('reveal');
		if (delayMs > 0) el.style.setProperty('--reveal-delay', `${delayMs}ms`);

		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					el.classList.add('reveal-on');
					observer.disconnect();
				}
			},
			{ threshold: 0.15 },
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, [delayMs]);

	return ref;
}

/** The same, as an element of the page (an article of the board, a section). */
export function Reveal({
	as,
	delay = 0,
	className,
	children,
}: {
	as?: 'div' | 'article' | 'section';
	delay?: number;
	className?: string;
	children: ReactNode;
}) {
	const ref = useReveal<HTMLDivElement>(delay);
	// One intrinsic tag at runtime; the cast keeps the ref typed as the div it renders.
	const Tag = (as ?? 'div') as 'div';
	return (
		<Tag ref={ref} className={className}>
			{children}
		</Tag>
	);
}
