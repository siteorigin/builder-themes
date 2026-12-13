<script>
	/**
	 * Alternating rows like the spreads of a menu: a numeral, an eyebrow, a title and text on one side and a 4:3 picture
	 * on a paper mat on the other, a dotted rule between rows. The picture comes first in the source so a phone shows
	 * it above its copy; each row's side puts it at the start or the end from tablet up. A row without a picture has no
	 * empty frame on the site: its numeral and title stand beside its text instead, as a ruled step.
	 *
	 * The `overnight` layout tells the rows as an evening, a night and the day after. The heading and the first row's
	 * picture stand on the opening's ground; its words are read in the dark; the second row is a dome of dough coming up
	 * out of that dark; and from there down the page is light, each later row a wide picture with its words under it.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we cook',
		heading = 'From the market to the pass',
		headingLevel = 'h2',
		lead = 'A day in the kitchen, from the first delivery to the last plate.',
		items,
		numberRows = true,
		phoneOrder = 'picture',
		variant_tone = 'default',
		variant_shape = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
	const hasWords = (item) => has(item.title) || has(item.text) || has(item.eyebrow) || (has(item.linkLabel) && has(item.link));
	const shown = $derived((items ?? []).filter((item) => so_editing || has(item.image) || hasWords(item)));
	const side = (item) => item.side === 'start' || item.side === 'end' ? item.side : shown.indexOf(item) % 2 ? 'start' : 'end';
	const light = (i) => i === 0 ? 'evening' : i === 1 ? 'night' : 'day';
	const overnight = $derived(variant_layout === 'overnight');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'alternating', 'so-section', overnight && 'overnight',
		overnight ? `overnight--tone-${variant_tone}` : `alternating--tone-${variant_tone}`,
		`alternating--shape-${variant_shape}`, !numberRows && 'alternating--unnumbered',
		phoneOrder === 'words' && 'alternating--words-first', so_o?.root, className
	]}
	hidden={!so_editing && !hasIntro && !shown.length}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={[overnight ? 'overnight__inner' : 'alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', overnight && 'overnight__opening', so_o?.intro]}>
				{#if has(eyebrow)}
					<p data-so-text={so_text?.('eyebrow')} class={['alternating__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					<div class="alternating__heading-box">
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={[overnight ? 'overnight__heading' : 'alternating__heading', so_o?.heading]}>{heading}</svelte:element>
					</div>
				{/if}
				{#if has(lead)}
					<div class="alternating__lead-box">
						<p data-so-text={so_text?.('lead')} class={[overnight ? 'overnight__lead' : 'alternating__lead', so_o?.lead]}>{lead}</p>
					</div>
				{/if}
			</div>
		{/if}
		{#if shown.length}
			<ul role="list" class={['alternating__rows', so_o?.rows]}>
				{#each items ?? [] as item (item.id)}
					{@const i = shown.indexOf(item)}
					{#if i >= 0}
						<li class={[
							'alternating__row', overnight && 'overnight__row',
							overnight ? `overnight__row--${light(i)}` : `alternating__row--side-${side(item)}`,
							so_o?.row, so_oi?.[item.id]?.row
						]}>
							{#if has(item.image) || so_editing}
								<div class={[overnight ? 'alternating__photo' : 'alternating__figure', so_o?.rowFrame, so_oi?.[item.id]?.rowFrame]}>
									<div class="alternating__crop">
										<SoImage image={item.image} eager={so_eager && i === 0} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
									</div>
								</div>
							{/if}
							{#if hasWords(item) || so_editing}
								<div class={['alternating__copy', overnight && 'overnight__words', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.eyebrow)}
										<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowLabel, so_oi?.[item.id]?.rowLabel]}>{item.eyebrow}</p>
									{/if}
									{#if has(item.title)}
										<div class="alternating__name">
											<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
										</div>
									{/if}
									{#if has(item.text)}
										<div class="alternating__words">
											<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>
										</div>
									{/if}
									{#if has(item.linkLabel) && has(item.link)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['alternating__link', so_o?.rowLink, so_oi?.[item.id]?.rowLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:where(.alternating--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.alternating {
		--overnight-dome: 100;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.alternating__inner {
		--alternating-rule: color-mix(in srgb, currentColor 40%, transparent);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The section head: the heading and its note, with no rule over them, each keeping its own measure in its column. */
	.alternating__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.alternating__eyebrow {
		margin: 0;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.alternating__heading {
		max-inline-size: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.alternating__lead {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: color-mix(in srgb, currentColor 82%, transparent);
		text-wrap: balance;
	}
	:where(.alternating--tone-default, .alternating--tone-muted) .alternating__lead {
		color: var(--so-color-muted);
	}
	@media (min-width: 1024px) {
		.alternating__intro:where(:has(.alternating__lead):has(.alternating__heading, .alternating__eyebrow)) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		.alternating__heading-box,
		:where(.alternating__intro) .alternating__eyebrow {
			grid-column: 1;
		}
		:where(.alternating__intro:has(.alternating__heading, .alternating__eyebrow)) .alternating__lead-box {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: end;
		}
		.alternating__lead {
			margin-block-start: 0;
		}
	}

	.alternating__intro:where(:last-child) {
		margin-block-end: 0;
	}
	/* The Rows' split: how many of twelve columns each row's copy takes beside its picture, from tablet up. */
	.alternating__rows {
		--alternating-split: 5;
		display: grid;
		counter-reset: row;
	}
	.alternating__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		border-block-start: 1px dotted var(--alternating-rule);
		counter-increment: row;
	}
	.alternating__row:where(:last-child) {
		border-block-end: 1px dotted var(--alternating-rule);
	}
	@media (min-width: 768px) {
		.alternating__row {
			--alternating-gap: var(--so-space-2xl);
			flex-direction: row;
			align-items: center;
			column-gap: var(--alternating-gap);
			padding-block: var(--so-space-2xl);
		}
		.alternating__row--side-end {
			flex-direction: row-reverse;
		}
		.alternating__copy {
			flex: var(--alternating-split) 1 0;
			min-inline-size: 0;
		}
		.alternating__figure {
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-inline-size: 0;
		}
	}

	@media (max-width: 767.98px) {
		:where(.alternating--words-first) .alternating__figure {
			order: 1;
		}
	}
	.alternating__crop {
		overflow: hidden;
	}
	/* A paper mat; 4:3 by default, square or wide by the shape option. */
	.alternating__figure {
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
	}
	:where(.alternating--tone-inverse) .alternating__figure {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.alternating__figure) :global(.alternating__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		min-block-size: 0;
		object-fit: cover;
	}
	:where(.alternating--shape-square .alternating__figure) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	:where(.alternating--shape-wide .alternating__figure) :global(.alternating__picture) {
		aspect-ratio: 3 / 2;
	}
	:where(.alternating--shape-portrait .alternating__figure) :global(.alternating__picture) {
		aspect-ratio: 4 / 5;
	}
	:where(.alternating__figure) :global(.so-img--placeholder) {
		display: grid;
		place-items: center;
		border: 0;
		background: color-mix(in srgb, currentColor 7%, transparent);
		color: color-mix(in srgb, currentColor 55%, transparent);
	}

	/* The copy: a numeral, then the eyebrow, title, text and link. */
	.alternating__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	:where(.alternating:not(.overnight, .alternating--unnumbered)) .alternating__copy::before {
		content: counter(row, decimal-leading-zero);
		content: counter(row, decimal-leading-zero) / '';
		margin-block-end: var(--so-space-sm);
		color: var(--so-color-olive, var(--so-color-muted));
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1;
		font-weight: var(--so-text-h2-weight);
		font-variant-numeric: lining-nums tabular-nums;
	}
	:where(.alternating--tone-inverse) .alternating__copy::before {
		color: var(--so-color-accent);
	}
	/* The title and the text each fill the copy's width, and keep their own measure inside it. */
	.alternating__name,
	.alternating__words {
		inline-size: 100%;
		min-inline-size: 0;
	}
	.alternating__row-eyebrow {
		margin: 0 0 var(--so-space-xs);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.alternating__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.alternating__text {
		max-inline-size: 30em;
		margin-block-start: var(--so-space-sm);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
	:where(.alternating--tone-default, .alternating--tone-muted) .alternating__text {
		color: var(--so-color-muted);
	}
	:where(.alternating__copy) > :global(.alternating__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		margin-block-start: var(--so-space-xs);
		padding-inline: 0;
	}

	/* No picture: from tablet up the numeral, eyebrow and title keep the start, and the text and link stand beside them. */
	@media (min-width: 768px) {
		.alternating__copy:where(:first-child:not(.overnight__words)) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-rows: auto auto auto 1fr;
			column-gap: var(--alternating-gap);
		}
		.alternating__copy:where(:first-child:not(.overnight__words))::before,
		:where(.alternating__copy:first-child:not(.overnight__words)) > :is(.alternating__row-eyebrow, .alternating__name) {
			grid-column: 1;
		}
		.alternating__words:where(.alternating__copy:first-child:not(.overnight__words) > *) {
			grid-column: 2;
			grid-row: 1 / span 3;
		}
		.alternating__text:where(.alternating__copy:first-child:not(.overnight__words) *) {
			margin-block-start: 0;
		}
		:where(.alternating__copy:first-child:not(.overnight__words)) > :global(.alternating__link) {
			grid-column: 2;
			grid-row: 4;
			justify-self: start;
		}
	}

	/*
	 * Overnight: the opening's ground, the dark, and the dough coming up out of it. The dome is in the page's own ground,
	 * so the morning it rises into is the rest of the page.
	 */
	.overnight {
		--overnight-day: var(--so-color-background);
		padding-block: 0 var(--so-space-section);
		background-color: var(--overnight-day);
		color: var(--so-color-text);
		text-align: center;
	}
	.overnight:where(.overnight--tone-muted) {
		--overnight-day: var(--so-color-surface-alt);
	}
	.overnight__inner {
		margin-inline: auto;
	}
	:where(.overnight__opening) :is(.alternating__heading-box, .alternating__lead-box),
	:where(.overnight__words) :is(.alternating__name, .alternating__words) {
		display: grid;
		justify-items: center;
		max-inline-size: 100%;
	}
	.overnight__opening {
		display: flex;
		margin: 0 auto;
		row-gap: 0;
		flex-direction: column;
		align-items: center;
		padding: clamp(var(--so-space-lg), 4vw, var(--so-space-2xl)) var(--so-container-gutter);
		background-color: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
		container-type: inline-size;
	}
	:where(.overnight__opening) .alternating__eyebrow {
		color: var(--so-color-opening-accent, var(--so-color-on-opening, var(--so-color-text)));
		margin-block-end: var(--so-space-md);
	}
	:where(.overnight--tone-inverse) .overnight__opening {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.overnight--tone-inverse .overnight__opening) .alternating__eyebrow {
		color: var(--so-color-on-inverse);
	}
	.overnight__heading {
		max-inline-size: min(11em, 100%);
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.25), 19cqi);
		line-height: 0.98;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.overnight__lead {
		max-inline-size: 30em;
		margin-block-start: var(--so-space-md);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: balance;
	}
	.overnight__row {
		flex-flow: column nowrap;
		align-items: stretch;
		gap: 0;
		padding-block: 0;
		border: 0;
	}
	.overnight__words {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: center;
		inline-size: 100%;
		max-inline-size: calc(34rem + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	:where(.overnight__words) .alternating__title {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	:where(.overnight__words) .alternating__text {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: inherit;
		text-wrap: balance;
	}
	:where(.overnight__words) .alternating__row-eyebrow {
		order: -1;
		color: inherit;
	}
	:where(.overnight__words) > :global(.alternating__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		margin-block-start: var(--so-space-sm);
	}
	:where(.alternating__photo) :global(.alternating__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		object-fit: cover;
	}
	:where(.overnight__row--evening .alternating__photo) :global(.alternating__picture) {
		aspect-ratio: 16 / 10;
		object-position: 50% 62%;
	}
	/* The dark: the evening's words, then nothing but a thin moon while the dough is left alone. */
	.overnight__row--evening {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		padding-block-end: var(--so-space-3xl);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.overnight__row--evening::after {
		content: '';
		align-self: center;
		inline-size: 2.5rem;
		block-size: 2.5rem;
		margin-block-start: var(--so-space-2xl);
		border-radius: 50%;
		box-shadow: 0.7rem 0.3rem 0 0 var(--so-color-accent);
		translate: -0.35rem;
		rotate: -20deg;
	}
	:where(.overnight__row--evening) .overnight__words {
		padding-block-start: var(--so-space-2xl);
	}
	/* The dough: a dome in the page's ground, standing on it. */
	.overnight__row--night,
	.overnight__row--day {
		--so-surface-ink: var(--so-color-brand);
		--so-surface-ink-text: var(--so-color-on-brand);
		--so-surface-ink-secondary: var(--so-color-brand);
		--so-surface-ink-secondary-edge: var(--so-color-brand);
	}
	.overnight__row--night {
		--dome-height: calc(clamp(7rem, 21vw, 18rem) * var(--overnight-dome) / 100);
		--dome-lift: calc(clamp(3rem, 12vw, 11rem) * var(--overnight-dome) / 100);
		background: var(--overnight-day) linear-gradient(var(--so-color-inverse), var(--so-color-inverse)) no-repeat 0 0 / 100% var(--dome-height);
	}
	.overnight__row--night::before {
		content: '';
		display: block;
		flex: none;
		inline-size: min(100%, 74rem);
		block-size: var(--dome-height);
		margin-inline: auto;
		margin-block-end: -1px;
		border-radius: 50% 50% 0 0 / 100% 100% 0 0;
		background-color: var(--overnight-day);
	}
	:where(.overnight__row--night) .overnight__words {
		position: relative;
		max-inline-size: none;
		margin-block-start: calc(-1 * var(--dome-lift));
		padding-block-end: var(--so-space-2xl);
		background: linear-gradient(var(--overnight-day), var(--overnight-day)) no-repeat 0 100% / 100% calc(100% - var(--dome-lift));
	}
	:where(.overnight__row--night) :is(.alternating__text, .alternating__title, .alternating__row-eyebrow) {
		max-inline-size: min(34rem, 90%);
	}
	/* A pixel under the dough, so no seam of the dark shows between them. */
	.overnight__row--day {
		margin-block-start: -1px;
		background-color: var(--overnight-day);
	}
	.overnight__row--day:where(.overnight__row--day + *) {
		padding-block-start: var(--so-space-2xl);
	}
	:where(.overnight__row--day, .overnight__row--night) .alternating__photo {
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		margin-block-end: var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
	}
	:where(.overnight__row--night) .alternating__photo {
		order: 1;
		padding-block-end: var(--so-space-lg);
		background-color: var(--overnight-day);
	}
	:where(:is(.overnight__row--day, .overnight__row--night) .alternating__photo) :global(.alternating__picture) {
		aspect-ratio: 4 / 3;
		border-radius: var(--so-radius-sm);
	}
	@media (min-width: 768px) {
		:where(.overnight__row--evening .alternating__photo) :global(.alternating__picture) {
			aspect-ratio: auto;
			block-size: clamp(20rem, 34vw, 34rem);
		}
		:where(:is(.overnight__row--day, .overnight__row--night) .alternating__photo) :global(.alternating__picture) {
			aspect-ratio: 2 / 1;
		}
	}
	/* In Overnight the first picture keeps its panoramic crop. Later photographs take the chosen shape. */
	:where(.alternating--shape-square .overnight__row:not(.overnight__row--evening)) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	:where(.alternating--shape-wide .overnight__row:not(.overnight__row--evening)) :global(.alternating__picture) {
		aspect-ratio: 3 / 2;
	}
	:where(.alternating--shape-portrait .overnight__row:not(.overnight__row--evening)) :global(.alternating__picture) {
		aspect-ratio: 4 / 5;
	}
</style>
