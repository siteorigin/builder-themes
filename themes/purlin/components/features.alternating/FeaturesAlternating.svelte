<script>
	/** Alternating service rows, with the picture side set separately for each job. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Recent work',
		heading = 'The jobs we are called for most',
		headingLevel = 'h2',
		lead = 'A few of our recent jobs around Harbour Bay.',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const linked = (item) => has(item?.linkLabel) && (so_editing || has(item.link?.href));
	const written = (item) => has(item?.title) || has(item?.eyebrow) || has(item?.text) || linked(item);
	const populated = (item) => written(item) || has(item?.image?.src);
	const hasItems = $derived(items?.some(populated) || so_editing);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasItems}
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
					{#if populated(item) || so_editing}
						{@const pictureFirst = item.side === 'start'}
						<!-- A visitor sees a row's picture only when one is chosen; the editor keeps its placeholder so one can be. -->
						{@const pictured = Boolean(item.image?.src || so_editing)}
						<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, !pictured && 'alternating__row--bare', so_o?.row, so_oi?.[item.id]?.row]}>
							{#if pictureFirst && pictured}
								<div class="alternating__frame"><SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} /></div>
							{/if}
							{#if written(item) || so_editing}
								<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
									{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
									{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
									{#if linked(item)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if !pictureFirst && pictured}
								<div class="alternating__frame"><SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} /></div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's alternating rows: one service or job per row, ruled off from the next, the copy beside a squared picture
	 * that swaps sides row by row. Stacked on a phone with the picture first.
	 */
	:where(.alternating--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.alternating--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.alternating--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --alternating-rule: color-mix(in srgb, currentColor 24%, transparent); --alternating-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.alternating { align-content: center; padding-block: var(--so-space-section); overflow-wrap: anywhere; container: services / inline-size; }
	.alternating__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.alternating__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.alternating__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.alternating__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.alternating__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.alternating__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.alternating__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--alternating-quiet, var(--so-color-muted));
	}

	.alternating__rows { --alternating-split: 5; display: grid; margin: 0; padding: 0; list-style: none; border-block-end: 1px solid var(--alternating-rule, var(--so-color-border)); }
	.alternating__row { display: grid; row-gap: var(--so-space-lg); min-width: 0; padding-block: var(--so-space-xl); border-block-start: 1px solid var(--alternating-rule, var(--so-color-border)); }
	.alternating__copy { display: grid; align-content: center; justify-items: start; gap: var(--so-space-sm); min-width: 0; }
	.alternating__row-eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.alternating__row-eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.alternating__title {
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.8);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.alternating__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--alternating-quiet, var(--so-color-muted));
		max-width: 32em;
	}
	:where(.alternating__copy) :global(.alternating__link) { padding-block: var(--so-space-sm); padding-inline: 0; }
	.alternating__frame { min-width: 0; overflow: hidden; border-radius: var(--so-radius-lg); }
	:where(.alternating__frame) :global(.alternating__picture) { display: block; width: 100%; aspect-ratio: 3 / 2; object-fit: cover; }
	:where(.alternating--shape-square) :global(.alternating__picture) { aspect-ratio: 1; }
	:where(.alternating--shape-wide) :global(.alternating__picture) { aspect-ratio: 16 / 9; }

	@container services (max-width: 767.98px) {
		.alternating__frame { order: -1; }
	}
	@container services (min-width: 768px) {
		.alternating__row { display: flex; align-items: center; column-gap: var(--so-space-2xl); }
		:where(.alternating__row) > .alternating__copy { flex: var(--alternating-split) 1 0; min-width: 0; }
		/* With no picture the copy keeps a reading measure at the start edge rather than the whole row. */
		:where(.alternating__row--bare) > .alternating__copy { max-width: 48rem; }
		.alternating__frame { flex: calc(12 - var(--alternating-split)) 1 0; min-width: 0; width: auto; }
	}
</style>
