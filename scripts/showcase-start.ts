/**
 * The Builder commit checked out when a showcase process starts. `scripts/showcase.ts` imports this module first, so
 * it is read before any Builder module loads: if the submodule moves while the showcase generates, the stamp says so
 * (shared/run-state-tree.ts) and a gate packet refuses the preview.
 */
import { builderHead } from '../shared/run-state-tree';

export const BUILDER_AT_START = builderHead(process.cwd());
