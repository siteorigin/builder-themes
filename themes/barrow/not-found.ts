/**
 * What stands under the words on the page a wrong address shows (base.css.ts), drawn for two of the shops: a row with
 * one thing gone from it. Each is as tall as its token says, 0 for none, and centred on the missing thing, so a phone
 * shows that and its neighbours. The colours are the drawings' own, for the light campaign grounds they are used on.
 */

/** A drawing as a stylesheet takes it. */
export const drawn = (svg: string): string => `url("data:image/svg+xml,${svg.replace(/\s*\n\s*/g, '').replace(/[<>#%]/g, encodeURIComponent)}")`;

const INK = '#2f1b10';
const OAK = '#c98f55';
const PALE = '#f7ead9';
const FLOOR = 420;

/** Furniture on one floor line, at one scale (2.1 units to a centimetre): the table, the lamp, no stool, the shelving and the mirror. */
export const MISSING_STOOL = drawn(`<svg xmlns='http://www.w3.org/2000/svg' width='3000' height='440' viewBox='0 0 3000 440'>
<g fill='${OAK}' stroke='${INK}' stroke-width='4' stroke-linejoin='round' stroke-linecap='round'>
<path d='M0 ${FLOOR}H3000'/>
<path d='M846 353h252v17H846zM846 370h26v50h-26zM1072 370h26v50h-26z'/>
<path fill='${PALE}' d='M950 353c-34-22-36-58-14-78 8-8 8-16 6-24h36c-2 8-2 16 6 24 22 20 20 56-14 78z'/>
<path fill='none' d='M960 251c0-40-14-62-34-78M960 251c2-46 12-70 30-92M960 251c-2-34 0-70-4-104'/>
<path d='M1247 163h5v249h-5zM1222 412h55v8h-55z'/>
<path fill='${PALE}' d='M1220 95h59l11 68h-81z'/>
<path d='M1672 21h84v399h-84z'/>
<path fill='${PALE}' d='M1679 30h70v66h-70zM1679 106h70v66h-70zM1679 182h70v66h-70zM1679 258h70v66h-70zM1679 334h70v66h-70z'/>
<path d='M1690 172h48l-8-22h-32zM1692 248h44v-9h-44zM1696 239h36v-9h-36z'/>
<circle cx='1960' cy='252' r='92'/><circle cx='1960' cy='252' r='83' fill='${PALE}'/><path fill='none' d='M1918 262l46-46M1936 284l62-62'/>
</g>
<path fill='none' stroke='${INK}' stroke-width='5' stroke-linecap='round' stroke-dasharray='1 12' d='M1436 306h116v16h-116zM1450 322l-14 96M1538 322l14 96M1444 376h100'/>
</svg>`);

/** One drop of serum on the glass: clear in the middle, darker where it curves away, light gathered at its far side. */
const drop = (x: number, y: number, r: number) =>
  `<g transform='translate(${x} ${y}) scale(${r / 100})'><ellipse cx='10' cy='16' rx='101' ry='99' fill='url(#s)'/><circle r='100' fill='url(#b)'/><circle r='98.5' fill='none' stroke='#fff' stroke-opacity='.5' stroke-width='2'/><path d='M22 84c34-8 56-32 63-62 8 46-22 76-63 62z' fill='#fff' fill-opacity='.75'/><ellipse cx='-40' cy='-50' rx='21' ry='11' transform='rotate(-42 -40 -50)' fill='#fff' fill-opacity='.95'/></g>`;

/** Drops of serum along the glass, and the ring where one was. */
export const MISSING_DROP = drawn(`<svg xmlns='http://www.w3.org/2000/svg' width='3000' height='440' viewBox='0 0 3000 440'>
<defs><radialGradient id='b' cx='.6' cy='.64' r='.68'><stop offset='0' stop-color='#fff' stop-opacity='.55'/><stop offset='.55' stop-color='#d8eef3' stop-opacity='.35'/><stop offset='.86' stop-color='#4f93a6' stop-opacity='.4'/><stop offset='1' stop-color='#2b7085' stop-opacity='.55'/></radialGradient>
<radialGradient id='s'><stop offset='.8' stop-color='#1d5568' stop-opacity='.42'/><stop offset='1' stop-color='#1d5568' stop-opacity='0'/></radialGradient></defs>
${[drop(560, 250, 58), drop(742, 180, 96), drop(930, 290, 44), drop(1130, 215, 138), drop(1330, 330, 30), drop(1760, 190, 112), drop(1925, 320, 40), drop(2080, 220, 76), drop(2250, 300, 34), drop(2400, 200, 58)].join('')}
<circle cx='1505' cy='235' r='104' fill='none' stroke='#0f4252' stroke-width='3' stroke-linecap='round' stroke-dasharray='1 10'/>
</svg>`);
