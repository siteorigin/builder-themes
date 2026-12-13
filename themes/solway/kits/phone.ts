/** The same fictional UK number in print, in a telephone link and where a form dials its displayed number. */
export function samplePhone(lastThree: string) {
  const text = `01632 960 ${lastThree}`;
  const international = text.replace(/^0/, '+44 ');
  return { text, international, link: { type: 'tel', target: international.replaceAll(' ', '') } as const };
}
