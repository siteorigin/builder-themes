/**
 * What stands under the words on the page a wrong address shows (base.css.ts), drawn for each shop: a row with
 * one thing gone from it. Each is as tall as its token says, 0 for none, and centred on the missing thing, so a phone
 * shows that and its neighbours. The colours are the drawings' own, for the campaign grounds they are used on.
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

/** Striped tees and pocket tees. The hanger in the middle is still there, with only the stitching of its shirt. */
export const MISSING_SHIRT = drawn(`<svg xmlns='http://www.w3.org/2000/svg' width='3000' height='440' viewBox='0 0 3000 440'>
<defs>
  <g id='hanger'>
    <path fill='none' stroke-width='6' d='M-15 28a16 16 0 1 1 25 13Q0 48 0 59v20'/>
    <path fill='#dcb98a' d='M-8 71q8-8 16 0l98 50q7 5 0 11H-106q-7-6 0-11z'/>
  </g>
  <path id='tee' d='M-36 76q36 20 72 0l73 32 44 88-53 26-16-29v216H-84V193l-16 29-53-26 44-88z'/>
  <path id='stitch' fill='none' d='M-42 79c5 57 79 57 84 0M-84 397H84M-147 185l52 26M147 185l-52 26'/>
  <g id='stripe'><use href='#hanger'/><use href='#tee'/><use href='#stitch'/>
    <path fill='#144d41' stroke='none' d='M-84 168H84v29H-84zM-84 209H84v9H-84z'/>
  </g>
  <g id='pocket'><use href='#hanger'/><use href='#tee'/><use href='#stitch'/>
    <path d='M14 156h50v51l-25 9-25-9zM14 166h50'/><path fill='#fffaf0' stroke='none' d='M44 168h16v10H44z'/>
  </g>
</defs>
<g fill='none' stroke='#18231f' stroke-width='4' stroke-linejoin='round' stroke-linecap='round'>
  <path stroke-width='10' d='M0 28H3000'/>
  <use href='#stripe' x='510' fill='#fffaf0'/>
  <use href='#pocket' x='840' fill='#bc5240'/>
  <use href='#pocket' x='1170' fill='#68947f'/>
  <use href='#hanger' x='1500'/>
  <use href='#tee' x='1500' stroke-width='5' stroke-dasharray='1 13'/>
  <use href='#stripe' x='1830' fill='#fffaf0'/>
  <use href='#pocket' x='2160' fill='#68947f'/>
  <use href='#stripe' x='2490' fill='#fffaf0'/>
</g>
</svg>`);

/** The coffee counter from overhead. A ring on the counter between the long black and the flat white. */
export const MISSING_CUP = drawn(`<svg xmlns='http://www.w3.org/2000/svg' width='3000' height='440' viewBox='0 0 3000 440'>
<defs>
  <g id='cup' fill='#fff1dc' stroke='#321609' stroke-width='5'>
    <path fill-rule='evenodd' d='M-111-26H-164a26 26 0 0 0 0 52h53zM-128-10h-35a10 10 0 0 0 0 20h35z'/>
    <circle r='137'/><circle r='118' fill='#a24514'/>
    <path fill='none' d='M-127 0A127 127 0 0 1 0-127'/>
  </g>
  <g id='black'><use href='#cup'/>
    <circle cy='-3' cx='4' r='108'/><circle cx='-93' cy='36' r='6' fill='#a24514'/><circle cx='-79' cy='45' r='4' fill='#a24514'/>
    <path d='M-65-63Q-39-94 6-92' fill='none' stroke='#fff1dc' stroke-width='5' stroke-linecap='round'/>
  </g>
  <g id='white'><use href='#cup'/>
    <circle r='105' fill='#df8847'/><path fill='#fff1dc' d='M0 88C-119 19-76-58-54 6-30 71 43 54 49 14 57-43 113 1 0 88M0 40C-108-31-31-85 0-36 33-85 102-28 0 40'/>
  </g>
  <g id='bean'><ellipse rx='14' ry='20'/><path d='M1-17C13-4-12 4-1 17' stroke='#f4692b' stroke-width='3' fill='none'/></g>
</defs>
<g fill='#321609'>
  <use href='#white' transform='translate(704 230) rotate(-18)'/>
  <use href='#black' transform='translate(1118 210) rotate(36)'/>
  <use href='#bean' transform='translate(1326 333) rotate(39)'/><use href='#bean' transform='translate(1354 371) rotate(-64)'/>
  <circle cx='1500' cy='218' r='134' fill='none' stroke='#321609' stroke-width='6' stroke-dasharray='1 15' stroke-linecap='round'/>
  <use href='#bean' transform='translate(1654 85) rotate(-26)'/>
  <use href='#white' transform='translate(1852 226) rotate(-143)'/>
  <use href='#black' transform='translate(2260 204) rotate(154)'/>
</g>
</svg>`);

/** A missing tape on the shelf. Square edges, a ruled label and the two spools showing through the window. */
export const MISSING_TAPE = drawn(`<svg xmlns='http://www.w3.org/2000/svg' width='3000' height='440' viewBox='0 0 3000 440'>
<defs>
  <g id='spool' fill='#142944' stroke='#b2e5ff'>
    <circle r='23' stroke-width='8'/><circle r='13' stroke-width='7' stroke-dasharray='6 8'/>
  </g>
  <rect id='shell' x='-184' y='-117' width='368' height='234' rx='9'/>
  <g id='tape' stroke='#0b1a2e' stroke-width='6'>
    <use href='#shell' fill='#142944'/>
    <rect x='-160' y='-93' width='320' height='146' rx='5'/>
    <path d='M-135-63H135M-184 4H184'/>
    <rect x='-125' y='-35' width='250' height='73' rx='36' fill='#0b1a2e'/>
    <use href='#spool' x='-86'/><use href='#spool' x='86'/>
    <path fill='#b2e5ff' d='M-44-12h88v24h-88z'/>
    <path fill='#1f3d61' d='M-133 117l13-48h240l13 48z'/>
    <path d='M-98 93h12m28 0h17m82 0h17m28 0h12' stroke-width='12'/>
    <path d='M-162 95h2m320 0h2' stroke='#b2e5ff' stroke-linecap='round'/>
  </g>
</defs>
<g fill='#b2e5ff'>
  <use href='#tape' x='684' y='226'/>
  <use href='#tape' x='1092' y='226' fill='#f1f7fc'/>
  <g transform='translate(1500 226)' fill='none' stroke='#b2e5ff' stroke-width='6' stroke-dasharray='7 11'>
    <use href='#shell'/><circle cx='-86' r='25'/><circle cx='86' r='25'/>
  </g>
  <use href='#tape' x='1908' y='226'/>
  <use href='#tape' x='2316' y='226' fill='#f1f7fc'/>
</g>
</svg>`);
