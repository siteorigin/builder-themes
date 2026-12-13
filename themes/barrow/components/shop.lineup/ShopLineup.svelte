<script>
	/** Products at a common scale. Measure the objects in one unit and trim the empty space off each picture. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = '',
		heading = 'Side by side',
		headingLevel = 'h2',
		lead = '',
		items = [],
		unit = 'cm',
		listLabel = 'All measurements',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_key = 'drawer',
		variant_layout = 'floor',
		so_text,
		so_oi,
		so_o,
		so_id,
		so_appear,
		so_stagger,
		so_eager = false,
		class: className = ''
	} = $props();

	const valid = (item) => has(item.name);
	const pictured = (item) => valid(item) && has(item.image);
	const measure = (item) => Math.max(0.01, Number(item.width) || 1);
	const size = (item) => has(item.size) ? item.size : [measure(item), unit.trim()].filter(Boolean).join(' ');
	const pieces = $derived(items.filter(pictured));
	const marked = $derived(pieces.some((piece) => piece.highlight));
	const labelled = $derived(items.some(valid));
	const linked = $derived(has(linkLabel) && has(link));
	const showKey = $derived(labelled && (variant_key !== 'none' || items.some((item) => valid(item) && !has(item.image))));
	const fold = $derived(variant_key === 'drawer' && pieces.length && has(listLabel));
	const total = (row) => row.reduce((sum, item) => sum + measure(item), 0);

	// The two phone rows divide at the closest point to half the display width. A six-piece row
	// needs at least 264px just for its targets. Split by count first if one side would exceed six.
	const split = $derived.by(() => {
		if (pieces.length < 4) return pieces.length;
		const half = total(pieces) / 2;
		let first = Math.max(1, pieces.length - 6);
		for (let n = first + 1; n <= Math.min(6, pieces.length - 1); n++) {
			if (Math.abs(total(pieces.slice(0, n)) - half) < Math.abs(total(pieces.slice(0, first)) - half)) first = n;
		}
		return first;
	});

	// Each piece takes its scaled width or a 44px target, whichever is wider. Reserve the target
	// for the narrowest pieces in turn. The tightest fit gives every item the same pixels per unit.
	// Leave a little room for the space between them. The browser applies the scale before paint.
	function fit(row) {
		const widths = row.map(measure).sort((a, b) => a - b);
		return widths.map((_, count) => {
			const remaining = widths.slice(count).reduce((a, b) => a + b, 0);
			return `(100cqi - ${44 * count}px) / ${remaining}`;
		});
	}
	const small = $derived([pieces.slice(0, split), pieces.slice(split)]);
	const scale = (rows) => `min(${rows.flatMap(fit).join(', ')})`;
	const tallest = $derived(Math.max(1, ...pieces.map((item) => {
		const { width, height } = item.image;
		return measure(item) * (width && height ? height / width : 1);
	})));
</script>

<section
	class={['lineup', 'so-section', `lineup--tone-${variant_tone}`, `lineup--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['lineup__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['lineup__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['lineup__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['lineup__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['lineup__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if pieces.length}
			<div class={['lineup__stage', so_o?.stage]}>
				<div
					class="lineup__floor"
					style:--wide-fit={scale([pieces])}
					style:--narrow-fit={scale(small)}
					style:--tallest={tallest}
					style:--widest={Math.max(...pieces.map(measure))}
				>
					{#each items as item (item.id)}
						{#if pictured(item)}
							{#if item === pieces[split]}<div aria-hidden="true" class="lineup__break"></div>{/if}
							<div
								class={['lineup__place', marked && !item.highlight && 'lineup__place--quiet']}
								style:--piece-width={measure(item)}
							>
								<SoLink card="div" link={item.link} class="lineup__target" title={`${item.name}, ${size(item)}`}>
									<SoImage aria-hidden="true" image={item.image} eager={so_eager} sizes="auto, 30vw" class={['lineup__picture', so_o?.picture, so_oi?.[item.id]?.picture]} />
									<span class="so-visually-hidden">{item.name}, {size(item)}</span>
								</SoLink>
							</div>
						{/if}
					{/each}
				</div>
			</div>
		{/if}
		{#if showKey || linked}
			<div class={['lineup__foot', so_o?.foot]}>
				{#if showKey}
					<svelte:element this={fold ? 'details' : 'div'} class={['lineup__key', so_o?.key]}>
						{#if fold}
							<summary class={['lineup__toggle', so_o?.toggle]}>
								<span class="lineup__toggle-text" data-so-text={so_text?.('listLabel')}>{listLabel}</span>
								<SoIcon name="plus" class="lineup__mark" />
							</summary>
						{/if}
						<dl class="lineup__list">
							{#each items as item (item.id)}
								{#if valid(item)}
									<div class={['lineup__entry', item.highlight && 'lineup__entry--selected']}>
										<dt class={['lineup__name', so_o?.name, so_oi?.[item.id]?.name]}>
											{#if has(item.link)}
												<SoLink link={item.link} appearance="plain" class="lineup__link" data-so-text={so_text?.('items.name', item.id)}>{item.name}</SoLink>
											{:else}
												<span data-so-text={so_text?.('items.name', item.id)}>{item.name}</span>
											{/if}
										</dt>
										<dd class={['lineup__size', so_o?.size, so_oi?.[item.id]?.size]} data-so-text={has(item.size) ? so_text?.('items.size', item.id) : undefined}>{size(item)}</dd>
									</div>
								{/if}
							{/each}
						</dl>
					</svelte:element>
				{/if}
				{#if linked}
					<SoLink link={link} appearance="text" data-so-text={so_text?.('linkLabel')} class={['lineup__next', so_o?.next]}>{linkLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.lineup {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.lineup:where(.lineup--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.lineup:where(.lineup--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .lineup:where(:not(:has(.lineup__inner > *))) {
		display: none;
	}
	.lineup__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.lineup__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.lineup__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.lineup--tone-inverse) .lineup__eyebrow {
		color: var(--so-color-accent);
	}
	.lineup__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.lineup__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.lineup--tone-inverse) .lineup__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.lineup__stage {
		--lineup-height: 30;
		--lineup-fill: 87;
		container: pieces / inline-size;
	}
	.lineup__floor {
		--fit: var(--wide-fit);
		--unit: min(var(--lineup-height) * 1rem / var(--tallest), var(--fit) * var(--lineup-fill) / 100);
		display: flex;
		flex-wrap: wrap;
		align-items: end;
	}
	.lineup__break {
		display: none;
	}
	.lineup__place {
		--across: calc(var(--unit) * var(--piece-width));
		flex: 1 0 max(min(100%, 44px), var(--across));
		max-width: 100%;
		min-width: 0;
	}
	:where(.lineup--layout-floor) .lineup__place {
		border-block-end: 2px solid;
	}
	:where(.lineup__place) :global(.lineup__target) {
		display: grid;
		justify-items: center;
		align-items: end;
		grid-template-columns: minmax(0, 1fr);
		min-height: 44px;
		color: inherit;
		outline-offset: -2px;
	}
	:where(.lineup__place) :global(.lineup__picture) {
		display: block;
		width: var(--across);
		max-width: 100%;
		height: auto;
	}
	:where(.lineup__place--quiet) :global(.lineup__picture) {
		opacity: 0.44;
	}
	:where(.lineup__place:focus-within) :global(.lineup__picture) {
		opacity: 1;
	}
	:where(.lineup__place) :global(.lineup__target:where(:focus-visible)) {
		outline: 2px solid currentColor;
	}
	@media (hover: hover) {
		:where(.lineup__place) :global(a:where(.lineup__target:hover)) {
			background: color-mix(in srgb, currentColor 6%, transparent);
		}
		:where(.lineup__place--quiet:hover) :global(.lineup__picture) {
			opacity: 1;
		}
	}
	@container pieces (width < 52rem) {
		.lineup__floor {
			--fit: var(--narrow-fit);
		}
		.lineup__break {
			display: block;
			width: 100%;
			height: var(--so-space-lg);
		}
	}

	/* In a slot too narrow for six tap targets, let the groups wrap again. */
	@container pieces (width < 17rem) {
		.lineup__floor {
			--fit: calc(64cqi / var(--widest));
			row-gap: var(--so-space-sm);
		}
		.lineup__break {
			display: none;
		}
	}

	.lineup__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	.lineup__key {
		flex: 1 1 24rem;
		min-width: 0;
	}
	.lineup__toggle {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		width: fit-content;
		min-height: 44px;
		min-width: 44px;
		font-weight: var(--so-text-h3-weight);
		list-style: none;
		cursor: pointer;
	}
	.lineup__toggle::-webkit-details-marker {
		display: none;
	}
	:where(.lineup__toggle) :global(.lineup__mark) {
		flex: none;
		width: 1em;
		height: 1em;
	}
	:where(.lineup__key:global([open])) :global(.lineup__mark) {
		transform: rotate(45deg);
	}
	.lineup__list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 21rem), 1fr));
		column-gap: var(--so-space-lg);
	}
	.lineup__entry {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 var(--so-space-sm);
		min-height: 44px;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.lineup__name {
		min-width: 44px;
	}
	.lineup__name, .lineup__size {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		margin: 0;
		padding-block: var(--so-space-sm);
	}
	.lineup__entry--selected {
		border-block-start: 2px solid;
	}
	:where(.lineup__entry--selected) .lineup__name {
		font-weight: var(--so-text-h3-weight);
	}
	.lineup__size {
		font-variant-numeric: tabular-nums;
		unicode-bidi: plaintext;
	}
	:where(.lineup__name) :global(.lineup__link) {
		display: inline-block;
		margin-block: calc(-1 * var(--so-space-sm));
		padding-block: var(--so-space-sm);
		min-height: 44px;
		min-width: min(100%, 44px);
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.lineup__foot) :global(.lineup__next) {
		max-width: 100%;
	}
	:where(.lineup--tone-inverse) :global(.lineup__next) {
		color: inherit;
	}
</style>
