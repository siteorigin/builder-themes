/** Rating v1. The reviewer supplies observations. This only checks coverage and does the arithmetic. */
import { z } from 'zod';

interface Pack {
  id: string;
  version: string;
  defaults?: { siteKit?: string };
  siteKits?: { id: string }[];
}

const kitWeights = { design: 25, journey: 25, content: 15, editing: 20, interaction: 15 };
const themeWeights = { identity: 25, flexibility: 15, adaptability: 15 };
const jobs = ['service', 'catalogue', 'portfolio', 'publication', 'programme'] as const;
const checks = ['access', 'honesty', 'operation', 'owner'] as const;
const blank = (ids: readonly string[]) => Object.fromEntries(ids.map((id) => [id, { score: null, evidence: '' }]));

export function template(pack: Pack, revision: string, onlyKit: string | null = null) {
  const ids = (pack.siteKits ?? []).map((kit) => kit.id);
  const defaultKit = pack.defaults?.siteKit ?? null;
  if (onlyKit !== null && !ids.includes(onlyKit)) throw new Error(`Unknown site kit ${pack.id}/${onlyKit}`);
  if (!onlyKit && (!defaultKit || !ids.includes(defaultKit))) throw new Error('A theme rating needs a default site kit');
  return {
    rubric: 1, theme: pack.id, version: pack.version, revision, defaultKit, onlyKit,
    checks: Object.fromEntries(checks.map((id) => [id, { result: null, evidence: '' }])),
    kits: Object.fromEntries((onlyKit ? [onlyKit] : ids).map((id) => [id, { goal: '', ...blank(Object.keys(kitWeights)) }])),
    ...(onlyKit ? {} : { system: blank(Object.keys(themeWeights)), breadth: blank(jobs) })
  };
}

const note = z.string().trim().min(1);
const mark = z.strictObject({ score: z.int().min(0).max(10), evidence: note });
const kit = z.strictObject({ goal: note, design: mark, journey: mark, content: mark, editing: mark, interaction: mark });
const system = z.strictObject({ identity: mark, flexibility: mark, adaptability: mark });
const breadth = z.record(z.enum(jobs), mark.extend({ score: z.int().min(0).max(2) }));
const check = z.strictObject({ result: z.enum(['pass', 'blocked']), evidence: note });

function weighted<K extends string>(marks: Record<NoInfer<K>, { score: number }>, weights: Record<K, number>) {
  return (Object.keys(weights) as K[]).reduce((sum, key) => sum + marks[key].score * weights[key], 0);
}

export function scorecard(pack: Pack, revision: string, input: unknown) {
  const { onlyKit } = z.object({ onlyKit: z.string().min(1).nullable() }).parse(input);
  const expected = template(pack, revision, onlyKit);
  const common = {
    rubric: z.literal(1), theme: z.literal(pack.id), version: z.literal(pack.version), revision: z.literal(revision),
    defaultKit: z.literal(expected.defaultKit),
    checks: z.record(z.enum(checks), check),
    kits: z.record(z.enum(Object.keys(expected.kits)), kit)
  };
  const card = onlyKit !== null
    ? z.strictObject({ ...common, onlyKit: z.literal(onlyKit) }).parse(input)
    : z.strictObject({ ...common, onlyKit: z.null(), system, breadth }).parse(input);

  const blocked = checks.filter((id) => card.checks[id].result === 'blocked');
  if (blocked.length) throw new Error(`Rating blocked by ${blocked.join(', ')}. Resolve and recheck before scoring.`);

  // Kit totals are integer hundredths. Keep the exact mean and blend until the final rounding.
  const totals = Object.entries(card.kits).map(([id, marks]) => [id, weighted(marks, kitWeights)] as const);
  const kits = Object.fromEntries(totals.map(([id, total]) => [id, total / 100]));
  const result = { rubric: card.rubric, theme: pack.id, revision, kits };
  if (card.onlyKit !== null) return result;
  const n = totals.length;
  const sum = totals.reduce((s, [, total]) => s + total, 0);
  const weakest = Math.min(...totals.map(([, total]) => total));
  const first = totals.find(([id]) => id === card.defaultKit)![1];
  const mix = (first + weakest) * n + 2 * sum;
  const reach = jobs.reduce((s, key) => s + card.breadth[key].score, 0);
  const direct = weighted(card.system, themeWeights) + 10 * reach;
  return {
    ...result, breadth: reach, defaultKit: card.defaultKit, weakest: totals.filter(([, t]) => t === weakest).map(([id]) => id),
    mean: Math.round(sum / n) / 100, kitBlend: Math.round(mix / (4 * n)) / 100,
    rating: Math.round((direct * 400 * n + 35 * mix) / (400 * n)) / 100
  };
}
