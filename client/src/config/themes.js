/**
 * Theme registry — drives the Settings → Appearance palette gallery.
 *
 * Each entry maps a palette id to its CSS blocks in
 * client/src/sdk/styles/theme.css ([data-theme="dark|light"][data-palette=id])
 * and its display keys in the locale files (all 5 locales), with English
 * defaults inline (same pattern as config/navigation.js).
 *
 * Set your app's default look by changing DEFAULT_PALETTE (gold is the
 * template's Executive Gold signature). Users can still pick another palette
 * in Settings; the choice persists in localStorage.
 *
 * IMPORTANT: keep `id` values as literal strings — scripts/check-hygiene.js
 * regex-parses this file to enforce that every registered palette defines the
 * full token contract in theme.css (and vice versa).
 */
export const DEFAULT_PALETTE = 'gold';

export const themes = [
    { id: 'gold', category: 'b2b', labelKey: 'settings.appearance.palettes.gold', defaultLabel: 'Executive Gold', descKey: 'settings.appearance.paletteDesc.gold', defaultDesc: 'Consulting, finance, executive tools' },
    { id: 'sapphire', category: 'b2b', labelKey: 'settings.appearance.palettes.sapphire', defaultLabel: 'Corporate Sapphire', descKey: 'settings.appearance.paletteDesc.sapphire', defaultDesc: 'Enterprise, fintech, IT' },
    { id: 'graphite', category: 'b2b', labelKey: 'settings.appearance.palettes.graphite', defaultLabel: 'Graphite', descKey: 'settings.appearance.paletteDesc.graphite', defaultDesc: 'Developer tools, minimal SaaS' },
    { id: 'teal', category: 'b2b', labelKey: 'settings.appearance.palettes.teal', defaultLabel: 'Operatives Teal', descKey: 'settings.appearance.paletteDesc.teal', defaultDesc: 'Operations, logistics, field teams' },
    { id: 'coral', category: 'b2c', labelKey: 'settings.appearance.palettes.coral', defaultLabel: 'Coral Sunset', descKey: 'settings.appearance.paletteDesc.coral', defaultDesc: 'Commerce, lifestyle, social' },
    { id: 'violet', category: 'b2c', labelKey: 'settings.appearance.palettes.violet', defaultLabel: 'Violet Pop', descKey: 'settings.appearance.paletteDesc.violet', defaultDesc: 'Creators, media, entertainment' },
    { id: 'mint', category: 'b2c', labelKey: 'settings.appearance.palettes.mint', defaultLabel: 'Mint Fresh', descKey: 'settings.appearance.paletteDesc.mint', defaultDesc: 'Health, wellness, fitness' },
];

export const isValidPalette = (id) => themes.some((t) => t.id === id);
