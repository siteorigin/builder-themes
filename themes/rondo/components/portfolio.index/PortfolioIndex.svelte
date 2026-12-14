<script>
	/**
	 * Project index. At reading width each row carries its own print. With room to spare the numbers call up one
	 * large print beside the list. The number chooses the picture, the name opens the project. A row without a
	 * picture leaves the previous print and its caption in place.
	 */
	import { activeItem, has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Selected projects',
		headingLevel = 'h2',
		lead = '',
		items = [],
		initialItem = 1,
		previewLabel = 'Preview',
		variant_layout = 'preview',
		variant_side = 'start',
		variant_shape = 'square',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const pictured = (item) => variant_layout !== 'type' && has(item.image);
	const present = (item) => has(item.title) || has(item.discipline) || has(item.date) || pictured(item) || so_editing === true;
	const rows = $derived(items.filter(present));
	const pictures = $derived(rows.filter(pictured));
	const preview = $derived(variant_layout === 'preview' && so_editing !== true && pictures.length > 0 && rows.some((item) => has(item.title) || has(item.discipline)));
	const number = (item) => String(rows.indexOf(item) + 1).padStart(2, '0');
	const name = (item) => has(item.title) ? item.title : has(item.discipline) ? item.discipline : item.image?.alt;
	let selection = $state(null);
	const current = $derived(activeItem(pictures, selection, Math.max(0, initialItem - 1)));

	function choose(item) {
		if (preview && pictured(item)) selection = item.id;
	}
</script>

<section
	class={[
		'folio', 'so-section', `folio--tone-${variant_tone}`, `folio--shape-${variant_shape}`,
		preview && 'folio--preview', rows.some((item) => item.date?.length > 12) && 'folio--dates', variant_side === 'end' && 'folio--end', so_o?.root, className
	]}
	hidden={!intro && !rows.length && so_editing !== true}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['folio__inner', so_o?.container]}>
		{#if intro}
			<div class={['folio__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['folio__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['folio__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['folio__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<div class={['folio__work', so_o?.work]}>
				<ol class={['folio__index', so_o?.index]} role="list">
					{#each items as item (item.id)}
						{#if present(item)}
							{@const linked = has(item.link) && has(item.title)}
							{@const selected = preview && item.id === current}
							<li class={['folio__row', so_o?.row, so_oi?.[item.id]?.row]}
								onpointerenter={(event) => { if (event.pointerType !== 'touch') choose(item); }}
								onfocusin={() => choose(item)}>
								<div class="folio__number">
									{#if preview && pictured(item) && pictures.length > 1}
										<SoLink so_control appearance="plain" class="folio__choose" aria-pressed={selected} aria-controls={uid}
											aria-label={[previewLabel, number(item), name(item)].filter((value) => has(value)).join(' ')}
											onclick={() => choose(item)}>{number(item)}</SoLink>
									{/if}
									<span class="folio__count" aria-hidden="true">{number(item)}</span>
								</div>
								{#if pictured(item)}
									<div class="folio__thumb">
										<div class="folio__frame">
											<SoImage image={item.image} sizes="auto, (min-width: 540px) 160px, 100vw" class={['folio__image', so_o?.picture, so_oi?.[item.id]?.picture]} />
										</div>
									</div>
								{/if}
								<div class="folio__entry">
									{#if has(item.title)}<p data-so-text={so_text?.('items.title', item.id)} class={['folio__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>{/if}
									{#if has(item.discipline)}<p data-so-text={so_text?.('items.discipline', item.id)} class={['folio__discipline', so_o?.discipline, so_oi?.[item.id]?.discipline]}>{item.discipline}</p>{/if}
								</div>
								{#if has(item.date)}<p data-so-text={so_text?.('items.date', item.id)} class={['folio__date', so_o?.date, so_oi?.[item.id]?.date]}><bdi>{item.date}</bdi></p>{/if}
								{#if linked}
									<SoLink link={item.link} appearance="plain" class="folio__open" aria-label={item.title}>
										<span class="folio__arrow" aria-hidden="true"></span>
									</SoLink>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
				{#if preview}
					<div class="folio__stage" id={uid} aria-live="polite" aria-atomic="true">
						{#each items as item (item.id)}
							{#if current === item.id}
								<figure class={['folio__print', so_o?.print]}>
									<div class="folio__frame">
										<SoImage image={item.image} eager={so_eager} sizes="auto, 50vw" class={['folio__image', so_o?.picture, so_oi?.[item.id]?.picture]} />
									</div>
									<figcaption class={['folio__caption', so_o?.caption]}>
										<span>{number(item)}</span>
										{#if has(item.title)}<span>{item.title}</span>{/if}
									</figcaption>
								</figure>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.folio {
		--folio-ratio: 1;
		align-content: center;
		padding-inline: var(--so-container-gutter);
		padding-block: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.folio:where(.folio--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.folio:where(.folio--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.folio:where(.folio--tone-brand) {
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.folio:where(.folio--shape-portrait) {
		--folio-ratio: 4 / 5;
	}
	.folio:where(.folio--shape-landscape) {
		--folio-ratio: 3 / 2;
	}
	.folio__inner {
		container: folio / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.folio__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.folio__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.folio__eyebrow,
	.folio__number,
	.folio__date,
	.folio__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.folio__lead {
		margin-block-start: var(--so-space-sm);
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.folio__work {
		--folio-share: 5;
		--folio-thumb: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
	}
	.folio__index {
		container: folio-rows / inline-size;
		padding: 0;
		margin: 0;
		list-style: none;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.folio__row {
		position: relative;
		display: grid;
		align-items: center;
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-areas: 'num entry arrow' 'num date arrow';
		column-gap: var(--so-space-sm);
		border-block-end: 1px solid currentColor;
		padding-block: var(--so-space-md);
	}
	.folio__number {
		grid-area: num;
		align-self: center;
		min-width: 2.4ch;
		display: grid;
		place-items: center;
	}
	.folio__frame {
		overflow: clip;
		aspect-ratio: var(--folio-ratio);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	.folio__thumb {
		grid-area: thumb;
		width: 100%;
		margin-block-end: var(--so-space-sm);
	}
	.folio__row:where(:has(.folio__thumb)) {
		grid-template-areas: 'thumb thumb thumb' 'num entry arrow' 'num date arrow';
	}
	:where(.folio__frame) :global(.folio__image) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.folio__entry {
		grid-area: entry;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.folio__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.folio__date {
		grid-area: date;
		padding-block-start: var(--so-space-xs);
	}
	:where(.folio__row) :global(.folio__open) {
		grid-area: arrow;
		display: grid;
		place-items: center end;
		min-width: 2.75rem;
		min-height: 2.75rem;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: 1;
		color: inherit;
	}
	:where(.folio__row) :global(.folio__open)::before {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* The arrow is a box of its own inside the link's grid item, so the theme's hover underline never reaches it. */
	.folio__arrow::before {
		content: '→';
		content: '→' / '';
		display: inline-block;
	}
	:where(:global([dir='rtl']) .folio__row) .folio__arrow {
		display: inline-block;
		transform: scaleX(-1);
	}
	.folio__stage,
	:where(.folio__number) :global(.folio__choose) {
		display: none;
	}
	.folio__print {
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.folio__caption {
		display: flex;
		gap: var(--so-space-sm);
	}
	@container folio-rows (min-width: 27rem) {
		.folio__row:where(:has(.folio__thumb)) {
			grid-template-columns: auto min(24%, var(--folio-thumb) * 1rem) minmax(0, 1fr) auto;
			grid-template-areas: 'num thumb entry arrow' 'num thumb date arrow';
			align-content: center;
		}
		.folio__entry {
			align-self: end;
		}
		.folio__entry:where(:not(:has(+ .folio__date))) {
			grid-row: 1 / -1;
			align-self: center;
		}
		.folio__date {
			align-self: start;
		}
		.folio__thumb {
			margin: 0;
		}
	}
	@container folio-rows (min-width: 33rem) {
		.folio__row {
			grid-template-areas: 'num entry date arrow';
			grid-template-columns: auto minmax(0, 1fr) fit-content(25%) auto;
			column-gap: var(--so-space-md);
		}
		.folio__row:where(:has(.folio__thumb)) {
			grid-template-columns: auto min(21%, var(--folio-thumb) * 1rem) minmax(0, 1fr) fit-content(19%) auto;
			grid-template-areas: 'num thumb entry date arrow';
		}
		.folio__entry,
		.folio__date {
			align-self: center;
			padding: 0;
		}
	}
	@container folio-rows (min-width: 48rem) {
		.folio__entry {
			display: grid;
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			gap: var(--so-grid-gutter);
			align-items: center;
		}
		.folio__entry > :where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	@media screen and (min-height: 30rem) {
		@container folio (min-width: 52rem) {
			:where(:global(.so-js) .folio--preview) .folio__work {
				--folio-columns: max(2, var(--so-grid-columns));
				--folio-span: clamp(1, round(var(--folio-columns) * var(--folio-share) / 12, 1), var(--folio-columns) - 1);
				grid-template-columns: repeat(var(--folio-columns), minmax(0, 1fr));
				column-gap: min(var(--so-grid-gutter), 85% / var(--folio-columns));
			}
			:where(:global(.so-js) .folio--preview) .folio__stage {
				display: block;
				grid-row: 1;
				grid-column: 1 / span var(--folio-span);
				position: sticky;
				align-self: start;
				inset-block-start: var(--so-space-lg);
			}
			:where(:global(.so-js) .folio--preview) .folio__index {
				grid-row: 1;
				grid-column: calc(1 + var(--folio-span)) / -1;
			}
			:where(:global(.so-js) .folio--preview.folio--end) .folio__stage {
				grid-column: span var(--folio-span) / -1;
			}
			:where(:global(.so-js) .folio--preview.folio--end) .folio__index {
				grid-column: 1 / calc(-1 - var(--folio-span));
			}
			:where(.folio__stage) .folio__frame {
				width: min(100%, 69svh * var(--folio-ratio));
			}
			:where(:global(.so-js) .folio--preview) .folio__thumb,
			:where(:global(.so-js) .folio--preview .folio__number:has(:global(.folio__choose))) .folio__count {
				display: none;
			}
			:where(:global(.so-js) .folio--preview) .folio__row {
				grid-template-columns: 2.75rem minmax(0, 1fr) fit-content(20%) auto;
				grid-template-areas: 'num entry date arrow';
			}
			:where(:global(.so-js) .folio--preview.folio--dates) .folio__row {
				grid-template-columns: 2.75rem minmax(0, 1fr) auto;
				grid-template-areas: 'num entry arrow' 'num date arrow';
				row-gap: var(--so-space-xs);
			}
			:where(:global(.so-js) .folio--preview) .folio__number {
				min-height: 2.75rem;
			}
			:where(:global(.so-js) .folio--preview .folio__number) :global(.folio__choose) {
				display: grid;
				place-items: center;
				position: relative;
				z-index: 1;
				width: 100%;
				min-height: 2.75rem;
				border: 1px solid currentColor;
				color: inherit;
				cursor: pointer;
				text-decoration: none;
			}
			:where(:global(.so-js) .folio--preview .folio__number) :global(.folio__choose:where([aria-pressed='true'])) {
				color: var(--so-color-on-brand);
				background: var(--so-color-brand);
				border-color: transparent;
			}
			:where(:global(.so-js) .folio--preview.folio--tone-inverse .folio__number) :global(.folio__choose:where([aria-pressed='true'])) {
				color: var(--so-color-inverse);
				background: var(--so-color-on-inverse);
			}
			:where(:global(.so-js) .folio--preview.folio--tone-brand .folio__number) :global(.folio__choose:where([aria-pressed='true'])) {
				color: var(--so-color-field, var(--so-color-brand));
				background: var(--so-color-on-field, var(--so-color-on-brand));
			}
		}
	}
	@media (hover: hover) {
		:where(.folio__row) :global(.folio__open:where(:hover)) {
			text-decoration: none;
		}
		:where(.folio__row:has(:global(.folio__open:hover))) .folio__title {
			text-decoration: underline;
			text-decoration-thickness: 0.06em;
			text-underline-offset: 0.13em;
		}
	}
	.folio__row:where(:has(:global(.folio__open:focus-visible))) {
		outline: var(--so-space-rule, 2px) solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	@media (forced-colors: active) {
		:where(.folio__number) :global(.folio__choose:where([aria-pressed='true'])) {
			outline: var(--so-space-rule, 2px) solid Highlight;
			outline-offset: -0.25em;
		}
	}
	.folio:where([hidden]) {
		display: none;
	}
</style>
