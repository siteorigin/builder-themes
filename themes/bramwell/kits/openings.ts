/** The photographic openings used by the kits, built from ordinary editable elements. */
import { pageLink, sampleImage, type ContentBuilder } from '@catalogue/content-dsl';
import { tok } from '@catalogue/dsl';

const PAGE_EDGE = 'max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2))';
/**
 * An opening on one photograph whose empty start side carries the words. The ink belongs to the picture, not to the look.
 * Narrower than a desktop the words stand over it, on the page's own ground, and the picture keeps its subject's end.
 */
export function wordsOnPicture(b: ContentBuilder, id: string, o: {
  name: string;
  picture: string;
  ink: string;
  /** The photograph's own colour behind the words when the picture is removed. */
  paint: string;
  shape: string;
  crop: string;
  frame: string;
  measure: string;
  size: string;
  heading: string;
  lead: string;
  action?: string;
  page?: string;
  side?: 'end';
  tablet?: { shape: string; crop: string };
  ground: Record<string, unknown>;
  button?: Record<string, unknown>;
}): string {
  const stacked = { ...o.ground, paddingBlock: tok('space.xl'), paddingInline: tok('container.gutter'), customCss: `grid-column: 1; grid-row: ${o.side === 'end' ? 2 : 1}; align-self: stretch; justify-self: stretch; width: auto; display: grid; gap: 1.25rem; justify-items: start` };
  const above = (aspectRatio: string, objectPosition = o.crop) => ({ aspectRatio, objectPosition, customCss: `display: block; grid-column: 1; grid-row: ${o.side === 'end' ? 1 : 2}` });
  return b.el(id, 'section', { name: o.name, styles: { base: { background: o.paint, customCss: 'display: grid; grid-template-columns: minmax(0, 1fr)' }, tablet: { background: 'transparent' }, phone: { background: 'transparent' } } }, [
    b.image(`${id}-picture`, sampleImage(o.picture), { name: 'Picture', styles: { base: { width: 'fill', aspectRatio: o.shape, objectFit: 'cover', objectPosition: o.frame, customCss: 'display: block; grid-column: 1; grid-row: 1; max-height: 76rem' }, tablet: above(o.tablet?.shape ?? '2/1', o.tablet?.crop), phone: above('1/1') } }),
    b.el(`${id}-words`, 'div', { name: 'Introduction', styles: { base: { color: o.ink, customCss: `grid-column: 1; grid-row: 1; ${o.side === 'end' ? `align-self: end; justify-self: end; padding-block: clamp(2rem, 4.5vw, 5.5rem); padding-inline-end: ${PAGE_EDGE}` : `align-self: start; padding-block: clamp(2rem, 4.5vw, 5.5rem); padding-inline-start: ${PAGE_EDGE}`}; display: grid; gap: 1.5rem; justify-items: start; width: ${o.measure}` }, tablet: stacked, phone: stacked } }, [
      b.text(`${id}-title`, 'h1', o.heading, { name: 'Heading', styles: { base: { textStyle: tok('text.display'), customCss: `font-size: ${o.size}; line-height: 0.98; letter-spacing: -0.035em; text-wrap: balance` }, tablet: { textStyle: tok('text.display') }, phone: { textStyle: tok('text.display') } } }),
      b.text(`${id}-lead`, 'p', o.lead, { name: 'Lead', styles: { textStyle: tok('text.lead'), maxWidth: '25em', customCss: 'text-wrap: pretty' } }),
      ...(o.action && o.page ? [b.link(`${id}-action`, pageLink(o.page), o.action, o.button ? 'light' : 'primary', { name: 'Action', ...(o.button ? { styles: o.button } : {}) })] : [])
    ])
  ]);
}

/** A picture over the form on phones and tablets, where the form's own drawing has no room. A wide screen keeps the drawing. */
export function pictureOverForm(b: ContentBuilder, id: string, name: string, picture: string): string {
  const shown = (aspectRatio: string, objectPosition: string) => ({ width: 'fill', aspectRatio, objectFit: 'cover', objectPosition, customCss: 'display: block' });
  return b.image(id, sampleImage(picture), { name, styles: { base: { customCss: 'display: none' }, tablet: shown('2/1', '50% 12%'), phone: shown('3/2', '50% 50%') } });
}
