import {initAnalytics, track} from '../src/site/analytics'
import "../src/drydock.css";
import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
    parameters: {
        // Sidebar mirrors the Figma file: Introduction → Anchors → Components (Universal, then Brand Specific),
        // alphabetical inside each group so it stays in lockstep with Figma's page list.
        options: {
            storySort: {
                method: 'alphabetical',
                order: ['Introduction', 'Anchors', 'Components', ['Universal', 'Brand Specific']],
            },
        },
        controls: {
            matchers: {
                color: /(background|color)$/i,
                date: /Date$/i,
            },
        },
        a11y: {
            // Axe runs on every story in `vitest --project=storybook` and a violation fails the run.
            test: "error",
        },
    },
    globalTypes: {
        brand: {
            description: "Brand theme",
            toolbar: {
                title: "Brand",
                items: [
                    { value: "combjelly", title: "CombJelly" },
                    { value: "lyfeboat", title: "Lyfeboat" },
                    { value: "swaytide", title: "Swaytide" },
                    { value: "drydock", title: "Drydock" },
                    { value: "deadbyte", title: "DeadByte" },
                    { value: "dd-mono-sharp", title: "DD-Mono-Sharp" },
                ],
                dynamicTitle: true,
            },
        },
        theme: {
            description: "Color theme",
            toolbar: {
                title: "Theme",
                items: [
                    { value: "dark", title: "Dark" },
                    { value: "light", title: "Light" },
                ],
                dynamicTitle: true,
            },
        },
        density: {
            description: "Layout density",
            toolbar: {
                title: "Density",
                items: [
                    { value: "tight", title: "Tight" },
                    { value: "normal", title: "Normal" },
                    { value: "loose", title: "Loose" },
                ],
                dynamicTitle: true,
            },
        },
    },
    initialGlobals: {
        brand: "combjelly",
        theme: "dark",
        density: "normal",
    },
    decorators: [
        (Story, context) => {
            reportGlobals(context.globals as Record<string, string>)
            return (
            <div
                data-brand={context.globals.brand || "combjelly"}
                data-theme={context.globals.theme || "dark"}
                data-density={context.globals.density || "normal"}
                style={{
                    backgroundColor: "var(--dd-surface-elevation-0)",
                    color: "var(--dd-text-primary)",
                    padding: "24px",
                    minHeight: "100vh",
                }}
            >
                <Story />
            </div>
            )
        },
    ],
};

// Analytics (see src/site/analytics.ts): cookieless page views per story, and the toolbar's brand / theme / density
// changes as events. A no-op without VITE_POSTHOG_KEY.
initAnalytics({pageviews: 'history_change', app: 'storybook'})
let lastGlobals: Record<string, string> = {}
function reportGlobals(globals: Record<string, string>) {
    for (const control of ['brand', 'theme', 'density'] as const) {
        const value = globals[control]
        if (value && lastGlobals[control] && lastGlobals[control] !== value) track('storybook_toolbar_used', {control, value})
    }
    lastGlobals = {...globals}
}

export default preview;
