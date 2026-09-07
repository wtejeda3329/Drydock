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
            test: "todo",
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
        (Story, context) => (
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
        ),
    ],
};

export default preview;
