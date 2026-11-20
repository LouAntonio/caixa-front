/**
 * Pre-flight matrix of the site: every route, in both sizes, checking what must always be true
 * — a browser title, exactly one h1, and no error of its own (a CSP violation or an exception).
 * The session/auth endpoints fail while the back office is not running; those are noted as
 * expected and never fail the matrix.
 *
 * Usage: npm run build && npx vite preview --port 4176, then
 *   node scripts/pre-flight.mjs [baseURL] [outputDir]
 */
import { mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:4176/';
const out = process.argv[3] ?? join(tmpdir(), 'caixa-pre-flight');
await mkdir(out, { recursive: true });

const ROUTES = [
	['home', '/'],
	['funcionalidades', '/funcionalidades'],
	['precos', '/precos'],
	['contacto', '/contacto'],
	['sobre', '/sobre'],
	['termos', '/termos'],
	['privacidade', '/privacidade'],
	['piloto', '/condicoes-do-piloto'],
	['credito-stock', '/condicoes-credito-stock'],
	['entrar', '/entrar'],
	['criar-conta', '/criar-conta'],
	['esqueci-palavra-passe', '/esqueci-palavra-passe'],
	['repor-palavra-passe', '/repor-palavra-passe'],
	['verificar-email', '/verificar-email'],
	['magic', '/auth/magic'],
	['conta', '/conta'],
	['raota-inexistente', '/existe-mesmo'],
];
const SIZES = [
	['desk', 1440, 900],
	['phone', 393, 851],
];

/** The back office is not running here: these are expected and recorded, never failures. */
const EXPECTED = /api\/auth|ERR_CONNECTION_REFUSED|500/;

const browser = await chromium.launch();
let failures = 0;
const rows = [];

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

	for (const [name, path] of ROUTES) {
		const problems = [];
		const expected = [];
		page.removeAllListeners('console');
		page.removeAllListeners('pageerror');
		page.on('console', (msg) => {
			if (msg.type() !== 'error') return;
			const text = msg.text();
			if (EXPECTED.test(text)) expected.push(text);
			else problems.push(text);
		});
		page.on('pageerror', (err) => problems.push(String(err)));

		await page.goto(new URL(path, base).href, { waitUntil: 'networkidle' });
		await page.waitForTimeout(150);

		const title = await page.title();
		const h1 = await page.locator('h1').allTextContents();
		if (!title) problems.push('sem título de separador');
		if (h1.length !== 1) problems.push(`${h1.length} elementos h1`);

		const file = join(out, `${name}-${label}.png`);
		await page.screenshot({ path: file, fullPage: true });

		const ok = problems.length === 0;
		if (!ok) failures++;
		rows.push(
			`${ok ? 'ok  ' : 'FAIL'} ${label.padEnd(5)} ${path.padEnd(26)} «${title}»${expected.length ? ` (${expected.length} esperado(s))` : ''}`,
		);
		for (const problem of problems) rows.push(`       → ${problem}`);
	}

	await context.close();
}

console.log(rows.join('\n'));
console.log(`\n${failures === 0 ? 'matriz verde' : `${failures} rota(s) com problemas`} · capturas em ${out}`);
await browser.close();
if (failures > 0) process.exit(1);
