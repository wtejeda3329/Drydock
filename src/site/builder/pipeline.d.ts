/** Types for the pure token pipeline modules the Builder shares with build.mjs. */
declare module '*/drydock-tokens-core.mjs' {
    export type TokenSet = {
        primitiveColors: Record<string, Record<string, string>>
        primitiveNumbers: Record<string, Record<string, number>>
        brands: Record<string, unknown>
        breakpoints: Record<string, unknown>
        densities: Record<string, unknown>
        themes: Record<string, unknown>
    }
    export type Resolver = {
        warnings: string[]
        colorVars: (brandKey: string, themeKey: string) => Record<string, string>
        brandScale: (brandKey: string, group: string, bpKey?: string | null) => Record<string, number>
        /** One theme token (`def` = its entry in the theme file) resolved for a brand: a CSS colour, or null. */
        resolveSemanticToken: (def: unknown, section: string, key: string, brandData: unknown, themeData: unknown) => string | null
    }
    export function createResolver(tokens: TokenSet): Resolver
    export function parseColor(css: string): {r: number; g: number; b: number; a: number}
    export function formatColor(c: {r: number; g: number; b: number; a: number}): string
    export function applyAlpha(css: string, alpha: number): string
}
declare module '*/drydock-css.mjs' {
    import type {Resolver, TokenSet} from '*/drydock-tokens-core.mjs'
    export function brandBlocksCss(tokens: TokenSet, R: Resolver, brandKeys: string[], themeKeys: string[]): string
}
declare module '*.css?raw' {
    const text: string
    export default text
}

/** The Drydock commit the site was built from (vite.config.ts `define`), for the export bundle's manifest. */
declare const __DRYDOCK_COMMIT__: string
/** The package version (package.json), stamped by vite.config.ts. */
declare const __DRYDOCK_VERSION__: string
