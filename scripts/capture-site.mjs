/**
 * Screenshots of the site's pages (the institutional pages, not the app shots of
 * capture-shots.mjs), for reviewing the design. Reduced motion is emulated so the reveal
 * sections are captured as they are, never half-way. Output goes outside the repository.
 *
 * Usage: npm run build && npx vite preview --port 4176, then
 *   node scripts/capture-site.mjs [baseURL] [outputDir]
 */
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:4176/';
const out = process.argv[3] ?? join(tmpdir(), 'caixa-site-shots');
await mkdir(out, { recursive: true });

const PAGES = [
	['home', '/'],
	['funcionalidades', '/funcionalidades'],
	['precos', '/precos'],
	['contacto', '/contacto'],
	['sobre', '/sobre'],
];
const SIZES = [
	['desk', 1440, 900],
	['phone', 393, 851],
];

const browser = await chromium.launch();

for (const [label, width, height] of SIZES) {
	const context = await browser.newContext({
		viewport: { width, height },
		deviceScaleFactor: 1,
		reducedMotion: 'reduce',
		locale: 'pt-AO',
		timezoneId: 'Africa/Luanda',
		channel: 'chromium',
	});
	const page = await context.newPage();

	for (const [name, path] of PAGES) {
		await page.goto(new URL(path, base).href);
		await page.waitForLoadState('networkidle');
		await page.waitForTimeout(300);
		const file = join(out, `${name}-${label}.png`);
		await page.screenshot({ path: file, fullPage: true });
		console.log(file);
	}

	await context.close();
}

await browser.close();
