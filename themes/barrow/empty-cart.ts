/**
 * What stands under the words of an empty cart (base.css.ts), drawn for each shop: the thing its goods come in or stand
 * on, with nothing in it. Each is as tall as its token says, 0 for none. The colours are the drawings' own, for the
 * campaign grounds they are used on.
 */
import { drawn } from './not-found';

const svg = (body: string): string => drawn(`<svg xmlns='http://www.w3.org/2000/svg' width='3000' height='440' viewBox='0 0 3000 440'>${body}</svg>`);

/** A wooden hanger hooked over the rail, turned a little when somebody has just brushed past it. */
const hanger = (x: number, turn = 0) =>
  `<g transform='translate(${x} 60) rotate(${turn}) scale(1.6)'><path fill='none' stroke-width='6' d='M-17 6A18 18 0 1 1 9 14C0 19 0 28 0 62'/><path fill='#dcb98a' d='M0 60C-26 60-38 74-62 86-110 110-176 132-196 152-210 168-196 186-176 180-118 160-64 150 0 150S118 160 176 180C196 186 210 168 196 152 176 132 110 110 62 86 38 74 26 60 0 60Z'/><path fill='none' d='M-150 168V196H150V168'/></g>`;

/** Clothes: the rail and its hangers, every one bare. */
export const EMPTY_RAIL = svg(`<g stroke='#1c211e' stroke-width='3.2' stroke-linejoin='round' stroke-linecap='round'><path stroke-width='16' d='M-10 60H3010'/>${[-180, 660, 2340, 3180].map((x) => hanger(x)).join('')}${hanger(1500, -7)}</g>`);

/** Furniture: the low oak table on its floor, with nothing on it. */
export const EMPTY_TABLE = svg(`<g fill='#c98f55' stroke='#2f1b10' stroke-width='4' stroke-linejoin='round' stroke-linecap='round'><path d='M0 420H3000'/><path d='M1216 250h568v34h-568z'/><path d='M1180 222h640v198h-62V266h-516v154h-62z'/><path fill='none' stroke-width='2.5' d='M1180 250h640M1242 250v16M1758 250v16M1260 236c90-6 190 8 300 0M1600 238c60-4 120 4 190-1M1198 290c4 40-4 70 0 108M1222 300c-4 30 3 60 0 96M1778 290c4 40-4 70 0 108M1802 304c-4 30 3 56 0 92'/></g>`);

/** Skin care: a jar wiped clean, one finger's mark round the inside, and its lid against it. */
export const EMPTY_JAR = svg(`<g stroke='#0f4252' stroke-width='5' stroke-linejoin='round' stroke-linecap='round'><path fill='#fff' d='M1300 180V356c0 34 80 56 170 56s170-22 170-56V180z'/><ellipse cx='1470' cy='180' rx='170' ry='56' fill='#fff'/><ellipse cx='1470' cy='184' rx='146' ry='42' fill='#d5e9ee'/><path fill='none' stroke='#fff' stroke-width='17' d='M1366 190c22 22 66 30 112 29 48-1 88-12 106-31'/><g transform='rotate(-24 1752 262)'><ellipse cx='1752' cy='262' rx='58' ry='168' fill='#8fbcc9'/><ellipse cx='1738' cy='262' rx='52' ry='158' fill='#fff'/><ellipse cx='1738' cy='262' rx='38' ry='130' fill='#d5e9ee'/></g></g>`);

/** Coffee: the bag standing open with nothing left in it. */
export const EMPTY_BAG = svg(`<g stroke='#2b140b' stroke-width='5' stroke-linejoin='round' stroke-linecap='round'><path fill='#2b140b' d='M1362 70L1396 34 1598 34 1636 70 1590 96 1404 96z'/><path fill='#fff1dc' d='M1362 70C1392 92 1418 78 1448 92 1482 108 1524 80 1562 92 1590 100 1614 84 1636 70L1650 408C1600 420 1400 420 1350 408z'/><path fill='none' d='M1362 70C1376 190 1372 300 1350 408M1636 70C1622 190 1628 300 1650 408' stroke-width='3'/><path fill='#2b140b' d='M1420 190h160v140h-160z'/><circle cx='1500' cy='260' r='42' fill='#f4692b'/></g>`);

/** Equipment: a shipping carton with all four flaps folded out. */
export const EMPTY_BOX = svg(`<g transform='translate(1500 216)' stroke='#0b1a2e' stroke-width='6' stroke-linejoin='round'>
<path fill='#1f3d61' d='M-184-48 0-135 184-48 0 40z'/>
<path fill='#142944' d='M-184-48 0-135V40z'/>
<path fill='#b2e5ff' d='M-184-48l-86-56 184-87 86 56zM184-48l86-56-184-87-86 56z'/>
<path fill='#f1f7fc' d='M-184-48 0 40v159l-184-88z'/>
<path fill='#b2e5ff' d='M184-48 0 40v159l184-88z'/>
<path fill='#f1f7fc' d='M-184-48l-86 67 184 88 86-67zM184-48l86 67-184 88-86-67z'/>
<path d='M-151 115V88m-9 5 9-5 9 14M-126 127v-27m-9 5 9-5 9 14' fill='none' stroke-width='5'/>
</g>`);
