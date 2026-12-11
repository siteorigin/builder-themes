/**
 * The route choice a kit's home puts after its opening (content.routes): the few ways into the business, each with the
 * signs a visitor can match to their own job. `signs` writes those lines as the ticked list the component draws.
 */
export const signs = (...lines: string[]) => [{ type: 'check' as const, items: lines.map((text) => [{ text }]) }];
