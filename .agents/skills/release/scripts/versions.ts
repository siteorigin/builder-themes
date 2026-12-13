/**
 * A changed theme's next version, and its `pack.ts` with that version written in (stale.ts --write).
 */

/** The next minor version: the release after a theme changed. */
export function nextVersion(version: string): string {
  const m = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(version);
  if (!m) throw new Error(`"${version}" is not a MAJOR.MINOR.PATCH version`);
  return `${m[1]}.${Number(m[2]) + 1}.0`;
}

/** `pack.ts` with its one `version: '<from>'` raised to `to`; refuses a file that does not say it exactly once. */
export function raiseVersion(source: string, from: string, to: string, file = 'pack.ts'): string {
  const line = new RegExp(`(\\bversion:\\s*)(['"])${from.replace(/[.+]/g, '\\$&')}\\2`, 'g');
  const found = source.match(line)?.length ?? 0;
  if (found !== 1) throw new Error(`${file} says version '${from}' ${found} times, not once`);
  return source.replace(line, (_all, key: string, quote: string) => `${key}${quote}${to}${quote}`);
}
