import { SHARED_BASE_CSS } from '../foundation/base.css';

/**
 * Meadow's own rules, after the shared base (which keeps the right-to-left and CJK resets of the text tokens).
 * Buttons are a touch taller and set at 600; the secondary button is a soft tone of the ground's own ink instead of an
 * outline, so a pair of actions reads as one filled and one quiet rather than one filled and one boxed, on every tone;
 * section labels keep their size in other scripts; and quoted passages in prose lean on the display face. Each rule
 * follows the shared rule it changes at the same weight, so a component's or a placement's own styles still win.
 */
const MEADOW_RULES = `
/* Meadow's section labels are already set in the heading face at body size, so other scripts keep that size rather
   than the shared base's step up from 12px capitals (which would be a step down here). */
:root:is(:dir(rtl), :lang(zh), :lang(ja), :lang(ko)) { --so-text-eyebrow-size: 1rem; }

/* Meadow: friendly buttons and a tonal secondary action */
.so-btn { min-height: 48px; padding: 0.75em 1.5em; font-weight: 600; letter-spacing: -0.01em; }
/* The secondary button's fill is a tint of its own text colour, so it is quiet on the page, the soft tone, a card and
   a dark band alike. Set as the button's fill variable, so a fill the site gives the button replaces it. */
.so-btn--secondary { --so-btn-bg: color-mix(in srgb, currentColor 8%, transparent); border-color: transparent; }
/* A chosen tab, or a choice that is on, keeps the edge that marks it at rest (the shared rule, restated after Meadow's)
   and under the pointer (the shared hover, which the rule below leaves to it). */
.so-btn--secondary:where([aria-selected='true'], [aria-pressed='true']) { border-color: currentColor; }
:is(a, button).so-btn--secondary:not([aria-selected='true'], [aria-pressed='true']):hover { border-color: transparent; background: color-mix(in srgb, currentColor 8%, var(--so-btn-bg, transparent)); }
/* A text button keeps the shared rule's padding (none at its sides), so its label meets the start edge of the copy above
   it; Meadow's button padding above would otherwise push it in. */
.so-btn--text { font-weight: 600; padding: 0.2em 0; min-height: 0; }

.so-rich blockquote { padding-inline-start: 1.1em; border-inline-start: 2px solid color-mix(in srgb, currentColor 22%, transparent); font-family: var(--so-font-display); font-size: 1.12em; line-height: 1.5; }
::selection { background: color-mix(in srgb, var(--so-color-brand) 20%, transparent); }
`;

/** Meadow base stylesheet: the shared reset, defaults and primitives, then Meadow's own rules. */
export const MEADOW_BASE_CSS = `/* Meadow theme base styles */
${SHARED_BASE_CSS}${MEADOW_RULES}`;
