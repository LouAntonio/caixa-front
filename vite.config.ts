/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// The app can live under a base path (/caixa-e2e/ in the e2e tests); the CI/tests set BASE_PATH.
const base = process.env.BASE_PATH ?? '/';

// Which version a shop has (shown in «Mais» and in the pilot summary): the number in package.json,
// the day it was built and, on the CI, the commit.
const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };
const APP_DEFINES = {
	__APP_VERSION__: JSON.stringify(version),
	__APP_BUILT__: JSON.stringify(new Date().toISOString().slice(0, 10)),
	__APP_COMMIT__: JSON.stringify((process.env.GITHUB_SHA ?? '').slice(0, 7)),
};

/**
 * Content Security Policy of the published app: the browser itself refuses to load code from
 * anywhere else or to send data anywhere (connect-src 'self'). This is what makes the promise
 * "the data stay on the phone" a rule, not only good behaviour. WhatsApp links still open (they are
 * navigation, not requests from the app). Only in the build: the development server needs more.
 * The server sends this header itself (nginx, see nginx.conf); in the build it also goes in a
 * <meta>, so the rule holds even where headers cannot be set (frame-ancestors is not possible there).
 */
export const CONTENT_SECURITY_POLICY = [
	"default-src 'self'",
	"script-src 'self'",
	"style-src 'self'",
	"img-src 'self' data: blob:",
	"font-src 'self'",
	"connect-src 'self'",
	"media-src 'self' blob:",
	"worker-src 'self'",
	"manifest-src 'self'",
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'none'",
].join('; ');

function contentSecurityPolicy(): Plugin {
	return {
		name: 'caixa-content-security-policy',
		apply: 'build',
		// Right after the charset (which must come first), before any script or style.
		transformIndexHtml: (html) => {
			const charset = '<meta charset="UTF-8" />';
			if (!html.includes(charset)) throw new Error('index.html: charset meta not found');
			return html.replace(
				charset,
				`${charset}\n    <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />`,
			);
		},
	};
}

export default defineConfig({
	base,
	define: APP_DEFINES,
	// Fonts are always real files, never data: URIs: the CSP allows fonts from our own origin
	// only (font-src 'self'), so an inlined font would be refused by the browser. Small files
	// (under the default 4096 bytes) would otherwise be inlined — one subset of Manrope is.
	build: {
		assetsInlineLimit: (filePath) => (filePath.endsWith('.woff2') ? false : undefined),
	},
	// In development the site and the API are on different ports; in production the same server
	// serves both (no proxy needed). The proxy keeps `connect-src 'self'` true in dev too.
	server: {
		proxy: {
			'/api': {
				target: process.env.API_URL ?? 'http://localhost:3000',
				changeOrigin: true,
			},
		},
	},
	plugins: [
		contentSecurityPolicy(),
		react(),
		tailwindcss(),
		VitePWA({
			registerType: 'autoUpdate',
			includeAssets: ['icon.svg'],
			manifest: {
				name: 'Caixa',
				short_name: 'Caixa',
				description: 'A caixa da sua loja no telemóvel',
				lang: 'pt-AO',
				// The app opens at /app (the institutional pages are the rest of the site);
				// the service worker's scope stays at the root so it can control them too.
				start_url: `${base}app/`,
				scope: base,
				display: 'standalone',
				orientation: 'portrait',
				background_color: '#f8fafc',
				theme_color: '#047857',
				icons: [
					{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
					{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
					{ src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
				],
			},
			workbox: {
				globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
				// sw-alerts.js is loaded by importScripts, not precached as a page asset;
				// site/shots are the site's screenshots — big, and only for the pages, not the app.
				globIgnores: ['sw-alerts.js', 'site/shots/**'],
				navigateFallback: 'index.html',
				// Background payment reminders (see public/sw-alerts.js).
				importScripts: ['sw-alerts.js'],
			},
		}),
	],
	test: {
		environment: 'node',
		setupFiles: ['src/test-setup.ts'],
	},
});
