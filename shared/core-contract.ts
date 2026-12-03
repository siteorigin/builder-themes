/**
 * The theme contract: what every theme must provide so that any theme's components render on a site using it.
 *
 * A site can place a component from any installed theme, so a component may rely on its site's theme for two things
 * only: the core tokens below (read as `var(--so-<group>-<name>)`) and the core classes the theme's base stylesheet
 * styles. Anything else it reads from a theme it reads with a fallback (`var(--so-x, <fallback>)`), or declares
 * itself. `tests/portability.test.ts` holds every theme and every component to this.
 *
 * The lists were taken from Foundation, the first theme: all 49 of its tokens, and every class its base stylesheet
 * defines (each one either drawn by the Builder's runtime or relied on by a component). A change here is a change to
 * every theme.
 */

/** The tokens every theme defines. Components may read any of them without a fallback. */
export const CORE_TOKEN_IDS = [
  // Colours
  'color.background',
  'color.surface',
  'color.surface-alt',
  'color.text',
  'color.muted',
  'color.brand',
  'color.brand-strong',
  'color.on-brand',
  'color.accent',
  'color.inverse',
  'color.on-inverse',
  'color.border',
  'color.focus',
  'color.error',
  'color.error-on-inverse',
  // Font families
  'font.body',
  'font.display',
  // Text styles (each read as --so-text-<style>-family | size | line-height | weight | tracking | transform)
  'text.display',
  'text.h1',
  'text.h2',
  'text.h3',
  'text.lead',
  'text.body',
  'text.small',
  'text.eyebrow',
  'text.stat',
  'text.button',
  // Spacing
  'space.2xs',
  'space.xs',
  'space.sm',
  'space.md',
  'space.lg',
  'space.xl',
  'space.2xl',
  'space.3xl',
  'space.section',
  // Containers
  'container.reading',
  'container.content',
  'container.gutter',
  // Radii
  'radius.sm',
  'radius.md',
  'radius.lg',
  'radius.pill',
  'radius.button',
  // Borders and shadows
  'border.default',
  'border.strong',
  'shadow.sm',
  'shadow.md',
  'shadow.lg'
] as const;

export type CoreTokenId = (typeof CORE_TOKEN_IDS)[number];

/**
 * The classes every theme's base stylesheet styles, by what they are for. Each group says who puts the class on the
 * page: the Builder's runtime and generator (links, images, rich text, dialogs) or the components themselves.
 */
export const CORE_CLASS_GROUPS = {
  /** Set on the page's root by the generated site while its script runs: the theme hides `so-state-off` content under it. */
  page: ['so-js'],
  /** Section hooks components put on their roots and cards (docs/SVELTE.md, "Hooks the theme's stylesheet reads"). */
  sections: ['so-section', 'so-surface', 'so-container', 'so-divider'],
  /** Buttons and links, drawn by the runtime's `SoLink` (`appearance`) and by components' own buttons. */
  actions: [
    'so-btn',
    'so-btn--primary',
    'so-btn--secondary',
    'so-btn--light',
    'so-btn--text',
    'so-link',
    'so-plain-link',
    'so-link__icon',
    'so-link__icon--start',
    'so-link__icon--end',
    'so-card-link',
    'so-action--image',
    'so-skip-link'
  ],
  /** Rich text from the runtime's `SoRichText`, its lists by kind. */
  rich: ['so-rich', 'so-rich--bullet', 'so-rich--check', 'so-rich--number'],
  /** Pictures and icons from the runtime's `SoImage` and `SoIcon`. */
  media: ['so-img', 'so-img--placeholder', 'so-icon'],
  /** Component state and accessibility helpers. */
  state: ['so-state-off', 'so-visually-hidden', 'so-choice-group', 'so-choice-off', 'so-tablist', 'so-filter', 'so-filter__pill'],
  /** Forms: the hooks the theme reads to give a form its own colours and to leave its controls out of print. */
  forms: ['so-form', 'so-form__form', 'so-form__inner', 'so-form__field', 'so-form__actions', 'so-form__messages', 'so-form__trap'],
  /** The site header: the hooks the Builder's header script and the theme's print and scroll rules read. */
  header: ['so-header', 'so-header__menu', 'so-header__nav', 'so-header__search', 'so-header__toggle', 'so-header__cta'],
  /** The runtime's dialogs, drawers, image viewer, carousel controls and entry navigation. */
  runtime: [
    'so-overlay',
    'so-overlay--drawer-start',
    'so-overlay--drawer-end',
    'so-overlay--drawer-bottom',
    'so-viewer',
    'so-viewer__figure',
    'so-viewer__img',
    'so-viewer__caption',
    'so-viewer__count',
    'so-viewer__close',
    'so-viewer__nav',
    'so-viewer__step',
    'so-carousel__status',
    'so-carousel__step',
    'so-entry-nav'
  ]
} as const;

/** Every core class, in one list. */
export const CORE_CLASSES: readonly string[] = Object.values(CORE_CLASS_GROUPS).flat();

/** The CSS custom property a token is read through: `color.brand` → `--so-color-brand`. */
export const tokenVar = (id: string): string => `--so-${id.replace('.', '-')}`;

/** The text-style properties each `text.*` token is read through. */
export const TEXT_STYLE_FIELDS = ['family', 'size', 'line-height', 'weight', 'tracking', 'transform'] as const;

/** Every custom property the core tokens are read through. */
export const CORE_TOKEN_VARS: ReadonlySet<string> = new Set(
  // A text style is read only through its parts: the generator writes no `--so-text-h2` of its own.
  CORE_TOKEN_IDS.flatMap((id) => (id.startsWith('text.') ? TEXT_STYLE_FIELDS.map((f) => `${tokenVar(id)}-${f}`) : [tokenVar(id)]))
);
