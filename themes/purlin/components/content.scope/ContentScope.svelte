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
	import SoLink from '../runtime/Link.svelte';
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
		actionLabel = '',
		actionLink,
		image = { src: null, alt: '' },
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

	/** Each list's heading sits one level under the section's heading. */
	const listLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	// Test for a real line, then render the original list so the editor keeps each row’s controls.
	const ins = $derived(included?.some((row) => has(row.text)));
	const outs = $derived(excluded?.some((row) => has(row.text)));
	const pictured = $derived(!!image?.src || so_editing);
	const action = $derived(has(actionLabel) && (has(actionLink?.href) || so_editing));
	const shutter = $derived(variant_layout === 'shutter');
	const details = $derived(ins || outs || has(lead) || has(note) || action);
	const uid = $props.id();
</script>

{#snippet leadLine()}{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['scope__lead', so_o?.lead]}>{lead}</p>{/if}{/snippet}

{#snippet introduction()}
	{#if has(eyebrow) || has(heading) || (has(lead) && !shutter)}
		<div class={['scope__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['scope__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['scope__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if !shutter}{@render leadLine()}{/if}
		</div>
	{/if}
{/snippet}

<section
	class={['scope', 'so-section', !pictured && !details && !has(heading) && !has(eyebrow) && 'scope--empty', `scope--tone-${variant_tone}`, `scope--layout-${variant_layout}`, pictured && 'scope--pictured', has(note) && 'scope--noted', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['scope__inner', so_o?.container]}>
		<!-- The door hangs over the whole bay: the lists and the picture are what is seen under it. -->
		{#if shutter}{@render introduction()}{/if}
		<div class={['scope__column', so_o?.scopeColumn]}>
			{#if shutter}{@render leadLine()}{:else}{@render introduction()}{/if}
			{#if ins || outs}
				<div class={['scope__lists', so_o?.lists]}>
					{#if variant_layout === 'union'}
						<!-- A pipe joint taken apart: our pipe and its fitting, the ring, the nut, and the pipe that is not ours. -->
						<div class="scope__joint" aria-hidden="true">
							<svg class="scope__fittings" viewBox="0 0 420 140">
								<path class="scope__run" d="M0 34H44V14H98V34H150V106H98V126H44V106H0Z" />
								<path class="scope__brass-light" d="M0 42H44V50H0ZM44 38H98V50H44ZM98 42H150V50H98Z" />
								<path class="scope__line" d="M44 14V126M98 14V126M44 50H98M44 90H98M110 34V106M120 34V106M130 34V106M140 34V106" />
								{#if ins && outs}
									<path class="scope__ring" d="M186 36Q186 30 192 30H202Q208 30 208 36V104Q208 110 202 110H192Q186 110 186 104Z" />
									<path class="scope__brass-light" d="M186 42H208V50H186Z" />
									<path class="scope__brass" d="M246 14H314L322 24V116L314 126H246L238 116V24Z" />
									<path class="scope__brass-light" d="M238 40H322V50H238Z" />
									<path class="scope__line" d="M238 50H322M238 90H322" />
									<path class="scope__other" d="M420 34H366Q358 70 366 106H420" />
								{:else}
									<path class="scope__brass" d="M176 14H206Q222 14 222 30V110Q222 126 206 126H176Z" />
									<path class="scope__brass-light" d="M176 40H222V50H176Z" />
								{/if}
							</svg>
						</div>
					{/if}
					{#if ins}
						<div class={['scope__group', 'scope__group--in', so_o?.includedGroup]}>
							{#if has(includedHeading)}
								<svelte:element this={listLevel} id={uid + '-included'} data-so-text={so_text?.('includedHeading')} class={['scope__group-heading', so_o?.groupHeading]}>{includedHeading}</svelte:element>
							{/if}
							<ul role="list" aria-labelledby={has(includedHeading) ? uid + '-included' : undefined} class="scope__list">
								{#each included as item (item.id)}
									{#if has(item.text)}
										<li class={['scope__row', so_o?.row, so_oi?.[item.id]?.row]}>
											<span class="scope__mark" aria-hidden="true"><SoIcon name="check" /></span>
											<span data-so-text={so_text?.('included.text', item.id)} class="scope__text">{item.text}</span>
										</li>
									{/if}
								{/each}
							</ul>
						</div>
					{/if}
					{#if outs}
						<div class={['scope__group', 'scope__group--out', so_o?.excludedGroup]}>
							{#if has(excludedHeading)}
								<svelte:element this={listLevel} id={uid + '-excluded'} data-so-text={so_text?.('excludedHeading')} class={['scope__group-heading', so_o?.groupHeading]}>{excludedHeading}</svelte:element>
							{/if}
							<ul role="list" aria-labelledby={has(excludedHeading) ? uid + '-excluded' : undefined} class="scope__list">
								{#each excluded as item (item.id)}
									{#if has(item.text)}
										<li class={['scope__row', so_o?.outRow, so_oi?.[item.id]?.outRow]}>
											<span class="scope__mark" aria-hidden="true"><SoIcon name="minus" /></span>
											<span data-so-text={so_text?.('excluded.text', item.id)} class="scope__text">{item.text}</span>
										</li>
									{/if}
								{/each}
							</ul>
						</div>
					{/if}
				</div>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['scope__note', so_o?.note]}>{note}</p>{/if}
			{#if action}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['scope__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
		{#if pictured}
			<div class={['scope__picture', so_o?.pictureColumn]}>
				<figure class={['scope__figure', so_o?.figure]}>
					<SoImage {image} sizes={details ? '(min-width: 1024px) 40vw, 100vw' : '100vw'} class={['scope__media', so_o?.media]} />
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
	:where(.scope--tone-default) { --scope-cool: var(--so-color-background); background-color: var(--scope-cool); color: var(--so-color-text); }
	:where(.scope--tone-muted) { --scope-cool: var(--so-color-surface-alt); background-color: var(--scope-cool); color: var(--so-color-text); }
	:where(.scope--tone-inverse) { --scope-cool: var(--so-color-inverse); background-color: var(--scope-cool); color: var(--so-color-on-inverse); }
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
	:where(.scope--tone-sign) {
		--scope-cool: var(--so-color-sign, var(--so-color-brand));
		background-color: var(--scope-cool);
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--scope-ink: currentColor;
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
		--scope-rule: color-mix(in srgb, currentColor 34%, transparent);
		--scope-quiet: color-mix(in srgb, currentColor 96%, transparent);
		--scope-key: currentColor;
		--scope-on-key: var(--scope-cool);
	}
	.scope:where(.scope--empty) { display: none; }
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
	.scope__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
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
	:where(.scope__group--out) .scope__mark { background: transparent; color: var(--scope-quiet); border: 1px solid var(--scope-rule); }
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

	:where(.scope__column) :global(.scope__action) { place-self: start; max-width: 100%; }
	.scope__picture { --scope-spread: 100; min-width: 0; }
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

	/*
	 * The roller door: the heading is lettered across a door pulled half up, its slats running through the paint, with a
	 * rubber rail and a handle along its foot. Under it is the bay: what the work includes, what it does not, and the
	 * picture at the back. The door takes the sign's colours and the bay the dark sections'; the tone paints the wall.
	 */
	.scope:where(.scope--layout-shutter) { padding-block-start: 0; }
	:where(.scope--layout-shutter) .scope__inner {
		--scope-rule: color-mix(in srgb, currentColor 26%, transparent);
		--scope-quiet: color-mix(in srgb, currentColor 82%, transparent);
		--scope-key: var(--so-color-accent);
		--scope-on-key: var(--so-color-inverse);
		--scope-channel: clamp(0.5rem, 1.1cqi, 0.875rem);
		--scope-pad: clamp(1rem, 3cqi, 2.5rem);
		--scope-door: var(--so-color-sign, var(--so-color-brand));
		--scope-slat: clamp(2rem, 4cqi, 3rem);
		box-sizing: border-box;
		align-items: stretch;
		row-gap: 0;
		max-width: none;
		padding-inline: 0;
		border: solid color-mix(in srgb, var(--so-color-inverse) 62%, var(--so-color-on-inverse));
		border-width: 0 var(--scope-channel);
		overflow: clip;
		background: linear-gradient(color-mix(in srgb, var(--so-color-inverse) 55%, black), var(--so-color-inverse) 14rem);
		color: var(--so-color-on-inverse);
	}
	:where(.scope--layout-shutter) .scope__intro {
		position: relative;
		grid-column: 1 / -1;
		align-content: end;
		max-width: none;
		padding: calc(1.4 * var(--scope-slat)) var(--scope-pad) calc(1.25rem + 1.6 * var(--scope-slat));
		/* Slats from the foot up, so the last one always meets the rail whole. */
		background: repeating-linear-gradient(to top, color-mix(in srgb, var(--scope-door) 72%, black) 0 2px, color-mix(in srgb, var(--scope-door) 90%, black) 2px 25%, var(--scope-door) 60%, color-mix(in srgb, var(--scope-door) 88%, white) calc(100% - 2px) 100%) 0 100% / 100% var(--scope-slat);
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--scope-ink: currentColor;
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}
	/* The rail, and the handle on the last slat. */
	:where(.scope--layout-shutter) .scope__intro::before { content: ''; position: absolute; inset-block-end: 0; inset-inline: 0; height: 1.25rem; background: linear-gradient(color-mix(in srgb, var(--so-color-inverse) 45%, var(--so-color-on-inverse)) 0 0.4rem, var(--so-color-inverse) 0.4rem); box-shadow: var(--so-shadow-lg); }
	:where(.scope--layout-shutter) .scope__intro::after { content: ''; position: absolute; inset-block-end: calc(1.25rem + 0.28 * var(--scope-slat)); inset-inline: 0; width: clamp(5rem, 12cqi, 8rem); height: calc(0.5 * var(--scope-slat)); margin-inline: auto; border: solid color-mix(in srgb, var(--scope-door) 45%, black); border-width: 0.3rem 0.3rem 0; border-radius: var(--so-radius-sm); background: linear-gradient(color-mix(in srgb, var(--scope-door) 35%, black) 55%, color-mix(in srgb, var(--so-color-inverse) 35%, var(--so-color-on-inverse)) 55%); }
	:where(.scope--layout-shutter) .scope__heading { font-size: min(calc(1.35 * var(--so-text-display-size)), 10.5cqi); line-height: 0.96; }
	:where(.scope--layout-shutter) .scope__column {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		align-content: start; row-gap: var(--so-space-lg);
		padding: var(--so-space-xl) var(--scope-pad);
	}
	:where(.scope--layout-shutter) .scope__lead { color: inherit; }
	:where(.scope--layout-shutter .scope__group--in) .scope__text { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); }
	:where(.scope--layout-shutter .scope__group--in) .scope__mark { margin-block-start: calc((var(--so-text-lead-line-height) * var(--so-text-lead-size) - 1.5rem) / 2); }
	:where(.scope--layout-shutter .scope__figure) { height: 100%; }
	:where(.scope--layout-shutter .scope__figure) :global(:is(picture, .scope__media)) { height: 100%; border-radius: 0; }
	@container scope (max-width: 59.99rem) {
		:where(.scope--layout-shutter) .scope__picture { order: 1; }
		:where(.scope--layout-shutter .scope__figure) :global(.scope__media) { aspect-ratio: 3 / 2; }
	}
	@container scope (min-width: 60rem) {
		:where(.scope--layout-shutter) .scope__inner { width: calc(100% - 2 * var(--so-container-gutter)); max-width: var(--so-container-content); grid-template-rows: auto 1fr; column-gap: 0; }
		:where(.scope--layout-shutter.scope--pictured) .scope__inner:where(:has(> .scope__intro)) { min-height: var(--so-opening-height, 42.4375rem); }
		:where(.scope--layout-shutter .scope__figure) { position: relative; min-height: 20rem; }
		:where(.scope--layout-shutter .scope__figure) :global(:is(picture, .scope__media)) { position: absolute; inset: 0; aspect-ratio: auto; }
	}

	/*
	 * The joint: a pipe union taken apart across the page, where our work stops. Our pipe, with its fitting, the ring and
	 * the nut, runs in from the start edge over what is included; the pipe that is somebody else's runs out at the end
	 * edge, in outline, over what is not. Narrow, it stands upright down the start edge with the gap between the lists.
	 */
	:where(.scope--layout-union) { --scope-pipe: var(--so-color-accent); --scope-fitting: color-mix(in srgb, var(--so-color-accent) 78%, var(--so-color-inverse)); --scope-cut: currentColor; }
	.scope:where(.scope--layout-union) { overflow: clip; }
	.scope__brass { fill: var(--scope-fitting); }
	.scope__run { fill: var(--scope-pipe); }
	.scope__ring { fill: var(--scope-pipe); }
	.scope__brass-light { fill: color-mix(in srgb, var(--scope-pipe) 55%, white); }
	.scope__line { fill: none; stroke: color-mix(in srgb, var(--scope-fitting) 62%, var(--so-color-inverse)); stroke-width: 2; }
	.scope__other { fill: none; stroke: var(--scope-cut); stroke-width: 3; }
	.scope__fittings { display: block; overflow: visible; }
	:where(.scope--layout-union) .scope__intro { max-width: none; }
	:where(.scope--layout-union) .scope__row { grid-template-columns: minmax(0, 1fr); }
	:where(.scope--layout-union) .scope__mark { display: none; }
	:where(.scope--layout-union .scope__group--in) .scope__text { font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); }
	@container scope (max-width: 39.99rem) {
		:where(.scope--layout-union) .scope__lists { --joint: 0.4px; position: relative; gap: 0; padding-inline-start: 4.75rem; }
		:where(.scope--layout-union) .scope__joint { order: 1; position: relative; height: calc(420 * var(--joint)); margin-inline-start: -4.75rem; }
		:where(.scope--layout-union) .scope__fittings { position: absolute; inset-block-start: 0; inset-inline-start: calc(140 * var(--joint)); width: calc(420 * var(--joint)); height: calc(140 * var(--joint)); transform: rotate(90deg); transform-origin: 0 0; }
		:where(.scope--layout-union) .scope__group--out { order: 2; }
		:where(.scope--layout-union) .scope__group { position: relative; }
		:where(.scope--layout-union) .scope__group::before { content: ''; position: absolute; inset-block: 0; inset-inline-start: calc(-4.75rem + 34 * var(--joint)); width: calc(72 * var(--joint)); background: linear-gradient(to left, var(--scope-pipe) calc(8 * var(--joint)), color-mix(in srgb, var(--scope-pipe) 55%, white) 0 calc(16 * var(--joint)), var(--scope-pipe) 0); }
		:where(.scope--layout-union) .scope__joint:where(:dir(rtl)) { direction: ltr; margin-inline: 0 -4.75rem; scale: -1 1; }
		/* A plate where the pipe leaves the wall. */
		:where(.scope--layout-union) .scope__group--in::after { content: ''; position: absolute; inset-block-start: 0; inset-inline-start: calc(-4.75rem + 14 * var(--joint)); width: calc(112 * var(--joint)); height: 0.5rem; background: var(--scope-fitting); }
		/* With one list the pipe ends in its cap. */
		:where(.scope--layout-union .scope__lists:not(:has(.scope__group--in))) .scope__group--out { order: 0; }
		:where(.scope--layout-union .scope__lists:not(:has(.scope__group--in ~ .scope__group--out))) .scope__joint { height: calc(222 * var(--joint)); }
		:where(.scope--layout-union) .scope__group--out::before { box-sizing: border-box; inset-inline-start: calc(-4.75rem + 32.5 * var(--joint)); width: calc(75 * var(--joint)); border: solid var(--scope-cut); border-width: 0 calc(3 * var(--joint)); background: none; }
	}
	@container scope (min-width: 40rem) {
		:where(.scope--layout-union) .scope__lists { row-gap: var(--so-space-md); }
		:where(.scope--layout-union) .scope__joint { --joint: clamp(0.62px, 0.085cqi, 1px); grid-column: 1 / -1; position: relative; height: calc(140 * var(--joint)); }
		:where(.scope--layout-union) .scope__fittings { position: absolute; inset-block-start: 0; inset-inline-start: calc((100% - var(--so-grid-gutter)) * var(--scope-included-split) / 12 + var(--so-grid-gutter) - 366 * var(--joint)); width: calc(420 * var(--joint)); height: 100%; }
		:where(.scope--layout-union) .scope__fittings:where(:dir(rtl)) { scale: -1 1; }
		/* The two pipes run on to the edges of the screen. */
		:where(.scope--layout-union) .scope__joint::before, :where(.scope--layout-union) .scope__joint::after { content: ''; position: absolute; inset-block: calc(34 * var(--joint)); }
		:where(.scope--layout-union) .scope__joint::before { inset-inline: -50vw calc(100% - ((100% - var(--so-grid-gutter)) * var(--scope-included-split) / 12 + var(--so-grid-gutter) - 365 * var(--joint))); background: linear-gradient(var(--scope-pipe) calc(8 * var(--joint)), color-mix(in srgb, var(--scope-pipe) 55%, white) 0 calc(16 * var(--joint)), var(--scope-pipe) 0); }
		:where(.scope--layout-union) .scope__joint::after { box-sizing: border-box; inset-inline: calc((100% - var(--so-grid-gutter)) * var(--scope-included-split) / 12 + var(--so-grid-gutter) + 53 * var(--joint)) -50vw; margin-block: calc(-1.5 * var(--joint)); border: solid var(--scope-cut); border-width: calc(3 * var(--joint)) 0; }
		:where(.scope--layout-union .scope__lists:not(:has(.scope__group--in ~ .scope__group--out))) .scope__joint::after { display: none; }
	}
	@container scope (min-width: 60rem) {
		:where(.scope--layout-union) .scope__intro:where(:has(> .scope__lead)) { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); align-items: end; column-gap: var(--so-space-lg); }
		:where(.scope--layout-union .scope__intro:has(> .scope__lead)) > .scope__eyebrow { grid-column: 1 / -1; }
	}
	:where(.scope--layout-union) .scope__heading:where(h1) { font-size: min(var(--so-text-display-size), 11cqi); line-height: var(--so-text-display-line-height); }

	/*
	 * Warmth: the picture is the warm thing on the page, and bands of heat spread from it into the ground, as in a
	 * thermal picture. The words and the lists stand on the cool side. On a phone the picture comes first and glows at the
	 * top of the page.
	 */
	:where(.scope--layout-warmth) {
		--scope-warm: var(--so-color-accent);
		--scope-rule: color-mix(in srgb, currentColor 34%, transparent);
		--scope-quiet: color-mix(in srgb, currentColor 96%, transparent);
	}
	.scope:where(.scope--layout-warmth) { overflow: clip; padding-block: var(--so-space-2xl); }
	:where(.scope--layout-warmth) .scope__mark { background: none; color: inherit; border: 1px solid var(--scope-rule); }
	:where(.scope--layout-warmth) .scope__heading:where(h1) { font-size: min(var(--so-text-display-size), 11cqi); line-height: var(--so-text-display-line-height); }
	:where(.scope--layout-warmth) .scope__column { position: relative; z-index: 1; }
	:where(.scope--layout-warmth) .scope__picture {
		--scope-band: calc(clamp(0.75rem, 1.7cqi, 1.5rem) * var(--scope-spread) / 100);
		padding: min(4 * var(--scope-band), 18%);
	}
	:where(.scope--layout-warmth.scope--pictured) .scope__figure {
		position: relative;
		isolation: isolate;
	}
	/* The two outer bands fade into the ground before crossing the type. */
	:where(.scope--layout-warmth) .scope__figure::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		background: var(--scope-warm);
		border-radius: calc(var(--so-radius-lg) + var(--scope-band)) calc(var(--so-radius-lg) + 2 * var(--scope-band))
			calc(var(--so-radius-lg) + 1.5 * var(--scope-band)) calc(var(--so-radius-lg) + 2.5 * var(--scope-band));
		box-shadow:
			0 0 0 var(--scope-band) var(--scope-warm),
			0 0 0 calc(2.2 * var(--scope-band)) color-mix(in oklch, var(--scope-warm) 72%, var(--scope-cool)),
			0 0 0 calc(3.7 * var(--scope-band)) color-mix(in oklch, var(--scope-warm) 46%, var(--scope-cool)),
			0 0 0 calc(6 * var(--scope-band)) color-mix(in oklch, var(--scope-warm) 15%, var(--scope-cool)),
			0 0 calc(2 * var(--scope-band)) calc(10 * var(--scope-band)) color-mix(in oklch, var(--scope-warm) 10%, var(--scope-cool)),
			0 0 calc(6 * var(--scope-band)) calc(14 * var(--scope-band)) color-mix(in oklch, var(--scope-warm) 6%, var(--scope-cool));
	}
	@container scope (max-width: 59.99rem) {
		:where(.scope--layout-warmth) .scope__picture { order: -1; max-width: 34rem; padding: calc(2.5 * var(--scope-band)) calc(3.5 * var(--scope-band)) calc(4 * var(--scope-band)); }
		.scope:where(.scope--layout-warmth.scope--pictured) { padding-block-start: var(--so-space-md); }
	}
	@container scope (min-width: 60rem) {
		:where(.scope--layout-warmth.scope--pictured) .scope__inner { align-items: center; }
		/* Ease the brightest bands back to the ground at the very edge of the text column. */
		:where(.scope--layout-warmth.scope--pictured) .scope__column::before {
			content: '';
			position: absolute;
			z-index: -1;
			pointer-events: none;
			inset-block: -3rem;
			inset-inline-end: calc(-1 * var(--so-grid-gutter));
			width: calc(8rem + var(--so-grid-gutter));
			mask-image: linear-gradient(transparent, black 3rem, black calc(100% - 3rem), transparent);
			background: linear-gradient(to right, transparent, color-mix(in srgb, var(--scope-cool) 70%, transparent) 8rem, transparent);
		}
		:where(.scope--layout-warmth.scope--pictured) .scope__column:where(:dir(rtl))::before { scale: -1 1; }
		:where(.scope--layout-warmth .scope__figure) :global(.scope__media) { aspect-ratio: 1; }
	}

	/*
	 * The cupboard: two fitted units under one worktop. What is included is written on the door that is shut; what the
	 * second list adds is on the shelves of the one that stands open, its door swung back beside it. The units share a
	 * plinth and grow with their lists. Narrow, the open one stands under the shut one.
	 */
	:where(.scope--layout-cupboard) {
		--cupboard-door: var(--so-color-accent);
		--cupboard-ink: var(--so-color-on-accent, var(--so-color-inverse));
		--cupboard-shade: color-mix(in srgb, var(--cupboard-door) 78%, black);
		--cupboard-inside: color-mix(in srgb, var(--so-color-on-inverse) 94%, var(--so-color-inverse));
		--cupboard-metal: var(--so-color-inverse);
	}
	.scope:where(.scope--layout-cupboard) { padding-block-start: var(--so-space-xl); }
	:where(.scope--layout-cupboard) .scope__intro { max-width: none; }
	:where(.scope--layout-cupboard) .scope__heading:where(h1) { font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); }
	:where(.scope--layout-cupboard) .scope__lists {
		position: relative;
		gap: 0;
		padding-block: 1.25rem 1.5rem;
		isolation: isolate;
	}
	/* The worktop over the units, and the plinth they stand on. */
	:where(.scope--layout-cupboard) .scope__lists::before { content: ''; position: absolute; z-index: 1; inset-block: 0 auto; inset-inline: -0.75rem; height: 1.25rem; border-radius: var(--so-radius-sm); background: linear-gradient(color-mix(in srgb, var(--cupboard-metal) 62%, white) 2px, var(--cupboard-metal) 0); box-shadow: var(--so-shadow-md); }
	:where(.scope--layout-cupboard) .scope__lists::after { content: ''; position: absolute; inset-block: auto 0; inset-inline: 1rem; height: 1.5rem; background: linear-gradient(color-mix(in srgb, var(--cupboard-metal) 70%, black), var(--cupboard-metal)); }
	:where(.scope--layout-cupboard) .scope__group { position: relative; z-index: 0; align-content: start; max-width: none; padding: var(--so-space-xl) calc(var(--so-space-lg) + 0.75rem); }
	:where(.scope--layout-cupboard) .scope__row { grid-template-columns: minmax(0, 1fr); border: 0; }
	:where(.scope--layout-cupboard) .scope__list { border: 0; }
	:where(.scope--layout-cupboard) .scope__mark { display: none; }
	:where(.scope--layout-cupboard) .scope__text { font-size: var(--so-text-lead-size); line-height: 1.35; overflow-wrap: break-word; }
	/* Shut: a framed door with its long handle down the side that opens. */
	:where(.scope--layout-cupboard) .scope__group--in {
		padding-inline-end: calc(var(--so-space-lg) + 2.25rem);
		background: var(--cupboard-door);
		color: var(--cupboard-ink);
		box-shadow: inset 0 0 0 1px var(--cupboard-shade), inset 0 0 0 0.85rem var(--cupboard-door), inset 0 0 0 calc(0.85rem + 2px) var(--cupboard-shade);
	}
	:where(.scope--layout-cupboard .scope__group--in) .scope__text { font-weight: var(--so-text-h3-weight); }
	:where(.scope--layout-cupboard) .scope__group--in::after { content: ''; position: absolute; inset-inline-end: 1.5rem; inset-block: 50% auto; translate: 0 -50%; width: 0.75rem; height: min(12rem, 45%); border-radius: var(--so-radius-pill); background: linear-gradient(90deg, color-mix(in srgb, var(--cupboard-metal) 62%, white), var(--cupboard-metal) 45%); box-shadow: var(--so-shadow-sm); }
	/* Open: the box's sides, its back wall and a shelf under every line; the door stands back at its far edge. */
	:where(.scope--layout-cupboard) .scope__group--out {
		padding-inline: calc(var(--so-space-lg) + 0.5rem) calc(var(--so-space-lg) + 3.25rem);
		background: linear-gradient(color-mix(in srgb, var(--cupboard-inside) 74%, black), var(--cupboard-inside) 2.5rem);
		color: var(--so-color-inverse);
		box-shadow: inset 0 0 0 0.6rem color-mix(in srgb, var(--cupboard-inside) 82%, black);
	}
	:where(.scope--layout-cupboard .scope__group--out) .scope__text { color: inherit; }
	:where(.scope--layout-cupboard .scope__group--out) .scope__list { gap: var(--so-space-xs); }
	:where(.scope--layout-cupboard .scope__group--out) .scope__row { position: relative; padding-block: var(--so-space-sm) var(--so-space-md); }
	:where(.scope--layout-cupboard .scope__group--out) .scope__row::after { content: ''; position: absolute; inset-block-end: 0; inset-inline: calc(-1 * (var(--so-space-lg) - 0.1rem)) -1rem; height: 0.6rem; background: linear-gradient(color-mix(in srgb, var(--cupboard-inside) 40%, white) 0.2rem, color-mix(in srgb, var(--cupboard-inside) 76%, black) 0); box-shadow: var(--so-shadow-sm); }
	:where(.scope--layout-cupboard) .scope__group--out::before { content: ''; position: absolute; z-index: 1; inset-block: -0.1rem -1rem; inset-inline-end: 0; width: 3rem; background: linear-gradient(90deg, color-mix(in srgb, var(--cupboard-door) 62%, black) 0.3rem, var(--cupboard-shade) 0.3rem, var(--cupboard-door)); clip-path: polygon(0 1.1rem, 100% 0, 100% 100%, 0 calc(100% - 1.1rem)); }
	:where(.scope--layout-cupboard) .scope__group--out:where(:dir(rtl))::before { scale: -1 1; }
	/* Its hinges. */
	:where(.scope--layout-cupboard) .scope__group--out::after { content: ''; position: absolute; z-index: 2; inset-inline-end: 2.4rem; inset-block: 12%; width: 1.1rem; background: linear-gradient(var(--cupboard-metal), var(--cupboard-metal)) 0 0 / 100% 1.4rem no-repeat, linear-gradient(var(--cupboard-metal), var(--cupboard-metal)) 0 100% / 100% 1.4rem no-repeat; }
	:where(.scope--layout-cupboard) .scope__note { border: 0; padding: 0; }
	@container scope (min-width: 40rem) {
		:where(.scope--layout-cupboard) .scope__lists { grid-template-columns: calc(100% * var(--scope-included-split) / 12) minmax(0, 1fr); column-gap: 0; padding-block-end: 2.25rem; }
		:where(.scope--layout-cupboard) .scope__lists::after { height: 2.25rem; }
	}

	/* A photograph on its own can use the whole row. */
	.scope__column:where(:not(:has(> *))) { display: none; }
	.scope__picture:where(.scope__column:not(:has(> *)) + *) { grid-column: 1 / -1; width: min(100%, 44rem); justify-self: center; }
	@media (forced-colors: active) {
		.scope__eyebrow::before { background: Highlight; }
		.scope__mark { border: 1px solid CanvasText; }
	}
</style>
