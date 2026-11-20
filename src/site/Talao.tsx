/**
 * The torn edge of the paper, as one polygon computed once: teeth 5% wide, 8px deep, at the top
 * and at the bottom (the sides stay straight, like a strip leaving the printer). The clip also
 * removes the shadow, so the sheet floats over a second one, offset, instead.
 */
const TEETH = 20;
const STEP = 100 / (TEETH * 2);
const tornEdge = (fromTop: boolean) =>
	Array.from({ length: TEETH * 2 + 1 }, (_, i) => {
		const x = fromTop ? i * STEP : 100 - i * STEP;
		const high = fromTop ? i % 2 === 0 : i % 2 === 0;
		const y = fromTop ? (high ? '8px' : '0') : high ? 'calc(100% - 8px)' : '100%';
		return `${Number(x.toFixed(2))}% ${y}`;
	}).join(', ');
const TORN = `polygon(${tornEdge(true)}, ${tornEdge(false)})`;

/** One line of the receipt: what left the shelf, how many, and what it came to. */
type Line = { name: string; qty: string; amount: string };

/**
 * The receipt, drawn with the product's own paper: IBM Plex Mono (what the till counts), dashed
 * rules, the torn edge. No photograph, no drawing, no browser default — this is the site's
 * signature artifact, and the numbers add up the way a shopkeeper would check them.
 */
export function Talao({ lines, total, paid, change }: { lines: Line[]; total: string; paid: string; change: string }) {
	return (
		<div className="relative mx-auto w-full max-w-[19rem] -rotate-1">
			<div aria-hidden="true" className="absolute inset-0 translate-x-2 translate-y-2 bg-brand-100" style={{ clipPath: TORN }} />
			<div className="relative bg-white px-6 pb-7 pt-6 font-mono text-xs leading-relaxed text-slate-800" style={{ clipPath: TORN }}>
				<p className="text-center text-sm font-semibold tracking-[0.25em] text-brand-700">CAIXA</p>
				<p className="mt-1 text-center text-[0.65rem] uppercase tracking-widest text-slate-500">Talão de venda</p>

				<div className="my-3 border-t border-dashed border-slate-300" />

				<ul className="space-y-1.5">
					{lines.map((line) => (
						<li key={line.name} className="flex items-baseline justify-between gap-3">
							<span className="truncate">
								{line.name} <span className="text-slate-500">× {line.qty}</span>
							</span>
							<span className="shrink-0 tabular-nums">{line.amount}</span>
						</li>
					))}
				</ul>

				<div className="my-3 border-t border-dashed border-slate-300" />

				<p className="flex items-baseline justify-between text-sm font-semibold">
					<span>TOTAL</span>
					<span className="tabular-nums">{total}</span>
				</p>
				<p className="mt-1.5 flex justify-between text-slate-600">
					<span>Numerário</span>
					<span className="tabular-nums">{paid}</span>
				</p>
				<p className="flex justify-between text-slate-600">
					<span>Troco</span>
					<span className="tabular-nums">{change}</span>
				</p>

				<div className="my-3 border-t border-dashed border-slate-300" />

				<p className="text-center text-slate-500">Talão não fiscal</p>
				<p className="mt-0.5 text-center text-slate-500">Obrigado pela preferência.</p>
			</div>
		</div>
	);
}
