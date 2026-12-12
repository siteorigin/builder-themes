<script>
	/**
	 * Scope: what a job covers and what it leaves out, written as two short lists a visitor can check before they ask.
	 * An eyebrow, a heading and a lead; then "Included" as a ticked list and "Not included" as a list marked with a
	 * dash, each under its own heading, so the difference never rests on the marks alone; then a note (how the work is
	 * priced, say) and, when there is one, a picture of the work.
	 *
	 * On a phone everything stacks, the picture first. From a tablet's width the two lists sit side by
	 * side; from a desktop's width the picture takes the end third of the row beside the heading and the lists.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'What the job covers',
		headingLevel = 'h2',
		lead = '',
		includedHeading = 'Included',
		included,
		excludedHeading = 'Not included',
		excluded,
		note = '',
		image = { src: null, alt: '' },
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each list's heading sits one level under the section's heading. */
	const listLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	/** Only rows with words show: a row cleared in the editor leaves no empty tick. */
	const ins = $derived((included ?? []).filter((row) => has(row.text)));
	const outs = $derived((excluded ?? []).filter((row) => has(row.text)));
	const pictured = $derived(Boolean(image?.src) || Boolean(so_text));
</script>

<section
	class={['scope', 'so-section', `scope--tone-${variant_tone}`, pictured && 'scope--pictured', has(note) && 'scope--noted', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['scope__inner', so_o?.container]}>
		<div class={['scope__column', so_o?.scopeColumn]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['scope__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="scope__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['scope__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['scope__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if has(ins) || has(outs)}
				<div class={['scope__lists', so_o?.lists]}>
					{#if has(ins)}
						<div class={['scope__group', 'scope__group--in', so_o?.includedGroup]}>
							{#if has(includedHeading)}
								<svelte:element this={listLevel} data-so-text={so_text?.('includedHeading')} class={['scope__group-heading', so_o?.groupHeading]}>{includedHeading}</svelte:element>
							{/if}
							<ul role="list" class="scope__list">
								{#each included ?? [] as row (row.id)}
									{#if ins.includes(row)}
										<li class={['scope__row', so_o?.row, so_oi?.[row.id]?.row]}>
											<span class="scope__mark" aria-hidden="true"><SoIcon name="check" /></span>
											<span data-so-text={so_text?.('included.text', row.id)} class="scope__text">{row.text}</span>
										</li>
									{/if}
								{/each}
							</ul>
						</div>
					{/if}
					{#if has(outs)}
						<div class={['scope__group', 'scope__group--out', so_o?.excludedGroup]}>
							{#if has(excludedHeading)}
								<svelte:element this={listLevel} data-so-text={so_text?.('excludedHeading')} class={['scope__group-heading', so_o?.groupHeading]}>{excludedHeading}</svelte:element>
							{/if}
							<ul role="list" class="scope__list">
								{#each excluded ?? [] as row (row.id)}
									{#if outs.includes(row)}
										<li class={['scope__row', so_o?.outRow, so_oi?.[row.id]?.outRow]}>
											<span class="scope__mark" aria-hidden="true"><SoIcon name="minus" /></span>
											<span data-so-text={so_text?.('excluded.text', row.id)} class="scope__text">{row.text}</span>
										</li>
									{/if}
								{/each}
							</ul>
						</div>
					{/if}
				</div>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['scope__note', so_o?.note]}>{note}</p>{/if}
		</div>
		{#if pictured}
			<div class={['scope__picture', so_o?.pictureColumn]}>
				<figure class={['scope__figure', so_o?.figure]}>
					<SoImage {image} sizes="(min-width: 1024px) 33vw, 100vw" class={['scope__media', so_o?.media]} />
				</figure>
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's scope: a job sheet's two columns, what we do and what we do not, ruled like the rest of the theme. Each
	 * row starts with a small squared key: a tick on the brand's ink for what is included, a dash on a quiet ground for
	 * what is not, and each list has its own heading in words. The note under them is a dashed row, the theme's mark for
	 * "what happens at the edge". The picture, when there is one, is the work itself at 4:3.
	 */
	:where(.scope--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.scope--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.scope--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.scope) {
		--scope-rule: var(--so-color-border);
		--scope-quiet: var(--so-color-muted);
		--scope-ink: var(--so-surface-ink, var(--so-color-brand));
		--scope-key: var(--so-color-brand);
		--scope-on-key: var(--so-color-on-brand);
	}
	:where(.scope--tone-inverse) {
		--scope-rule: color-mix(in srgb, currentColor 26%, transparent);
		--scope-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--scope-ink: currentColor;
		--scope-key: var(--so-color-accent);
		--scope-on-key: var(--so-color-inverse);
	}
	.scope {
		align-content: center;
		container: scope / inline-size;
		padding-block: var(--so-space-section);
	}
	.scope__inner {
		--scope-split: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The heading, the lists and the note keep the section's own spacing between them. */
	.scope__column { display: grid; grid-template-columns: minmax(0, 1fr); row-gap: inherit; min-width: 0; }
	.scope__intro { display: grid; gap: var(--so-space-sm); max-width: 40rem; }
	.scope__eyebrow {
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
		color: var(--scope-ink);
	}
	.scope__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.scope__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.scope__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--scope-quiet); text-wrap: pretty; }

	/* The lists: one under the other on a phone, side by side from a tablet's width. */
	.scope__lists { --scope-included-split: 6; display: grid; gap: var(--so-space-lg); min-width: 0; }
	.scope__group { display: grid; align-content: start; gap: var(--so-space-xs); min-width: 0; }
	.scope__group-heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		padding-block-end: var(--so-space-xs);
	}
	.scope__list { display: grid; margin: 0; padding: 0; list-style: none; border-block-end: 1px solid var(--scope-rule); }
	.scope__row {
		display: grid;
		grid-template-columns: 1.5rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		align-items: start;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--scope-rule);
	}
	/* The key: a small square holding the tick or the dash, aligned to the first line of the row's words. */
	.scope__mark {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		margin-block-start: calc((var(--so-text-body-line-height) * 1em - 1.5rem) / 2);
		border-radius: var(--so-radius-sm);
		background: var(--scope-key);
		color: var(--scope-on-key);
	}
	:where(.scope__mark) :global(.so-icon) { width: 1rem; height: 1rem; stroke-width: 2.5; }
	:where(.scope__group--out) .scope__mark { background: transparent; color: var(--scope-quiet); box-shadow: inset 0 0 0 1px var(--scope-rule); }
	.scope__text { min-width: 0; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); overflow-wrap: anywhere; }
	:where(.scope__group--out) .scope__text { color: var(--scope-quiet); }

	/* The note: a dashed row under the lists, the edge of the job in words. */
	.scope__note {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px dashed color-mix(in srgb, currentColor 45%, transparent);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--scope-quiet);
		text-wrap: pretty;
	}

	.scope__picture { min-width: 0; }
	.scope__figure { margin: 0; min-width: 0; }
	:where(.scope__figure) :global(.scope__media) { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: var(--so-radius-sm); }

	@container scope (min-width: 40rem) {
		.scope__lists { grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--scope-included-split) / 12) minmax(0, 1fr); column-gap: var(--so-grid-gutter); }
		/* A list on its own keeps to the start half, so its rows stay a readable length. */
		.scope__group:where(:only-child) { grid-column: 1 / span 2; max-width: 40rem; }
	}
	/* On a phone the picture comes first, so a visitor sees the thing before its lists. */
	@media (max-width: 599.98px) { .scope__picture { order: -1; } }
	/* From a desktop's width, with a picture: the heading, lists and note beside it, eight columns to the picture's four. */
	@container scope (min-width: 60rem) {
		:where(.scope--pictured) .scope__inner { grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); align-items: start; }
		:where(.scope--pictured) .scope__column { grid-column: 1 / calc(var(--scope-split) + 1); align-self: stretch; }
		:where(.scope--pictured) .scope__picture { grid-column: calc(var(--scope-split) + 1) / -1; }
	}

	@media (forced-colors: active) {
		.scope__eyebrow::before { background: Highlight; }
		.scope__mark { border: 1px solid CanvasText; }
	}
</style>
