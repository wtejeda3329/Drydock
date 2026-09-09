/**
 * Drydock's brands offered in the site switcher (Mono Sharp stays a Builder starting theme but is not switchable here —
 * Tej, 2026-09-09). Shared by the site controls and the Builder (no imports, so nothing cycles). The switcher itself
 * orders them: Drydock first, then by hue (see `orderBrands` in SiteControls).
 */
export const BRANDS = ['drydock', 'lyfeboat', 'combjelly', 'swaytide', 'deadbyte'] as const
export type ShippedBrand = (typeof BRANDS)[number]
export const BRAND_NAMES: Record<ShippedBrand, string> = {
    combjelly: 'CombJelly',
    lyfeboat: 'Lyfeboat',
    swaytide: 'Swaytide',
    drydock: 'Drydock',
    deadbyte: 'DeadByte',
}
