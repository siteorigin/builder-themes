import type { ComponentDefinition } from '@shared/types';

/**
 * What a placement relies on: everything about a definition except how it looks and who made it. Two themes are
 * compatible when every component's contract is equal, which is what lets a site switch between them without
 * losing content (Builder spec §9.3). Mirrors the projection in Builder's tests/unit/signal-pack.test.ts.
 */
export function contract(d: ComponentDefinition) {
  const repeats = Object.values(d.tree?.nodes ?? {}).flatMap((n) => (n.kind === 'repeat' ? [[n.id, n.list, n.children]] : []));
  return {
    componentId: d.componentId,
    contractVersion: d.contractVersion,
    kind: d.kind,
    owner: d.owner,
    name: d.name,
    description: d.description,
    category: d.category,
    tags: d.tags,
    icon: d.icon,
    properties: d.properties,
    // Placements style parts by their public ID; which node a part names is the design's own.
    parts: Object.fromEntries(Object.entries(d.parts).map(([p, { nodeId: _node, ...part }]) => [p, part])),
    slots: d.slots,
    state: d.state,
    examples: d.examples,
    // A part's node keeps its kind and the repeat it sits in, so single-item styles keep showing.
    partNodes: Object.fromEntries(Object.entries(d.parts).map(([p, part]) => [p, d.tree?.nodes[part.nodeId]?.kind ?? null])),
    repeats,
    variantAxes: Object.fromEntries(Object.entries(d.variantAxes ?? {}).map(([axis, a]) => [axis, { label: a.label, default: a.default, options: Object.fromEntries(Object.entries(a.options).map(([id, o]) => [id, o.label])) }])),
    dependencies: (d.dependencies ?? []).map((id) => id.slice(id.indexOf('.') + 1)),
    source: d.kind === 'code' ? d.source : undefined
  };
}

export const componentOf = (pack: { components: ComponentDefinition[] }, componentId: string) => pack.components.find((c) => c.componentId === componentId);
