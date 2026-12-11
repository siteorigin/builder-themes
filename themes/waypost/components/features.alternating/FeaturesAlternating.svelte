<script>
	/**
	 * Alternating rows, composed like a spread: a large picture and, anchored to its lower edge, a ruled block of copy
	 * (a numeral, an eyebrow, the title, the text and an optional link). Each row says which side its picture takes
	 * from tablet up; on a phone the picture always comes first. A row with no picture is a ruled text row, title at
	 * the start and text at the end, never an empty frame. The picture shape is Landscape (3:2), Square or Wide (2:1).
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Rooms and spaces worth a closer look',
		headingLevel = 'h2',
		lead = 'A few of the places guests spend most of their time at Alder House.',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;

</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="alternating__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{@const pictureFirst = item.side === 'start'}
					<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, !has(item.image) && 'alternating__row--bare', so_o?.row, so_oi?.[item.id]?.row]}>
						{#if pictureFirst && has(item.image)}
							<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
						{/if}
						<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
							{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
							{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
							{#if has(item.linkLabel)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
							{/if}
						</div>
						{#if !pictureFirst && has(item.image)}
							<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.alternating {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--alt-rule: var(--so-color-border);
		--alt-muted: var(--so-color-muted);
		--alt-accent: var(--so-color-brand);
		--alt-ratio: 3 / 2;
	}
	.alternating:where(.alternating--shape-square) {
		--alt-ratio: 1 / 1;
	}
	.alternating:where(.alternating--shape-wide) {
		--alt-ratio: 2 / 1;
	}
	.alternating:where(.alternating--tone-muted) {
		background: var(--so-color-surface-alt);
		--alt-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.alternating:where(.alternating--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--alt-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--alt-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--alt-accent: var(--so-color-accent);
	}

	.alternating__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.alternating__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.alternating__eyebrow,
	.alternating__row-eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--alt-accent);
	}
	.alternating__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.alternating__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--alt-muted);
	}

	/* The Rows' split: how many of twelve columns each row's copy takes beside its picture, from tablet up. */
	.alternating__rows {
		--alternating-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-3xl);
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: row;
	}
	/* A row on a phone: the picture first, then its ruled copy. */
	.alternating__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		counter-increment: row;
	}
	:where(.alternating__row) :global(.alternating__picture) {
		order: -1;
		display: block;
		width: 100%;
		min-width: 0;
		height: auto;
		aspect-ratio: var(--alt-ratio);
		object-fit: cover;
	}
	.alternating__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		align-items: flex-start;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--alt-rule);
		min-width: 0;
	}
	/* The row's numeral: a quiet tabular figure above its eyebrow. */
	.alternating__copy::before {
		content: counter(row, decimal-leading-zero);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--alt-muted);
	}
	.alternating__title {
		max-width: 16em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.alternating__text {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--alt-muted);
	}
	:where(.alternating__copy) :global(.alternating__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	@media (min-width: 768px) {
		.alternating__row {
			flex-direction: row;
			align-items: flex-end;
			gap: var(--so-space-2xl);
		}
		.alternating__copy {
			flex: var(--alternating-split) 1 0;
		}
		:where(.alternating__row) :global(.alternating__picture) {
			order: 0;
			flex: calc(12 - var(--alternating-split)) 1 0;
		}
		/* The picture first: it takes the start side and the copy follows. */
		:where(.alternating__row--side-start) :global(.alternating__picture) {
			order: -1;
		}
		:where(.alternating__row--side-end) :global(.alternating__picture) {
			order: 1;
		}
		/* No picture: a ruled text row, the title at the start and the text at the end. */
		:where(.alternating__row--bare) .alternating__copy {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-areas: 'num num' 'eyebrow eyebrow' 'title text';
			column-gap: var(--so-space-2xl);
			flex: 1 1 100%;
		}
		:where(.alternating__row--bare) .alternating__copy::before {
			grid-area: num;
		}
		:where(.alternating__row--bare) .alternating__row-eyebrow {
			grid-area: eyebrow;
		}
		:where(.alternating__row--bare) .alternating__title {
			grid-area: title;
		}
		:where(.alternating__row--bare) .alternating__text {
			grid-area: text;
		}
	}
</style>
