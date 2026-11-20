/**
 * Takes the screenshots the site shows (public/site/shots/*.png) from the real app, in the demo:
 * the pages must show the app as it is, never a mock-up.
 *
 * Usage: build + preview running (npm run build && npx vite preview --port 4176), then
 *   node scripts/capture-shots.mjs [baseURL]
 */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:4176/';
const out = new URL('../public/site/shots/', import.meta.url);
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
// The phone the site shows: same size as the tests' (Pixel 5), full device scale for sharp images.
const context = await browser.newContext({
	viewport: { width: 393, height: 851 },
	deviceScaleFactor: 2.75,
	timezoneId: 'Africa/Luanda',
	channel: 'chromium',
});
const page = await context.newPage();

await page.goto(new URL('app/', base).href);
// First visit goes straight to the demo (its data is fictitious: no terms to accept).
await page.getByRole('button', { name: 'Ver só a demonstração' }).click();
await page.getByRole('dialog', { name: 'Bem-vindo à Caixa' }).waitFor({ state: 'detached', timeout: 30_000 });
await page.getByText('MODO DEMONSTRAÇÃO — dados de exemplo').waitFor();

const nav = async (tab) => {
	const link = page.getByRole('navigation').getByRole('link', { name: tab });
	await link.click();
	await link.waitFor();
	// The app marks the current tab with aria-current as soon as the screen is the one shown.
	await page.waitForFunction(
		(name) =>
			[...document.querySelectorAll('nav a')].some((a) => a.textContent?.includes(name) && a.getAttribute('aria-current') === 'page'),
		tab,
	);
};

const shot = async (file) => {
	await page.waitForTimeout(400); // let lists and charts settle
	await page.screenshot({ path: fileURLToPath(new URL(file, out)) });
	console.log(`site/shots/${file}`);
};

await nav('Vender');
await shot('vender.png');
await nav('Clientes');
await shot('clientes.png');
await nav('Produtos');
await shot('produtos.png');
await nav('Hoje');
await shot('hoje.png');
// The weekly report (the site's «relatorio» shot).
await page.getByRole('button', { name: 'Relatórios', exact: true }).click();
await page.getByRole('dialog', { name: 'Relatórios' }).getByRole('button', { name: 'Semana, mês e ficha da loja' }).click();
await page.getByRole('dialog', { name: 'Semana e mês' }).waitFor();
await shot('relatorio.png');
await page.keyboard.press('Escape');
await nav('Mais');
await shot('mais.png');

await browser.close();
