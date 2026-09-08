/** Drydock's shipped brands, in switcher order. Shared by the site controls and the Builder (no imports, so nothing cycles). */
export const BRANDS = ['combjelly', 'lyfeboat', 'swaytide', 'drydock', 'deadbyte', 'dd-mono-sharp'] as const
export type ShippedBrand = (typeof BRANDS)[number]
export const BRAND_NAMES: Record<ShippedBrand, string> = {
    combjelly: 'CombJelly',
    lyfeboat: 'Lyfeboat',
    swaytide: 'Swaytide',
    drydock: 'Drydock',
    deadbyte: 'DeadByte',
    'dd-mono-sharp': 'Mono Sharp',
}
