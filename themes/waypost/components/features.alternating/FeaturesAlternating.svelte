<script>
	/**
	 * Alternating rows, composed like a spread: a large picture and, anchored to its lower edge, a ruled block of copy
	 * (a numeral, an eyebrow, the title, the text and an optional link). Each row says which side its picture takes
	 * from tablet up; on a phone the picture always comes first. A row with no picture is a ruled text row, title at
	 * the start and text at the end, never an empty frame. The picture shape is Landscape (3:2), Square or Wide (2:1).
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Rooms and spaces worth a closer look',
		headingLevel = 'h2',
		lead = 'Look out over the river from the window seat or take the gravel path through the garden.',
		items,
		sequence = 'manual',
		showNumbers = true,
		showWhole = false,
		enlarge = false,
		stackPictures = false,
		variant_tone = 'default',
		variant_shape = 'default',
		variant_layout = 'rows',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const daylight = $derived(variant_layout === 'daylight');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${Math.min(has(heading) ? level + 1 : level, 6)}`);
	const linked = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const copy = (item) => has(item.eyebrow) || has(item.title) || has(item.text) || linked(item);
	const rows = $derived((items ?? []).filter((item) => has(item.image) || copy(item)));
	const pictures = $derived(rows.filter((item) => has(item.image) && copy(item)));
	// Count the illustrated rows only. Removing a picture should leave the next pair on opposite sides.
	function starts(item) {
		if (sequence === 'manual') return item.side === 'start';
		return pictures.indexOf(item) % 2 === (sequence === 'start' ? 0 : 1);
	}
	// Five places share two shelves of three and two, six make two even shelves.
	const columns = $derived(rows.length === 5 ? 6 : rows.length === 6 ? 3 : rows.length);

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;

</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || rows.length || so_editing}
	<section
		class={[
			'alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`,
			`alternating--layout-${variant_layout}`, daylight && stackPictures && 'alternating--stack',
			!daylight && showWhole && 'alternating--whole', !showNumbers && 'alternating--plain', so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['alternating__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['alternating__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['alternating__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if rows.length}
				<ul
					class={[
						'alternating__rows', daylight && rows.length === 5 && 'alternating__rows--five',
						daylight && !rows.some((item) => has(item.image)) && 'alternating__rows--text', so_o?.rows
					]}
					role="list" style:--alt-columns={daylight ? columns : undefined}
				>
					{#each items as item (item.id)}
						{@const words = copy(item)}
						{@const picture = has(item.image)}
						{#if words || picture}
							<li class={[
								'alternating__row', starts(item) && 'alternating__row--start',
								!picture && 'alternating__row--bare', !words && 'alternating__row--picture',
								!picture && has(item.title) && has(item.text) && 'alternating__row--spread',
								so_o?.row, so_oi?.[item.id]?.row
							]}>
								{#if picture}
									{#if daylight}
										<div class={['alternating__crop', so_o?.daylightImage, so_oi?.[item.id]?.daylightImage]}>
											<SoAction mode={enlarge ? 'image' : 'none'} image={item.image} group={[uid, 'places']}>
												<SoImage image={item.image} sizes="auto, 100vw" class="alternating__crop-image" />
											</SoAction>
										</div>
									{:else}
										<div class="alternating__photo">
											<SoAction mode={enlarge ? 'image' : 'none'} image={item.image} group={[uid, 'places']}>
												<div class="alternating__frame">
													<SoImage image={item.image} sizes="auto, 100vw" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
												</div>
											</SoAction>
										</div>
									{/if}
								{/if}
								{#if words}
									<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
										{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowEyebrow, so_oi?.[item.id]?.rowEyebrow]}>{item.eyebrow}</p>{/if}
										{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
										{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
										{#if linked(item)}
											<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.alternating {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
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
		container: waypost-alternating / inline-size;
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
		--alternating-daylight-width: 34;
		--alternating-daylight-height: 100;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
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
	.alternating__row--picture {
		counter-increment: none;
	}
	.alternating__photo {
		min-inline-size: 0;
	}
	.alternating__frame {
		overflow: clip;
	}
	:where(.alternating__frame) :global(.alternating__picture) {
		display: block;
		width: 100%;
		min-width: 0;
		height: auto;
		aspect-ratio: var(--alt-ratio);
		object-fit: cover;
	}
	:where(.alternating--whole) :global(.alternating__picture) {
		object-fit: contain;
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
	:where(.alternating--plain) .alternating__copy::before {
		content: none;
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
		max-inline-size: 100%;
	}

	/* Daylight: the parts of a day. The rows stand side by side, edge to edge, a tall picture over its words, and each
	   ground is a little deeper than the one before, the last the dark of the theme. On a phone the pictures are one
	   ribbon down the start of the window and the light falls down the page. */
	.alternating:where(.alternating--layout-daylight) {
		--day-1: var(--so-color-background);
		--day-2: var(--so-color-surface-alt);
		--day-3: var(--so-color-sand, var(--so-color-surface-alt));
		padding: 0;
	}
	.alternating:where(.alternating--layout-daylight.alternating--tone-muted) {
		--day-1: var(--so-color-surface-alt);
		--day-2: color-mix(in srgb, var(--so-color-surface-alt), var(--so-color-sand, var(--so-color-surface-alt)));
	}
	.alternating:where(.alternating--layout-daylight.alternating--tone-inverse) {
		--day-1: color-mix(in srgb, var(--so-color-on-inverse) 14%, var(--so-color-inverse));
		--day-2: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
		--day-3: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
	}
	/* The ink must hold up on the first dark panel and the last panel of sand. */
	:where(.alternating--layout-daylight) .alternating__row {
		--alt-muted: color-mix(in srgb, var(--so-color-text) 84%, transparent);
	}
	:where(.alternating--layout-daylight.alternating--tone-inverse) .alternating__row {
		--alt-muted: color-mix(in srgb, var(--so-color-on-inverse) 84%, transparent);
		--alt-accent: var(--so-color-on-inverse);
	}
	.alternating__inner:where(.alternating--layout-daylight *) {
		max-width: none;
		gap: 0;
	}
	.alternating__intro:where(.alternating--layout-daylight *) {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding: var(--so-space-xl) var(--so-container-gutter) var(--so-space-lg);
	}
	.alternating__heading:where(.alternating--layout-daylight *) {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.alternating__lead:where(.alternating--layout-daylight *) {
		margin-block-start: var(--so-space-xs);
	}
	.alternating__rows:where(.alternating--layout-daylight *) {
		gap: 0;
	}
	.alternating__row:where(.alternating--layout-daylight *) {
		display: grid;
		grid-template-columns: calc(var(--alternating-daylight-width) * 1%) minmax(0, 1fr);
		gap: 0;
		min-block-size: 15rem;
		background: var(--day-1);
	}
	.alternating__row:where(.alternating--layout-daylight *):where(:nth-child(2)) {
		background: var(--day-2);
	}
	.alternating__row:where(.alternating--layout-daylight *):where(:nth-child(n + 3)) {
		background: var(--day-3);
	}
	.alternating__row:where(.alternating--layout-daylight *):where(:last-child:not(:first-child)) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--alt-muted: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--alt-accent: var(--so-color-accent);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}
	.alternating__crop {
		position: relative;
		grid-column: 1;
		grid-row: 1;
		/* The ribbon fills the copy's row until a picture has a crop of its own. */
		align-self: normal;
		inline-size: 100%;
		min-block-size: 0;
		min-inline-size: 0;
	}
	:where(.alternating__crop) :global(.so-action--image) {
		position: absolute;
		inset: 0;
		object-position: inherit;
	}
	:where(.alternating__crop) :global(.alternating__crop-image) {
		position: absolute;
		inset: 0;
		display: block;
		inline-size: 100%;
		block-size: 100%;
		min-block-size: 0;
		object-fit: cover;
		object-position: inherit;
	}
	.alternating__copy:where(.alternating--layout-daylight *) {
		grid-column: 2;
		grid-row: 1;
		padding-block: var(--so-space-lg) var(--so-space-xl);
		padding-inline: var(--so-space-md) var(--so-container-gutter);
		border-block-start: 0;
	}
	.alternating__copy:where(.alternating--layout-daylight .alternating__row--bare *) {
		grid-column: 1 / -1;
		padding-inline-start: var(--so-container-gutter);
	}
	.alternating__copy:where(.alternating--layout-daylight *)::before {
		content: none;
	}
	.alternating__row-eyebrow:where(.alternating--layout-daylight *) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: 0;
		text-transform: none;
	}

	:where(.alternating__row--picture) .alternating__crop {
		grid-column: 1 / -1;
	}
	:where(.alternating--stack) .alternating__row {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.alternating--stack) .alternating__crop {
		aspect-ratio: 3 / 2;
	}
	:where(.alternating--stack) .alternating__copy {
		grid-column: 1;
		grid-row: auto;
		padding-inline: var(--so-container-gutter);
	}
	.alternating__row--bare {
		min-block-size: 0;
	}
	/* A short ribbon at large text sizes would leave a few letters per line. */
	@container waypost-alternating (width < 19rem) {
		:where(.alternating--layout-daylight) .alternating__row {
			grid-template-columns: minmax(0, 1fr);
		}
		.alternating__crop {
			aspect-ratio: 3 / 2;
		}
		:where(.alternating--layout-daylight) .alternating__copy {
			grid-column: 1;
			grid-row: auto;
			padding-inline: var(--so-container-gutter);
		}
	}

	@container waypost-alternating (min-width: 38rem) {
		:where(.alternating--layout-rows) .alternating__row {
			flex-direction: row;
			align-items: flex-end;
			gap: var(--so-space-2xl);
		}
		.alternating__copy {
			flex: var(--alternating-split) 1 0;
		}
		.alternating__photo {
			order: 1;
			flex: calc(12 - var(--alternating-split)) 1 0;
		}
		:where(.alternating__row--start) .alternating__photo {
			order: -1;
		}
		:where(.alternating--layout-rows .alternating__row--spread) .alternating__copy {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
			flex: 1 1 100%;
		}
		:where(.alternating__row--spread) .alternating__copy::before,
		:where(.alternating__row--spread) .alternating__row-eyebrow {
			grid-column: 1 / -1;
		}
		:where(.alternating--layout-rows .alternating__row--spread) :global(.alternating__link) {
			grid-column: 2;
			justify-self: start;
		}
	}

	@container waypost-alternating (min-width: 64rem) {
		.alternating__intro:where(.alternating--layout-daylight *) {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		:where(.alternating--layout-daylight .alternating__intro:not(:has(.alternating__lead))) .alternating__heading,
		:where(.alternating--layout-daylight .alternating__intro:not(:has(.alternating__heading))) .alternating__lead,
		.alternating__eyebrow:where(.alternating--layout-daylight *) {
			grid-column: 1 / -1;
		}
		.alternating__rows:where(.alternating--layout-daylight *) {
			display: grid;
			grid-template-columns: repeat(var(--alt-columns, 4), minmax(0, 1fr));
		}
		:where(.alternating__rows--five) .alternating__row {
			grid-column: span 2;
		}
		:where(.alternating__rows--five) .alternating__row:where(:nth-child(n + 4)) {
			grid-column: span 3;
		}
		.alternating__row:where(.alternating--layout-daylight *) {
			grid-template-columns: minmax(0, 1fr);
			--daylight-photo-height: calc(clamp(24rem, 60svh, 38rem) * var(--alternating-daylight-height) / 100);
			container-type: inline-size;
			grid-template-rows: var(--daylight-photo-height) minmax(0, 1fr);
			align-items: stretch;
		}
		:where(.alternating__rows--text) .alternating__row {
			grid-template-rows: auto;
		}
		.alternating__crop {
			aspect-ratio: auto;
		}
		@supports (aspect-ratio: calc(1px / 1px)) {
			.alternating__row:where(.alternating--layout-daylight *):where(:not(.alternating__row--bare)) {
				grid-template-rows: auto minmax(0, 1fr);
			}
			.alternating__crop {
				aspect-ratio: calc(100cqi / var(--daylight-photo-height));
			}
		}
		:where(.alternating__row--picture) .alternating__crop {
			align-self: stretch;
			grid-row: 1 / -1;
		}
		.alternating__copy:where(.alternating--layout-daylight *) {
			display: flex;
			grid-column: 1;
			grid-row: 2;
			padding: var(--so-space-lg) var(--so-space-lg) var(--so-space-2xl);
		}
		.alternating__copy:where(.alternating--layout-daylight .alternating__row:first-child *) {
			padding-inline-start: var(--so-container-gutter);
		}
		/* With no picture the words stand where it would be, at its foot. */
		.alternating__copy:where(.alternating--layout-daylight .alternating__row--bare *) {
			grid-row: 1 / -1;
			justify-content: center;
		}
	}
</style>
