import type {StorybookConfig} from '@storybook/react-vite';
import remarkGfm from 'remark-gfm';

const config: StorybookConfig = {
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
    // What a search result or a link preview says about drydock.design/storybook/ (the SEO pass, 2026-12-17). DRAFT
    // description for Tej. Storybook sets each page's own title as you move through it.
    managerHead: (head) => `${head}
    <meta name="description" content="Drydock's component reference: every React component with its variants, states, props, and usage guide, in six brands, light and dark." />
    <link rel="canonical" href="https://drydock.design/storybook/" />`,
};
export default config;