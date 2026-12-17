/// <reference types="vitest/config" />
import {defineConfig, loadEnv} from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
import path from 'node:path';
import {execSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFileSync} from 'node:fs';
import {storybookTest} from '@storybook/addon-vitest/vitest-plugin';
import {playwright} from '@vitest/browser-playwright';

const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

// The Drydock commit a Builder export was generated from (stamped into the bundle's manifest.json).
let drydockCommit = 'unknown'
try {
    drydockCommit = execSync('git rev-parse --short HEAD', {cwd: dirname, stdio: ['ignore', 'pipe', 'ignore']}).toString().trim()
} catch {
    /* not a git checkout */
}

const drydockVersion = (JSON.parse(readFileSync(path.join(dirname, 'package.json'), 'utf8')) as {version: string}).version

/**
 * Cloudflare Web Analytics: the cookieless beacon, only when its site token is set (VITE_CF_BEACON_TOKEN in .env or the
 * environment), and only for a visitor with neither Do Not Track nor Global Privacy Control on (Tej's pick "Skip It
 * Under DNT/GPC", 2026-12-11), the same test as PostHog's in src/site/analytics.ts: a small inline script adds it. Also
 * like PostHog, only on the live site's own addresses: a local build counted its visits too (the security review).
 */
const cloudflareBeacon = () => {
    let token: string | undefined
    return {
        name: 'drydock-cloudflare-beacon',
        configResolved(config: {mode: string; root: string}) {
            token = process.env.VITE_CF_BEACON_TOKEN || loadEnv(config.mode, config.root, 'VITE_').VITE_CF_BEACON_TOKEN
        },
        transformIndexHtml(html: string, ctx: {filename: string}) {
            // the site's index.html only — Storybook's iframe goes through this Vite config too, and its page views are PostHog's
            if (!token || path.resolve(ctx.filename) !== path.join(dirname, 'index.html')) return html
            const add = [
                `var n=navigator,d=n.doNotTrack||n.msDoNotTrack||window.doNotTrack;`,
                `if(/^(www\\.)?drydock\\.design$/.test(location.hostname)&&!(d==='1'||d==='yes'||n.globalPrivacyControl===true)){`,
                `var s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';`,
                `s.setAttribute('data-cf-beacon',${JSON.stringify(JSON.stringify({token}))});document.head.appendChild(s)}`,
            ].join('')
            return html.replace('</head>', `    <script>(function(){${add}})()</script>\n  </head>`)
        },
    }
}

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
    plugins: [react(), tailwindcss(), cloudflareBeacon()],
    define: {__DRYDOCK_COMMIT__: JSON.stringify(drydockCommit), __DRYDOCK_VERSION__: JSON.stringify(drydockVersion)},
    test: {
        projects: [{
            extends: true,
            plugins: [
                // The plugin will run tests for the FoundationStories defined in your Storybook config
                // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
                storybookTest({
                    configDir: path.join(dirname, '.storybook')
                })],
            test: {
                name: 'storybook',
                browser: {
                    enabled: true,
                    headless: true,
                    provider: playwright({}),
                    instances: [{
                        browser: 'chromium'
                    }]
                },
                setupFiles: ['.storybook/vitest.setup.ts']
            }
        }]
    }
});