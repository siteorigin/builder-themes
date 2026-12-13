/**
 * A caterer's event shown in the shape of what comes to the guest's hands: a picture set in a long oval platter, an
 * open lunch box, a beaded tray or a broad-rimmed plate. The entry's own field says which (`PIECE_FIELD`), a platter
 * until an owner chooses. Without a picture there is no piece: the words stand alone.
 */
import { tok } from '@catalogue/dsl';
import type { ContentBuilder } from '@catalogue/content-dsl';

/** The collection field an owner picks the piece with. */
export const PIECE_FIELD = {
  type: 'enum',
  label: 'Shape of the picture',
  options: [
    { value: 'platter', label: 'Platter' },
    { value: 'box', label: 'Lunch box' },
    { value: 'tray', label: 'Round tray' },
    { value: 'plate', label: 'Dinner plate' }
  ],
  default: 'platter'
};

const INK = 'color-mix(in srgb, currentColor 55%, transparent)';
/** The four flaps of an open box round its picture: each a trapezoid standing on the picture's edge. */
const FLAPS = (flap: string, cut: string) =>
  `polygon(${cut} 0, calc(100% - ${cut}) 0, calc(100% - ${flap}) ${flap}, 100% ${cut}, 100% calc(100% - ${cut}), calc(100% - ${flap}) calc(100% - ${flap}), calc(100% - ${cut}) 100%, ${cut} 100%, ${flap} calc(100% - ${flap}), 0 calc(100% - ${cut}), 0 ${cut}, ${flap} ${flap})`;

/** Each piece: the picture's proportions, the piece's share of the width, its rim, and then what is drawn round it. The rims are shares of the piece's own width. */
const PIECES = [
  { id: 'platter', ratio: '5/3', share: '100%', rim: '4.5%', css: `border-radius: 50%; border-style: solid; border-width: 1px; border-color: ${INK}; outline: 1px solid ${INK}; outline-offset: 5px`, inner: 'border-radius: 50%' },
  { id: 'box', ratio: '7/5', share: '100%', rim: '9%', css: `background-color: oklch(from var(--so-color-accent) min(l, 0.86) min(c, 0.075) h); clip-path: ${FLAPS('9%', '13%')}`, inner: 'border-radius: 0' },
  { id: 'tray', ratio: '1/1', share: '78%', rim: '1.5%', css: `border-radius: 50%; border-style: dotted; border-width: clamp(7px, 1.1vw, 13px); border-color: ${INK}`, inner: 'border-radius: 50%; object-position: 50% 82%' },
  { id: 'plate', ratio: '1/1', share: '78%', rim: '5%', css: `border-radius: 50%; background-color: var(--so-color-surface); border-style: solid; border-width: 1px; border-color: ${INK}; box-shadow: inset 0 0 0 5px var(--so-color-surface), inset 0 0 0 6px ${INK}`, inner: 'border-radius: 50%' }
] as const;

/**
 * The piece itself, centred in the width it is given. `from` is where the entry is read: the entry page's own entry,
 * or the one a list is drawing.
 */
export function servingPiece(b: ContentBuilder, from: '$entry' | '$item'): string {
  const read = (field: string) => ({ [from]: field }) as never;
  const shape = read('field.piece');
  const drawn = PIECES.map((piece) =>
    b.el(piece.id, 'div', {
      name: `On a ${piece.id}`,
      when: { ref: shape, eq: piece.id } as never,
      styles: { base: { width: piece.share, marginInline: 'auto', paddingBlock: piece.rim, paddingInline: piece.rim, customCss: piece.css } }
    }, [
      b.image(`${piece.id}-picture`, read('featuredImage'), { name: 'Picture', styles: { width: 'fill', aspectRatio: piece.ratio, objectFit: 'cover', customCss: piece.inner } })
    ])
  );
  return b.el('piece', 'div', { name: 'Picture', when: read('featuredImage'), collapseEmpty: true, styles: { base: { width: 'fill' } } }, drawn);
}
