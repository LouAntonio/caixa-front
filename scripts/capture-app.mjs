/**
 * Screenshots of the app's own screens for reviewing the design (the site's shots live in
 * public/site/shots and are taken by capture-shots.mjs): the real app in its demo, one per tab,
 * on the phone and on the desk. Reduced motion is emulated so windows and lists are captured as
 * they are. Output goes outside the repository.
 *
 * The capture goes through raw CDP with the viewport grown to the page's height: Playwright's
 * page.screenshot() returns the previous screen's frame after an SPA navigation in this headless
 * build (the DOM is already the new screen; the surface is not), while Page.captureScreenshot
 * reads the current one — and the resize forces the repaint anyway.
 *
 * Usage: npm run build && npx vite preview --port 4176, then
 *   node scripts/capture-app.mjs [baseURL] [outputDir]
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:4176/';
const out = process.argv[3] ?? join(tmpdir(), 'caixa-app-shots');
await mkdir(out, { recursive: true });

const TABS = [
	['hoje', 'Hoje', 'today'],
	['vender', 'Vender', 'sell'],
	['produtos', 'Produtos', 'products'],
	['clientes', 'Clientes', 'credit'],
	['mais', 'Mais', 'settings'],
];
// The phone the app is made for, and the desk it also runs on.
const SIZES = [
	['phone', 393, 851],
	['desk', 1440, 900],
];

const browser = await chromium.launch();

for (const [label, width, height] of SIZES) {
	const context = await browser.newContext({
		viewport: { width, height },
		deviceScaleFactor: 2,
		reducedMotion: 'reduce',
		locale: 'pt-AO',
		timezoneId: 'Africa/Luanda',
		channel: 'chromium',
	});
	const page = await context.newPage();
	const cdp = await context.newCDPSession(page);

	await page.goto(new URL('app/', base).href);
	// First visit goes straight to the demo (its data is fictitious: no terms to accept).
	await page.getByRole('button', { name: 'Ver só a demonstração' }).click();
	await page.getByRole('dialog', { name: 'Bem-vindo à Caixa' }).waitFor({ state: 'detached', timeout: 30_000 });
	await page.getByText('MODO DEMONSTRAÇÃO — dados de exemplo').waitFor();

	for (const [name, tab, route] of TABS) {
		const link = page.getByRole('navigation').getByRole('link', { name: tab });
		await link.click();
		await link.waitFor();
		// The app marks the current tab with aria-current as soon as the screen is the one shown,
		// and the hash tells the same story: both must agree before the shot.
		await page.waitForFunction(
			([t, r]) =>
				location.hash.endsWith(`/${r}`) &&
				[...document.querySelectorAll('nav a')].some(
					(a) => a.textContent?.includes(t) && a.getAttribute('aria-current') === 'page',
				),
			[tab, route],
		);
		await page.waitForTimeout(400); // let lists and charts settle

		// Grow the viewport to the whole screen (the resize repaints), let a frame land, capture.
		const content = await page.evaluate(() => document.documentElement.scrollHeight);
		await page.setViewportSize({ width, height: Math.min(Math.max(content, height), 20_000) });
		await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
		const { data } = await cdp.send('Page.captureScreenshot', { format: 'png' });
		const file = join(out, `${name}-${label}.png`);
		await writeFile(file, Buffer.from(data, 'base64'));
		console.log(file);
		await page.setViewportSize({ width, height });
	}

	await context.close();
}

await browser.close();
