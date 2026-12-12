/**
 * The page a wrong address shows. The Builder writes it (a heading, a sentence and a button to Home, with a search box
 * and links when a site adds them), and a look chooses how it is drawn with the token `picture.lost`. In every one the
 * button is the next thing in the drawing, so the way on is where the eye ends up:
 *
 *   0  the words alone
 *   1  a plan: the words are a bar that runs in from the edge of the screen, and the bar that follows it is the button
 *   2  a draft: the heading marked by the highlighter, the button its answer
 *   3  a walk: the trail comes round and back to the button
 *   4  a branch: the words are the end of a branch, the button the main line it left
 *
 * The class is repeated because the Builder's own rules for the page carry two.
 */
const PAGE = '.so-not-found.so-not-found.so-not-found';
const INNER = '.so-not-found .so-not-found__inner.so-not-found__inner';
const HEADING = '.so-not-found .so-not-found__heading.so-not-found__heading';
const MESSAGE = '.so-not-found .so-not-found__message.so-not-found__message';
const HOME = '.so-not-found .so-not-found__inner > .so-btn--primary';
/** A page that runs right to left. */
const RTL = ':where([dir="rtl"])';

/** The way back, as a mask: it ends at its bottom left corner, on the button. Drawn for a strip 320 tall. */
const TRAIL = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='2400' height='320' viewBox='0 0 2400 320'><path d='M0 312C120 312 190 300 250 250S330 120 430 92 610 130 600 214 450 300 470 200 640 24 800 40s170 150 320 150 190-140 340-130 210 150 360 140 260-130 580-120' fill='none' stroke='#000' stroke-width='9' stroke-linecap='round' stroke-dasharray='1 22'/></svg>"
)}")`;

export const NOT_FOUND_CSS = `
/* A wrong address (not-found.css.ts). */
main:has(> .so-not-found) { display: grid; grid-template-columns: minmax(0, 1fr); }
@container style(--so-picture-lost: 1) {
  ${PAGE} { overflow: clip; padding-block: var(--so-space-2xl) var(--so-space-section); }
  ${INNER} { gap: 0; max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); }
  ${HEADING}, ${MESSAGE} { box-sizing: border-box; position: relative; width: min(100%, 50rem); margin: 0; padding-inline-end: var(--so-space-xl); border: 0 solid var(--so-color-border); border-inline-end-width: 1px; background: var(--so-color-surface); }
  ${HEADING}::before, ${MESSAGE}::before { content: ''; position: absolute; inset-block: 0; inset-inline-end: 100%; width: 100vw; border: 0 solid var(--so-color-border); background: var(--so-color-surface); }
  ${HEADING}, ${HEADING}::before { border-block-start-width: 1px; }
  ${MESSAGE}, ${MESSAGE}::before { border-block-end-width: 1px; }
  ${HEADING}::before { inset-block-start: -1px; }
  ${MESSAGE}::before { inset-block-end: -1px; }
  ${HEADING} { padding-block: var(--so-space-xl) var(--so-space-sm); border-start-end-radius: var(--so-radius-frame); font-size: clamp(2.5rem, 1.2rem + 6vw, 6rem); line-height: 1; overflow-wrap: anywhere; }
  ${MESSAGE} { padding-block-end: var(--so-space-xl); border-end-end-radius: var(--so-radius-frame); color: var(--so-color-muted); }
  ${HOME} { position: relative; box-sizing: border-box; justify-content: flex-start; --lost-start: clamp(3rem, 34vw, 30rem); width: min(100% - var(--lost-start), 36rem); min-height: clamp(4.5rem, 3.5rem + 3vw, 6.5rem); margin-block-start: var(--so-space-lg); margin-inline-start: var(--lost-start); padding-inline: clamp(1rem, 0.4rem + 2vw, 2rem); border-radius: var(--so-radius-frame); font-size: clamp(1.0625rem, 0.9rem + 0.8vw, 1.625rem); text-align: start; }
  ${HOME}::before { content: ''; position: absolute; inset-inline-end: calc(100% + 4px); inset-block: calc(-1 * var(--so-space-lg)) 50%; width: 2rem; border: 0 solid var(--so-color-brand); border-block-end-width: 3px; border-inline-start-width: 3px; border-end-start-radius: 12px; pointer-events: none; }
}
@container style(--so-picture-lost: 2) {
  ${PAGE} { padding-block: var(--so-space-2xl) var(--so-space-section); }
  ${INNER} { display: block; max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); }
  ${HEADING} { display: inline; padding: 0 0.12em; margin-inline-start: -0.06em; background: var(--so-color-stage); color: var(--so-color-on-stage); -webkit-box-decoration-break: clone; box-decoration-break: clone; font-size: clamp(3.25rem, 0.6rem + 12.2vw, 11.5rem); line-height: 1.28; letter-spacing: -0.06em; overflow-wrap: anywhere; }
  ${MESSAGE} { max-width: 34ch; margin-block: var(--so-space-xl) var(--so-space-lg); }
}
@container style(--so-picture-lost: 3) {
  ${PAGE} { overflow: clip; padding-block: var(--so-space-2xl) var(--so-space-section); background: var(--so-color-stage); color: var(--so-color-on-stage); }
  ${INNER} { max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); }
  ${HEADING} { color: inherit; font-size: clamp(2.75rem, 1.4rem + 6vw, 6.5rem); line-height: 1; overflow-wrap: anywhere; }
  ${MESSAGE} { max-width: 40ch; margin: 0; color: inherit; }
  ${HOME} { --lost-trail: clamp(9rem, 4rem + 18vw, 18rem); position: relative; margin-block-start: calc(var(--lost-trail) - 1.5rem); background: var(--so-color-stage-action); border-color: var(--so-color-stage-action); color: var(--so-color-on-stage-action); }
  ${HOME}::after { content: ''; position: absolute; inset-inline-start: calc(100% + 0.75rem); inset-block-end: calc(50% - 0.25rem); width: 100vw; height: var(--lost-trail); background: var(--so-color-stage-action); -webkit-mask: ${TRAIL} 0 100% / auto 100% no-repeat; mask: ${TRAIL} 0 100% / auto 100% no-repeat; pointer-events: none; }
  ${RTL} ${HOME}::after { transform: scaleX(-1); }
}
@container style(--so-picture-lost: 4) {
  ${PAGE} { --lost-lane: clamp(1.75rem, 1rem + 3vw, 4rem); overflow: clip; padding-block: var(--so-space-2xl) var(--so-space-section); }
  ${INNER} { position: relative; gap: var(--so-space-lg); max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); padding-inline-start: calc(var(--so-container-gutter) + 2 * var(--lost-lane)); }
  ${INNER}::before { content: ''; position: absolute; inset-block: -100vh; inset-inline-start: calc(var(--so-container-gutter) + 6px); width: 4px; background: var(--so-color-accent); }
  ${HEADING}, ${MESSAGE}, ${HOME} { position: relative; }
  ${HEADING} { font-size: clamp(2.25rem, 1.1rem + 5.4vw, 5.75rem); line-height: 1.05; overflow-wrap: anywhere; }
  ${MESSAGE} { max-width: 44ch; margin: 0; color: var(--so-color-muted); }
  ${HEADING}::before { content: ''; box-sizing: border-box; position: absolute; inset-block-start: calc(0.525em - 10px); inset-inline-start: calc(-1 * var(--lost-lane) - 2px); width: 20px; height: 20px; border: 4px solid var(--so-color-muted); border-radius: 50%; }
  ${HEADING}::after { content: ''; position: absolute; inset-block: calc(0.525em + 10px) calc(-1 * var(--so-space-lg)); inset-inline-start: calc(-1 * var(--lost-lane) + 6px); width: 4px; background: var(--so-color-muted); }
  ${MESSAGE}::before { content: ''; box-sizing: border-box; position: absolute; inset-block: 0 calc(-1 * var(--so-space-lg) - 1.5rem); inset-inline-start: calc(-2 * var(--lost-lane) + 8px); width: calc(var(--lost-lane) + 2px); border: 0 solid var(--so-color-muted); border-block-end-width: 4px; border-inline-end-width: 4px; border-end-end-radius: 1.25rem; }
  ${HOME}::before { content: ''; position: absolute; inset-block-start: calc(1.5rem - 12px); inset-inline-start: calc(-2 * var(--lost-lane) - 4px); width: 24px; height: 24px; border-radius: 50%; background: var(--so-color-accent); box-shadow: 0 0 0 5px var(--so-color-background); pointer-events: none; }
}
`;
