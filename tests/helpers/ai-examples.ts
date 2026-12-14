/**
 * A theme's worked examples (`aiProfile.examples`) as Studio offers them: the pinned Studio's `examplesFor` keeps only
 * the examples that validate against the project in hand, and drops the rest without a word. An example that no state
 * offers never reaches the model, so each is looked for in the theme's site kits (one may rely on a route, collection or
 * host section only one kit has) and in any explicit context it names, and each one never offered is reported with the
 * pack, component, example and the fields Studio rejected.
 */
import type { ComponentDefinition, ProjectState } from '@shared/types';
import type { AiExample, ThemePack } from '@catalogue/pack';
import { catalogueComponent } from '@catalogue/index';
import { checkExample, examplesFor } from '@agent/examples';
import { slotHome } from '@agent/macros';
import { hasCollections, listsEntries } from '@shared/entry-feed';

/** A state an example is offered in, named for the report. */
export interface ExampleState {
  name: string;
  state: ProjectState;
}

export interface ExampleRejection {
  pack: string;
  componentId: string;
  example: string;
  /** Each rejected field and Studio's reason, from the first state tried. */
  fields: Array<{ field: string; message: string }>;
}

/** Why `examplesFor` leaves an example out of a state: the same steps, with the reason kept. */
export function whyLeftOut(state: ProjectState, ex: AiExample): Array<{ field: string; message: string }> {
  const themed: ComponentDefinition | undefined = catalogueComponent(state, ex.componentId);
  if (!themed) return [{ field: 'componentId', message: `unknown component "${ex.componentId}"` }];
  const def = Object.hasOwn(state.components, themed.id) ? state.components[themed.id] : themed;
  if (listsEntries(def) && !hasCollections(state)) return [{ field: 'componentId', message: 'lists collection entries, and the project has no collection' }];
  if (themed.insertAs !== 'element') return checkExample(state, ex);
  const within = slotHome(state, def, (d) => hasCollections(state) || !listsEntries(d));
  if (!within) return [{ field: 'within', message: `no section offered here has a slot that takes the block "${ex.componentId}"` }];
  return checkExample(state, { ...ex, within });
}

/**
 * The examples of `pack` that no state offers. `contexts` adds states for named examples (by example ID) that need
 * something no kit of the theme has.
 */
export function rejectedExamples(
  pack: ThemePack,
  states: ExampleState[],
  contexts: Record<string, ExampleState[]> = {}
): ExampleRejection[] {
  const out: ExampleRejection[] = [];
  for (const ex of pack.aiProfile.examples ?? []) {
    const tried = [...states, ...(contexts[ex.id] ?? [])];
    const offered = tried.some(({ state }) => examplesFor(state, ex.componentId).some((e) => e.id === ex.id));
    if (offered) continue;
    const first = tried[0];
    const fields = first ? whyLeftOut(first.state, ex) : [{ field: 'state', message: 'no state to offer it in' }];
    out.push({
      pack: pack.id,
      componentId: ex.componentId,
      example: ex.id,
      fields: fields.length ? fields.map((f) => ({ ...f, message: `${f.message} (${first!.name})` })) : [{ field: '?', message: `left out of every state tried (${tried.map((s) => s.name).join(', ')})` }]
    });
  }
  return out;
}

/** One line per rejected field: `pack component example field: reason`. */
export const reportLines = (rejections: ExampleRejection[]) =>
  rejections.flatMap((r) => r.fields.map((f) => `${r.pack} ${r.componentId} ${r.example} ${f.field}: ${f.message}`));
