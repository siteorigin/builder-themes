<script>
	/**
	 * Read the approach in walking order. A dimension line sets off each owner's measurement.
	 * Its length is decorative, and the words always carry the unit and meaning.
	 */
	import { has } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Access guide',
		headingLevel = 'h2',
		lead = 'From the parking spaces to the breakfast room, here is what you’ll find along the way.',
		items = [],
		note = 'Please ask if you need another measurement or a photograph before you visit.',
		variant_layout = 'sheet',
		variant_tone = 'default',
		showMarks = variant_layout !== 'compact',
		customLine = false,
		lineColour,
		openPictures = true,
		slot_notes = undefined,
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const stops = $derived((items ?? []).filter((item) => has(item.name)));
	const itemHeading = $derived(`h${Math.min(6, Math.max(2, Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0)))}`);
</script>

{#if hasIntro || stops.length || has(note) || slot_notes || so_editing}
	<section
		class={['access', 'so-section', `access--tone-${variant_tone}`, `access--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
		style:--access-line={customLine ? lineColour : undefined}
	>
		<div class={['access__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['access__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['access__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['access__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['access__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if stops.length}
				<ol class={['access__list', so_o?.list]} role="list">
					{#each items as item (item.id)}
						{#if has(item.name)}
							<li class={[
								'access__item',
								has(item.image) && 'access__item--pictured',
								has(item.measure) && 'access__item--measured',
								so_o?.item, so_oi?.[item.id]?.item
							]}>
								<div class={['access__copy', so_o?.copy, so_oi?.[item.id]?.copy]}>
									<svelte:element this={itemHeading} data-so-text={so_text?.('items.name', item.id)} class={['access__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</svelte:element>
									{#if has(item.text)}
										<p data-so-text={so_text?.('items.text', item.id)} class={['access__text', so_o?.text, so_oi?.[item.id]?.text]}>{item.text}</p>
									{/if}
									{#if has(item.alternative)}
										<p data-so-text={so_text?.('items.alternative', item.id)} class={['access__alternative', so_o?.alternative, so_oi?.[item.id]?.alternative]}>{item.alternative}</p>
									{/if}
								</div>
								{#if has(item.measure)}
									<p class={['access__measure', showMarks && 'access__measure--marked', so_o?.measure, so_oi?.[item.id]?.measure]}>
										<bdi data-so-text={so_text?.('items.measure', item.id)}>{item.measure}</bdi>
									</p>
								{/if}
								{#if has(item.image)}
									<figure class={['access__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
										<SoAction mode={openPictures ? 'image' : 'none'} image={{ ...item.image, fallbackAlt: item.name }} group={[uid, 'access']}>
											<SoImage
												image={item.image} fallbackAlt={item.name}
												sizes={variant_layout === 'walk' ? '(min-width: 832px) 50vw, 100vw' : '(min-width: 832px) 28vw, 100vw'}
												class={['access__image', so_o?.image, so_oi?.[item.id]?.image]}
											/>
										</SoAction>
										{#if has(item.caption)}
											<figcaption data-so-text={so_text?.('items.caption', item.id)} class={['access__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>{item.caption}</figcaption>
										{/if}
									</figure>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
			{:else if so_editing && !hasIntro && !has(note)}
				<p class="access__empty">Name a point on the route to start the guide.</p>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['access__note', so_o?.note]}>{note}</p>{/if}
			{#if slot_notes}
				<div class={['access__notes', so_o?.notes]}>
					{@render slot_notes()}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.access {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		--access-rule: var(--so-color-border);
		--access-muted: var(--so-color-muted);
		--access-accent: var(--so-color-brand);
	}
	.access:where(.access--tone-muted) {
		background: var(--so-color-surface-alt);
		--access-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.access:where(.access--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--access-rule: color-mix(in srgb, var(--so-color-on-inverse) 32%, transparent);
		--access-muted: var(--so-color-on-inverse);
		--access-accent: var(--so-color-accent);
	}
	.access__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: access / inline-size;
	}
	.access__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.access__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--access-accent);
	}
	.access__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 22ch;
		text-wrap: balance;
	}
	.access__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 48ch;
		color: var(--access-muted);
	}
	.access__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-sm);
	}
	@container access (min-width: 52rem) {
		.access__intro:where(:has(.access__heading + .access__lead)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
		}
		.access__eyebrow {
			grid-column: 1 / -1;
		}
		.access__lead:where(.access__heading + *) {
			margin-block-start: 0;
			align-self: end;
		}
	}
	.access__list {
		--access-share: 3;
		container: access-list / inline-size;
		list-style: none;
		padding: 0;
		margin: 0;
		border-block-start: 1px solid var(--access-rule);
	}
	.access__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--access-rule);
	}
	.access__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.access__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.access__text {
		max-width: 58ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--access-muted);
	}
	.access__alternative {
		max-width: 58ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		padding-inline-start: var(--so-space-sm);
		border-inline-start: 2px solid var(--access-line, var(--access-accent));
	}

	/* The bracket is separate from the copy so a long or translated measurement can wrap. */
	.access__measure {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
		min-inline-size: 0;
		width: fit-content;
		max-width: 100%;
		color: var(--access-accent);
	}
	.access__measure:where(.access__measure--marked)::after {
		content: '';
		display: block;
		margin-block-start: var(--so-space-sm);
		block-size: var(--so-space-xs);
		color: var(--access-line, currentColor);
		border-inline: 1px solid;
		background: linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat;
	}
	.access__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		align-self: start;
		margin: 0;
	}
	/* Keep the floor, sills and approaches in view at every shape. */
	:where(.access__figure) :global(.access__image) {
		display: block;
		width: 100%;
		height: auto;
		min-height: 48px;
		max-height: 26rem;
		object-fit: contain;
		object-position: center top;
		border-radius: var(--so-radius-sm);
	}
	.access__caption,
	.access__note,
	.access__empty {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--access-muted);
	}
	.access__note {
		max-width: 72ch;
	}
	.access__notes {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
	}
	:where(.access--layout-compact) .access__item {
		padding-block: var(--so-space-sm);
		gap: var(--so-space-sm);
	}
	:where(.access--layout-compact) .access__measure {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	@container access-list (min-width: 34rem) {
		.access__item:where(.access__item--measured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 34%);
		}
		.access__measure {
			justify-self: end;
			text-align: end;
		}
		.access__figure {
			grid-column: 1 / -1;
		}
	}
	@container access-list (min-width: 52rem) {
		.access__item {
			--access-picture: calc(var(--access-share) * 100% / 12);
			align-items: center;
		}
		.access__item:where(.access__item--pictured) {
			grid-template-columns: minmax(0, 1fr) var(--access-picture);
		}
		.access__item:where(.access__item--pictured.access__item--measured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 25%) var(--access-picture);
		}
		.access__figure {
			grid-column: -2 / -1;
			align-self: center;
		}
		.access__measure:where(.access__item--pictured *) {
			justify-self: center;
			text-align: center;
		}

		/* A walkthrough uses the drawing or photograph for half the sheet. */
		:where(.access--layout-walk) .access__item:where(.access__item--pictured) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			padding-block: var(--so-space-xl);
		}
		:where(.access--layout-walk) .access__figure:where(.access__item--measured *) {
			grid-row: 1 / span 2;
		}
		:where(.access--layout-walk) .access__measure:where(.access__item--pictured *) {
			justify-self: start;
			text-align: start;
			align-self: start;
		}
		:where(.access--layout-walk) .access__copy:where(.access__item--pictured.access__item--measured *) {
			align-self: end;
		}
	}
	@media print {
		.access__item {
			break-inside: avoid;
		}
		.access__figure {
			max-inline-size: 16rem;
		}
	}
</style>
