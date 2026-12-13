/** GitHub Actions annotations, so a red check names the theme (and the component or picture at fault) on the pull request. */

/** `failure` as an error annotation titled `<theme> <what>`, every line of it kept. */
export function annotation({ theme, failure }: { theme: string; failure: string }, what = 'release'): string {
  const escape = (s: string, extra = false) => {
    const out = s.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
    return extra ? out.replace(/:/g, '%3A').replace(/,/g, '%2C') : out;
  };
  return `::error title=${escape(`${theme} ${what}`, true)}::${escape(failure)}`;
}
