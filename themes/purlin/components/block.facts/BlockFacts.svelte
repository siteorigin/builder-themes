<script>
	/** A list of practical details. Empty rows stay available for editing. A standalone list lines up with the page, and one in a column fills the column. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Key facts',
		headingLevel = 'h3',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** A published sheet shows only rows with a value: a value cleared in the editor leaves no label over nothing. */
	const shown = $derived(so_editing || items?.some((item) => has(item.label) && has(item.value)));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

<!-- Let a long address break at the domain. Copying it still gives the exact address. -->
{#snippet address(copy)}
	{#if /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(copy)}
		<bdi dir="ltr">{#each String(copy).split(/(?<=@)/u) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}</bdi>
	{:else}
		{@render prose(copy)}
	{/if}
{/snippet}

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- A published sheet with no row to show is left out: no heading or frame over nothing. -->
{#if shown}
<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(items)}
		<dl class={['facts__list', so_o?.list]}>
			{#each items as item (item.id)}
				{#if so_editing || (has(item.label) && has(item.value))}
					<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
						<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
						<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
							{#if !has(item.value)}
								—
							{:else if item.link?.href}
								<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir={/^(tel|mailto):/i.test(item.link.href) ? 'ltr' : 'auto'}>{@render address(item.value)}</SoLink>
							{:else}
								<span data-so-text={so_text?.('items.value', item.id)} dir="auto">{@render address(item.value)}</span>
							{/if}
						</dd>
					</div>
				{/if}
			{/each}
		</dl>
	{/if}
</div>
{/if}

<style>
	/*
	 * Purlin's facts: labelled rows, the way a job sheet reads. A hairline over each row, the label small and muted at
	 * the start, the value plain and a little heavier beside it (or under it, or in a grid of pairs). The card tone is
	 * white with a hairline edge; nothing here claims a licence or a number the owner did not write.
	 */
	:where(.facts--tone-default) { background-color: var(--so-color-surface); color: var(--so-color-text); }
	:where(.facts--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.facts--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.facts { container: fact-list / inline-size; --facts-rule: var(--so-color-border); display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; padding: var(--so-space-lg); border-radius: var(--so-radius-md); }
	.facts--tone-default { border: 1px solid var(--so-color-border); }
	/*
	 * Placed straight on a page, the facts are a full-width strip: the ground runs edge to edge and the rows line up with
	 * the page's container. Inside a column or a section's content they are the plain boxed list above.
	 */
	.facts {
		padding-block: var(--so-space-xl);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		border-radius: 0;
		border-inline: 0;
	}
	.facts:where(:global(.split__primary > *, .split__secondary > *, .section__container > *, .docket__work > *, .docket__details > *)) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		border-inline: 1px solid var(--so-color-border);
	}
	.facts--tone-muted:where(:global(.split__primary > *, .split__secondary > *, .section__container > *, .docket__work > *, .docket__details > *)), .facts--tone-inverse:where(:global(.split__primary > *, .split__secondary > *, .section__container > *, .docket__work > *, .docket__details > *)) { border-inline-color: transparent; }
	.facts--tone-inverse { --facts-rule: color-mix(in srgb, currentColor 24%, transparent); }
	/* The heading is set as Purlin's eyebrow (an amber square, then small capitals), the one marker grammar the
	 * theme uses for a label over content, so a facts strip under a hero does not read as a second kind of heading. */
	.facts__heading {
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
	:where(.facts--tone-inverse) .facts__heading { color: var(--so-color-accent); }
	.facts__heading::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-color-accent); }
	.facts__list { display: grid; margin: 0; min-width: 0; }
	.facts__row {
		display: grid;
		grid-template-columns: minmax(5.5rem, min(38%, 12rem)) minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-md);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--facts-rule);
	}
	.facts__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.facts--tone-inverse) .facts__label { color: color-mix(in srgb, currentColor 78%, transparent); }
	.facts__value { margin: 0; min-width: 0; font-weight: var(--so-text-h3-weight); line-height: var(--so-text-body-line-height); overflow-wrap: anywhere; }

	/* A linked value is a full-height tap target without adding to the row. */
	:where(.facts__value) :global(a) { display: inline-block; align-content: center; min-width: min(100%, 2.75rem); min-height: 2.75rem; max-width: 100%; padding-block: var(--so-space-sm); margin-block: calc(-1 * var(--so-space-sm)); }

	/* Labels above values: each row is a short stack. */
	:where(.facts--layout-stacked) .facts__row { grid-template-columns: minmax(0, 1fr); }
	/* A grid of pairs: ruled cells of label over value, as many across as the width holds. */
	:where(.facts--layout-grid) .facts__list { grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); column-gap: var(--so-space-lg); }
	:where(.facts--layout-grid) .facts__row { grid-template-columns: minmax(0, 1fr); align-content: start; }
	/* Four pairs go two by two until all four fit on one line, never three over one. */
	:where(.facts--layout-grid) .facts__list:where(:has(> :nth-child(4):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	@container fact-list (max-width: 27.5rem) {
		:where(.facts--layout-grid) .facts__list:where(:has(> :nth-child(4):last-child)) { grid-template-columns: minmax(0, 1fr); }
	}
	@container fact-list (min-width: 56rem) {
		:where(.facts--layout-grid) .facts__list:where(:has(> :nth-child(4):last-child)) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	@media (max-width: 479.98px) {
		/* A strip keeps the page's gutter; a boxed list tightens its own padding. */
		.facts { padding-block: var(--so-space-lg); }
		.facts:where(:global(.split__primary > *, .split__secondary > *, .section__container > *, .docket__work > *, .docket__details > *)) { padding: var(--so-space-md); }
	}
	@container fact-list (max-width: 25rem) {
		.facts__row { grid-template-columns: minmax(0, 1fr); }
	}
</style>
