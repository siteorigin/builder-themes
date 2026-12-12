/**
 * Print the published themes' IDs (PUBLISHED_THEMES, themes/index.ts) as a JSON array, for the Sopack workflow, which
 * builds each one's release in a job of its own.
 *
 *   npx tsx --tsconfig tsconfig.json scripts/published-themes.ts
 */
import { PUBLISHED_THEMES } from '../themes/index';

console.log(JSON.stringify(PUBLISHED_THEMES.map((theme) => theme.id)));
