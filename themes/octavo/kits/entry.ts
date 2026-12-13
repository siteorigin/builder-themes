import type { KitCollection } from '@catalogue/content';

type KitEntry = KitCollection['entries'][number];

/** A kit entry with an ID of its own, so one of the kit's pages can open it. The kit type leaves an entry's ID out. */
export const entry = (entryId: string, e: KitEntry): KitEntry => ({ ...e, entryId }) as KitEntry;
/** A link to the page of the entry with that ID. */
export const entryLink = (entryId: string) => ({ type: 'entry', target: entryId }) as const;
