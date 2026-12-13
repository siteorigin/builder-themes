<script>
	/**
	 * Contact details, Octavo's way. The move: a dense ruled list with a strong first column. Each way to get in touch
	 * is a row held by hairlines under one strong rule: a small icon and a muted label at the start, the value (a link
	 * where it has one) beside it. On a wide section the heading and its line sit in a rail beside the list; narrower,
	 * the list runs beneath, and on a phone each value sits under its label. Three more layouts drop the rules: Invitation
	 * sets the heading very large, beside a picture of whoever answers, with the addresses under it at a reading size;
	 * Departments gives each its own tinted block; Picture along the foot asks one large question over a picture that runs
	 * from edge to edge and closes the section.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Reach the editors',
		headingLevel = 'h2',
		lead = 'Email is quickest, and every message is read.',
		items,
		showIcons = true,
		showWholeImage = false,
		imageSide = 'start',
		actionStyle = 'primary',
		image = { assetId: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'list',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = '',
		so_eager = false
	} = $props();

	// An invitation has room for a picture beside it, and the picture along the foot is a layout of its own.
	const pictured = $derived(variant_layout === 'statement' && has(image));
	const across = $derived(variant_layout === 'across');
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const intro = $derived(hasIntro || action);
	const methods = $derived(Array.isArray(items) && items.some((item) => has(item.value)));

	// Keep both halves of an address intact when possible. A telephone number starts
	// with its dialling prefix even on a page that reads from right to left.
	const email = (value) => typeof value === 'string' && /^[^\s@]+@[^\s@]+$/.test(value);
	const number = (value) => /^[+\p{Nd}][\p{Nd}\s().+–-]+$/u.test(String(value).trim());
</script>

{#if intro || methods || pictured || (across && has(image)) || so_editing}
	<section
		class={[
			'contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`,
			pictured && 'contact--pictured',
			pictured && imageSide === 'end' && 'contact--end',
			showWholeImage && 'contact--whole',
			variant_layout === 'list' && !showIcons && 'contact--plain',
			headingLevel === 'h1' && 'contact--page',
			!intro && !methods && 'contact--only',
			so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['contact__inner', intro && methods && variant_layout !== 'statement' && !across && 'contact__inner--rail', so_o?.container]}>
			{#if pictured || (across && has(image))}
				<SoImage
					{image} eager={so_eager}
					sizes={across || (!intro && !methods) ? '100vw' : '(min-width: 44rem) 50vw, 100vw'}
					class={['contact__image', so_o?.image]}
				/>
			{/if}
			{#if intro}
				<div class={['contact__content', variant_layout === 'desks' ? so_o?.desksContent : so_o?.content]}>
					{#if hasIntro}
						<div class={['contact__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if action}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if methods}
				<ul role="list" class={['contact__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if has(item.value)}
							<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
								{#if variant_layout === 'list' && showIcons}
									<div aria-hidden="true" class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
								{/if}
								{#if has(item.label)}
									<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
								{/if}
								<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>
									{#if email(item.value)}
										<bdi>{item.value.slice(0, item.value.indexOf('@') + 1)}<wbr />{item.value.slice(item.value.indexOf('@') + 1)}</bdi>
									{:else}
										<bdi dir={number(item.value) ? 'ltr' : 'auto'}>{item.value}</bdi>
									{/if}
								</SoLink>
								{#if has(item.detail)}
									<p data-so-text={so_text?.('items.detail', item.id)} class={['contact__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>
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
	.contact {
		overflow-wrap: anywhere;
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.contact:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.contact:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.contact__inner {
		--contact-split: 3;
		--contact-desks-split: 5;
		--contact-picture-percent: 42;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The rail's words (and its action) under the rail's ink rule, as every headed band's are. */
	.contact__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: min(100%, 30em);
	}
	.contact__eyebrow {
		margin: 0 0 calc(var(--so-space-2xs) * -1);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__eyebrow {
		color: var(--so-color-on-inverse);
	}
	.contact__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.contact__lead {
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: var(--so-color-on-inverse);
	}

	/* The list: one strong rule above, a hairline under every row. */
	.contact__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.contact__method {
		display: grid;
		grid-template-columns: 1.25rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-2xs);
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.contact__icon {
		grid-column: 1;
		display: grid;
		place-items: center;
		block-size: calc(var(--so-text-small-size) * var(--so-text-small-line-height));
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__icon {
		color: var(--so-color-on-inverse);
	}
	.contact__label {
		grid-column: 2;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__label {
		color: var(--so-color-on-inverse);
	}
	/* The value is SoLink's element (a link where it has a destination, plain text where it has none). */
	:where(.contact__method) :global(.contact__value) {
		grid-column: 2;
		min-width: 0;
		padding-block: var(--so-space-2xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	:where(.contact__method) :global(a.contact__value) {
		min-block-size: 2.75rem;
		display: inline-flex;
		align-items: center;
		color: var(--so-surface-ink, var(--so-color-brand));
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.22em;
	}

	/* From a tablet-wide section up: label and value share a row, the label in a fixed start column. */
	@container (min-width: 34rem) {
		.contact__method {
			grid-template-columns: 1.25rem 9rem minmax(0, 1fr);
			align-items: center;
		}
		.contact__label {
			grid-column: 2;
		}
		:where(.contact__method) :global(.contact__value) {
			grid-column: 3;
		}
		.contact__icon {
			block-size: auto;
		}
	}
	/*
	 * The section grid every headed band shares, from a section 56 rem wide inside its gutters: the site's columns and
	 * gutter, the heading in the rail (a quarter of the columns) and the ways to get in touch from the next column line,
	 * the seam the story lists, text, questions and the form below start on too.
	 */
	@container (min-width: 56rem) {
		.contact__inner:where(.contact__inner--rail) {
			--contact-columns: max(2, var(--so-grid-columns));
			--contact-rail: round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--contact-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.contact__content {
			grid-column: 1 / span var(--contact-rail);
		}
		.contact__list {
			grid-column: calc(var(--contact-rail) + 1) / -1;
		}
	}

	/*
	 * Invitation and Departments open a page: no rules and no icons, the heading at the display size. Departments'
	 * heading has a share of its own, wider than the rail's, for the larger words.
	 */
	@container (min-width: 56rem) {
		.contact__inner:where(.contact--layout-desks .contact__inner--rail) {
			--contact-rail: round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-desks-split) / 12)), 1);
		}
	}
	:where(.contact--layout-statement, .contact--layout-desks, .contact--layout-across) .contact__content {
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.contact--layout-statement) .contact__intro {
		max-width: min(100%, 46rem);
	}
	:where(.contact--layout-statement, .contact--layout-desks, .contact--layout-across) .contact__heading {
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h3-size), 11cqi, var(--so-text-display-size));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
		text-wrap: balance;
	}
	:where(.contact--layout-statement, .contact--layout-desks, .contact--layout-across) .contact__lead {
		color: inherit;
	}
	:where(.contact--layout-statement, .contact--layout-desks, .contact--layout-across) .contact__list {
		gap: var(--so-space-lg);
		border-block-start: 0;
	}
	:where(.contact--layout-statement, .contact--layout-desks, .contact--layout-across) .contact__method {
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		padding-block: 0;
		border-block-end: 0;
	}
	:where(.contact--layout-statement, .contact--layout-desks, .contact--layout-across) .contact__label {
		grid-column: 1;
	}
	:where(:is(.contact--layout-statement, .contact--layout-desks, .contact--layout-across) .contact__method) :global(.contact__value) {
		grid-column: 1;
	}
	:where(.contact--layout-statement) .contact__label {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		color: inherit;
	}
	/* Each address reads as a line of the letter's heading, a good step under the invitation itself. */
	:where(.contact--layout-statement .contact__method) :global(.contact__value) {
		padding-block: 0;
		font-family: var(--so-text-h2-family);
		font-size: clamp(var(--so-text-body-size), 6cqi, var(--so-text-h2-size));
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.contact--layout-statement .contact__method) :global(a.contact__value) {
		text-decoration-thickness: max(1px, 0.04em);
		text-underline-offset: 0.18em;
	}
	/* As the page's own opening the invitation is as large as its column allows. */
	:where(.contact--layout-statement.contact--page) .contact__heading {
		font-size: min(calc(var(--so-text-display-size) * 1.9), 17cqi);
		line-height: 0.95;
	}
	:where(.contact--layout-statement.contact--page) .contact__intro {
		gap: var(--so-space-md);
	}
	.contact:where(.contact--pictured) {
		position: relative;
	}
	/* Beside whoever answers, the welcome is what is read first, and the addresses are small print under it. */
	:where(.contact--pictured) .contact__lead {
		font-size: calc((var(--so-text-lead-size) + var(--so-text-h2-size)) / 2);
		text-wrap: pretty;
	}
	.contact__list:where(.contact--pictured .contact__list) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16.5rem), 1fr));
		gap: var(--so-space-md) var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	:where(.contact--pictured) .contact__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.contact--pictured .contact__method) :global(.contact__value) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		letter-spacing: normal;
	}
	/* The picture runs to the section's edges: over the words on a phone, and down its whole start side from a tablet up. */
	:where(.contact--pictured) :global(.contact__image) {
		display: block;
		inline-size: calc(100% + 2 * var(--so-container-gutter));
		max-inline-size: none;
		margin-block: calc(-1 * var(--so-space-section)) calc(var(--so-space-lg) - var(--so-space-xl));
		margin-inline: calc(-1 * var(--so-container-gutter));
		aspect-ratio: 5 / 6;
		object-fit: cover;
		object-position: 50% 50%;
	}
	/* Along the foot: the question as large as the page, the address under it, and the picture last, down to the edge. */
	:where(.contact--layout-across) .contact__heading {
		font-size: min(calc(var(--so-text-display-size) * 1.6), 13cqi);
		line-height: 0.98;
	}
	:where(.contact--layout-across) :is(.contact__intro, .contact__heading) {
		max-width: none;
	}
	:where(.contact--layout-across) .contact__lead {
		max-width: 34rem;
	}
	:where(.contact--layout-across .contact__method) :global(.contact__value) {
		padding-block: 0;
		font-family: var(--so-text-h2-family);
		font-size: clamp(var(--so-text-body-size), 6cqi, var(--so-text-h2-size));
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.contact--layout-across) :global(.contact__image) {
		display: block;
		order: 1;
		inline-size: calc(100cqi + 2 * var(--so-container-gutter));
		max-inline-size: none;
		margin-inline: calc(50% - 50cqi - var(--so-container-gutter));
		margin-block-end: calc(-1 * var(--so-space-section));
		aspect-ratio: 17 / 8;
		object-fit: cover;
		object-position: 100% 50%;
	}
	@container (min-width: 40rem) {
		:where(.contact--layout-across) :global(.contact__image) {
			aspect-ratio: 11 / 4;
		}
	}
	/* Departments: a tinted block for each, its name as the headline and the way in at its foot. */
	.contact__list:where(.contact--layout-desks .contact__list) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: var(--so-space-sm);
	}
	.contact__method:where(.contact--layout-desks .contact__method) {
		align-content: start;
		row-gap: var(--so-space-2xs);
		padding: var(--so-space-md);
		background-color: color-mix(in srgb, currentColor 7%, transparent);
	}
	:where(.contact--layout-desks) .contact__label {
		font-family: var(--so-text-h2-family);
		font-size: calc((var(--so-text-h2-size) + var(--so-text-h3-size)) / 2);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: inherit;
	}
	:where(.contact--layout-desks .contact__method) :global(.contact__value) {
		font-size: clamp(var(--so-text-small-size), 4.4cqi, var(--so-text-body-size));
	}
	@container (min-width: 56rem) {
		.contact__inner:where(.contact--layout-statement .contact__inner) {
			gap: var(--so-space-xl);
		}
		.contact__list:where(.contact--layout-statement:not(.contact--pictured) .contact__list) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
		}
	}
	@container (min-width: 40rem) {
		:where(.contact--pictured) :global(.contact__image) {
			position: absolute;
			inset-block: 0;
			inset-inline-start: 0;
			inline-size: calc(var(--contact-picture-percent) * 1%);
			block-size: 100%;
			margin: 0;
			aspect-ratio: auto;
		}
		/* The words keep the page's own end edge and start clear of the picture, however wide the page is. */
		.contact__inner:where(.contact--pictured .contact__inner) {
			justify-content: center;
			min-block-size: 34rem;
			--contact-offset: max(0px, calc(var(--contact-picture-percent) / 100 * (100cqi + 2 * var(--so-container-gutter)) + var(--so-space-xl) - var(--so-container-gutter) - max(0px, (100cqi - var(--so-container-content)) / 2)));
			padding-inline-start: var(--contact-offset);
		}
		:where(.contact--pictured.contact--page) .contact__heading {
			font-size: min(calc(var(--so-text-display-size) * 1.9), 9.4cqi);
		}
	}

	.contact__detail {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		grid-column: 1;
		max-inline-size: 45ch;
		margin: 0;
		text-wrap: pretty;
	}
	:where(.contact--layout-list) .contact__detail {
		grid-column: 2;
	}
	:where(.contact--plain) .contact__method {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.contact--plain) .contact__label,
	:where(.contact--plain) .contact__detail,
	:where(.contact--plain .contact__method) :global(.contact__value) {
		grid-column: 1;
	}
	@container (min-width: 34rem) {
		:where(.contact--layout-list) .contact__detail {
			grid-column: 3;
		}
		:where(.contact--plain) .contact__method {
			grid-template-columns: 9rem minmax(0, 1fr);
		}
		:where(.contact--plain) .contact__detail,
		:where(.contact--plain .contact__method) :global(.contact__value) {
			grid-column: 2;
		}
	}
	:where(.contact--end) :global(.contact__image) {
		order: 1;
		margin-block: calc(var(--so-space-lg) - var(--so-space-xl)) calc(-1 * var(--so-space-section));
	}
	@container (min-width: 40rem) {
		:where(.contact--end) :global(.contact__image) {
			inset-inline: auto 0;
			margin: 0;
		}
		.contact__inner:where(.contact--end .contact__inner) {
			padding-inline: 0 var(--contact-offset);
		}
	}
	:where(.contact--whole) :global(.contact__image) {
		object-fit: contain;
		object-position: center;
	}
	:where(.contact__method) :global(a.contact__value:where(:focus-visible)) {
		text-decoration-thickness: 0.11em;
	}
	@media (hover: hover) {
		:where(.contact__method) :global(a.contact__value:where(:hover)) {
			text-decoration-thickness: 0.11em;
		}
	}

	:where(.contact--layout-list .contact__method) :global(.contact__value) {
		font-size: clamp(var(--so-text-body-size), 5.4cqi, var(--so-text-h3-size));
	}
	.contact:where(.contact--only) {
		padding-block: 0;
	}
	:where(.contact--only) .contact__inner {
		min-block-size: auto;
		max-inline-size: none;
		padding-inline: 0;
	}
	:where(.contact--only) :global(.contact__image) {
		position: static;
		margin-block: 0;
		margin-inline: calc(-1 * var(--so-container-gutter));
		inline-size: calc(100% + 2 * var(--so-container-gutter));
		block-size: auto;
		aspect-ratio: auto;
	}
</style>
