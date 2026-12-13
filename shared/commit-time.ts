/**
 * The clock a release draws by (scripts/sopack-run.ts), shared with the kit pictures pull request CI draws
 * (scripts/kit-pictures.ts), so both draw the pages a commit's date gives: a `{year}`, the upcoming events a kit lists.
 */
import { execFileSync } from 'node:child_process';

/** The commit time of HEAD in `root`, in seconds, or 0 when it cannot be read. */
function commitSeconds(root: string): number {
  try {
    return Number(execFileSync('git', ['log', '-1', '--format=%ct', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()) || 0;
  } catch {
    return 0;
  }
}

/**
 * Run `fn` with the clock set to noon (UTC) on the day of the commit being built, moving on in real time from there, so
 * anything a release draws from the date (a `{year}` in a copyright line) is the commit's, and two builds of one commit
 * agree whenever they run. Only what reads the time of day is moved: how long things take is measured as before.
 */
export async function atCommitTime<T>(root: string, fn: () => Promise<T>): Promise<T> {
  const seconds = commitSeconds(root);
  if (!seconds) return fn();
  const RealDate = Date;
  const offset = (Math.floor(seconds / 86400) * 86400 + 43200) * 1000 - RealDate.now();
  class CommitDate extends RealDate {
    constructor(...args: unknown[]) {
      if (args.length) super(...(args as [number]));
      else super(RealDate.now() + offset);
    }
    static override now() {
      return RealDate.now() + offset;
    }
  }
  globalThis.Date = CommitDate as DateConstructor;
  try {
    return await fn();
  } finally {
    globalThis.Date = RealDate;
  }
}
