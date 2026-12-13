import { THEMES } from '../themes/index';

/**
 * The name a site made from `starter` is drawn with in captures, the showcase and audits: the sample business its site
 * kit names, as the kit's covers are (coverSiteName in the Builder's preview code), else "Studio" (blank, or a kit that
 * names none).
 */
export function sampleSiteName(themeId: string, starter: string): string {
  const kit = THEMES.find((t) => t.id === themeId)?.siteKits?.find((k) => k.id === starter);
  return kit?.sampleSiteName?.trim() || 'Studio';
}
