/**
 * The release key, held between scripts/sopack.ts, which takes it out of the environment before any other module loads,
 * and scripts/sopack-run.ts, which signs with it. It imports nothing.
 */
let held: string | undefined;

/** Keep the key until the command takes it. */
export function holdReleaseKey(key: string | undefined): void {
  held = key;
}

/** The key, once: it is not kept after it is taken. */
export function takeReleaseKey(): string | undefined {
  const key = held;
  held = undefined;
  return key;
}
