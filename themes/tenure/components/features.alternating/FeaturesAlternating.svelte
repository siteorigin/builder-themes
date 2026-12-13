<script>
	/**
	 * Numbered rows, each hung from an ink rule: a serif numeral and the row's eyebrow on the rule, the title, a few
	 * sentences and a link on one side, and the picture on the other, mounted in a linen mat inside a hairline with its
	 * corners square, the way a print is framed. Rows alternate their picture's side as each one asks; on phones the
	 * picture follows the words. A row without a picture reads as a ledger, with the label in the margin.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What we look after',
		heading = 'Three things most families ask us to plan',
		headingLevel = 'h2',
		lead = 'Each starts with a conversation about what you want your money to do, and ends with a plan you can read.',
		showNumbers = true,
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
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
			<ul role="list" class={['alternating__rows', so_o?.rows]}>
				{#each items as item, index (item.id)}
					{@const pictured = has(item.image)}
					<li class={['alternating__row', pictured ? `alternating__row--side-${item.side === 'start' ? 'start' : 'end'}` : 'alternating__row--plain', so_o?.row, so_oi?.[item.id]?.row]}>
						<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
							{#if showNumbers || has(item.eyebrow)}
								<p class="alternating__row-eyebrow">
									{#if showNumbers}<span class="alternating__numeral" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{/if}
									{#if has(item.eyebrow)}<span data-so-text={so_text?.('items.eyebrow', item.id)}>{item.eyebrow}</span>{/if}
								</p>
							{/if}
							{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
							{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
							{#if has(item.linkLabel)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
							{/if}
						</div>
						{#if pictured}
							<div class={['alternating__mount', so_o?.mount]}>
								<div class="alternating__frame">
									<SoImage image={item.image} sizes="(min-width: 768px) 55vw, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
								</div>
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.alternating {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.alternating) {
		--alternating-mark: var(--so-color-brand);
		--alternating-mat: var(--so-color-surface-alt);
		--alternating-rule: var(--so-color-border);
	}
	:where(.alternating--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--alternating-mat: var(--so-color-background);
	}
	:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--alternating-mark: var(--so-color-accent);
		--alternating-mat: color-mix(in srgb, currentColor 8%, transparent);
		--alternating-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.alternating__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.alternating__intro {
		max-width: 44rem;
	}
	.alternating__eyebrow {
		color: var(--alternating-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.alternating__eyebrow) + .alternating__heading {
		margin-block-start: var(--so-space-xs);
	}
	.alternating__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.alternating__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.alternating__rows {
		--alternating-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
	}
	/* A row hangs from an ink rule; its words and its mounted picture sit under it. */
	.alternating__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.alternating__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.alternating__row-eyebrow {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-md);
		color: var(--alternating-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.alternating__numeral {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: none;
	}
	.alternating__title {
		max-width: 16em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.alternating__text {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.alternating__copy) :global(.alternating__link) {
		margin-block-start: var(--so-space-lg);
	}

	:where(.alternating__copy) > :is(.alternating__title, .alternating__text):where(:first-child) {
		margin-block-start: 0;
	}

	/* The mount: a linen mat inside a hairline, the picture square-cornered within it. */
	.alternating__mount {
		min-width: 0;
		padding: var(--so-space-md);
		border: 1px solid var(--alternating-rule);
		border-radius: var(--so-radius-sm);
		background-color: var(--alternating-mat);
	}
	.alternating__frame {
		overflow: hidden;
	}
	:where(.alternating__mount) :global(.alternating__picture) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.alternating--shape-square .alternating__mount) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	:where(.alternating--shape-wide .alternating__mount) :global(.alternating__picture) {
		aspect-ratio: 16 / 9;
	}

	/* Reading order stays the same. Only a wide row can put the picture first. */
	@media (min-width: 768px) {
		:where(.alternating__row--side-start) .alternating__mount {
			order: -1;
		}
		:where(.alternating__row--plain) .alternating__copy:where(:has(.alternating__row-eyebrow)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-grid-gutter);
			justify-items: start;
		}
		:where(.alternating__row--plain .alternating__copy:has(.alternating__row-eyebrow)) > :where(:not(.alternating__row-eyebrow)) {
			grid-column: 2;
		}
		:where(.alternating__row--plain .alternating__row-eyebrow) + .alternating__title {
			margin-block-start: 0;
		}
		.alternating__row {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-grid-gutter);
		}
		.alternating__copy {
			flex: var(--alternating-split) 1 0;
		}
		.alternating__mount {
			flex: calc(12 - var(--alternating-split)) 1 0;
		}
	}
</style>
