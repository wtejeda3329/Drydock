import type {StorybookConfig} from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
  // Storybook reports usage to its makers by default; Drydock and its contributors send nothing.
  core: { disableTelemetry: true },
    "stories": [
        "../src/**/*.mdx",
        "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)",
        "../src/**/*.FoundationStories.@(js|jsx|mjs|ts|tsx)"
    ],
    "addons": [
        "@chromatic-com/storybook",
        "@storybook/addon-a11y",
        // GitHub-flavoured Markdown, so the usage guides' tables render as tables (without it MDX prints their
        // `| … |` rows as text; Tej, 2026-12-10: "Render the Tables").
        {
            name: "@storybook/addon-docs",
            options: {mdxPluginOptions: {mdxCompileOptions: {remarkPlugins: [remarkGfm]}}},
        },
        "@storybook/addon-onboarding"
    ],
    "framework": "@storybook/react-vite",
    // Storybook's built preview takes its channel's messages from any window ("A built preview ... has no validator and
    // accepts any message", its own source), so a site that opened /storybook/iframe.html could set a story's args, and a
    // component that passes its props on takes `dangerouslySetInnerHTML` from them (the security review, 2026-12-17).
    // Only this page and the manager that frames it, on this origin, are heard. First in <head>, before Storybook listens.
    previewHead: (head) => `<script>addEventListener('message', function (e) { if (e.origin !== location.origin || (e.source !== window && e.source !== parent)) e.stopImmediatePropagation() }, true)</script>
    ${head}`,
    // What a search result or a link preview says about drydock.design/storybook/ (the SEO pass, 2026-12-17). DRAFT
    // description for Tej. Storybook sets each page's own title as you move through it.
    managerHead: (head) => `${head}
    <meta name="description" content="Drydock's component reference: every React component with its variants, states, props, and usage guide, in six brands, light and dark." />
    <link rel="canonical" href="https://drydock.design/storybook/" />`,
};
export default config;