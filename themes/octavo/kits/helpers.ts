/** What Octavo's four kits share: links into a collection's term archives, and the masthead and colophon each kit hangs from. */
import type { LinkValue } from '@shared/types';
import type { ContentBuilder } from '@catalogue/content-dsl';
import { collectionLink } from '@catalogue/content-dsl';

/** A link to the archive of one term of a collection's grouping (`/articles/category/streets/`). */
export const termLink = (collectionKey: string, taxonomy: string, id: string): LinkValue => ({ ...collectionLink(collectionKey), term: { taxonomy, id } });

/** One link of a navigation list, with an id as the Builder's lists keep them. */
export const navLink = (id: string, label: string, link: LinkValue) => ({ id, label, link });

/** The compact masthead each kit starts from: the site's name, its routes on one line and one optional action. */
export const masthead = (b: ContentBuilder, props: Record<string, unknown>) => [b.place('shell.header', { siteName: '{siteName}', sticky: false, ...props })];

/** The colophon each kit ends with. */
export const colophon = (b: ContentBuilder, props: Record<string, unknown>) => [b.place('shell.footer', { siteName: '{siteName}', copyright: '© {year} {siteName}.', ...props })];
