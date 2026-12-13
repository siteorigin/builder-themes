<script>
	/** The colophon, the desks in columns and the large-address switchboard (D56).
	 * Keep unfinished methods on the canvas. Only addresses with words go to the reader. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Write to the editors',
		headingLevel = 'h2',
		lead = 'We read every letter and print a few in each issue, edited for length. Tips get a reply within a week.',
		showIcons = true,
		columns = 4,
		highlightFirst = true,
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// What a method's line shows: its value, trimmed. A method with no value leaves its link out of the page, so no
	// target goes without words, and keeps it in Edit to be filled in.
	const shownOf = (item) => String(item?.value ?? '').trim();
	// The methods a visitor sees: those with a value. In Edit every method stays, to be filled in.
	const listed = $derived(so_editing ? (items ?? []) : (items ?? []).filter((item) => shownOf(item)));
	// A value that goes somewhere (a call, an email, a map): the same test the link itself makes before it becomes one.
	const goes = (link) => typeof link?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(link.href);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || (has(actionLabel) && (so_editing || has(actionLink))));
	const across = $derived(Math.min(listed.length, columns, listed.length === 5 || listed.length === 6 ? 3 : 4));
	const direction = (item) => (emailParts(item.value) || item.link?.href?.startsWith('tel:')) ? 'ltr' : 'auto';
	// A value that is one email address, in the parts a narrow line may break it between: its name with the "@", then
	// each part of its domain from its dot on. Null for any other value.
	function emailParts(value) {
		const address = typeof value === 'string' ? value.trim() : '';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(address)) return null;
		const at = address.indexOf('@') + 1;
		return [address.slice(0, at), ...address.slice(at).split(/(?=\.)/)];
	}

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- Prefer a break after the @ or before a dot. The copied address has no extra characters. -->
{#snippet value(copy)}
	{@const parts = emailParts(copy)}
	{#if parts}
		{#each parts as part, i (i)}{#if i}<wbr />{/if}{part}{/each}
	{:else}
		{@render prose(copy)}
	{/if}
{/snippet}

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, hasIntro && listed.length > 0 && 'contact--paired', highlightFirst && 'contact--highlight', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['contact__measure', so_o?.measure]}>
		<div class={['contact__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead) || has(actionLabel)}
				<div hidden={!hasIntro} class={['contact__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if has(actionLabel)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if listed.length}
				<ul role="list" data-across={across} class={['contact__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if so_editing || shownOf(item)}
							<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
								{#if has(item.label)}
									<span class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>
										{#if showIcons && variant_layout !== 'lines' && has(item.icon)}
											<SoIcon name={item.icon} class="contact__icon" />
										{/if}
										<span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span>
									</span>
								{/if}
								<div class="contact__entry">
									<SoLink link={item.link} appearance="plain" class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>
										<bdi dir={direction(item)} data-so-text={so_text?.('items.value', item.id)}>{@render value(so_editing ? item.value : shownOf(item))}</bdi>{#if goes(item.link)}<span class="contact__arrow" aria-hidden="true"><svg viewBox="0 0 16 16" focusable="false"><path d="M2.5 8h10.5M9 4l4 4-4 4" /></svg></span>{/if}
									</SoLink>
									{#if has(item.note)}
										<p data-so-text={so_text?.('items.note', item.id)} class={['contact__note', so_o?.note, so_oi?.[item.id]?.note]}>{@render prose(item.note)}</p>
									{/if}
								</div>
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</section>

<style>
	.contact {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.contact__measure {
		container: contacts / inline-size;
		width: 100%;
		margin-inline: auto;
	}
	.contact__inner {
		--contact-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		/* Over the list the opening stands `space.xl` from the first method, closer than the methods sit to each other
		   (REVIEW.md D1). */
		row-gap: var(--so-space-xl);
		width: 100%;
		margin-inline: auto;
	}
	.contact:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.contact:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The rail: kicker, heading and an italic standfirst on one start edge, the action after them, on the reading
	   measure and no narrower cap of their own (REVIEW.md D4). */
	.contact__intro:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		align-items: start;
		max-width: var(--so-container-reading);
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.contact__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.contact--tone-inverse) .contact__eyebrow {
		color: var(--so-color-accent);
	}
	.contact__eyebrow:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
	}
	.contact__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.contact__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.contact__lead {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	.contact__lead:where(:first-child) {
		margin-block-start: 0;
	}
	/* The action `space.xl` under the standfirst, further than the standfirst sits under its heading, so the opening's
	   last step reads as the next one and never closes up on the words over it (REVIEW.md D19). */
	:where(.contact__intro) :global(.contact__action:where(:not(:first-child))) {
		margin-block-start: var(--so-space-xl);
	}

	/* In the colophon each address starts at the same edge. Stack a label
	   above its address when the list itself is too narrow for the two. */
	.contact__list {
		--contact-line-split: 5;
		container: addresses / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-space-md);
		min-inline-size: 0;
		padding: 0;
		margin: 0;
		list-style: none;
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		align-items: start;
		row-gap: var(--so-space-2xs);
		min-width: 0;
	}
	.contact__label {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		min-inline-size: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.contact__label > :where(span) {
		min-inline-size: 0;
	}
	:where(.contact--tone-inverse) .contact__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.contact__label) :global(.contact__icon) {
		flex: none;
		width: 1.25em;
		height: 1.25em;
		margin-block-start: calc((1lh - 1.25em) / 2);
	}
	.contact__entry {
		min-inline-size: 0;
	}
	:where(.contact__entry) :global(.contact__value) {
		display: block;
		width: fit-content;
		max-inline-size: min(100%, var(--so-container-reading));
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		color: inherit;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	/* The address has its own direction inside bdi. The trailing arrow
	   belongs to the page, including on telephone and email links. */
	:where(.contact__entry) :global(a.contact__value) {
		unicode-bidi: isolate;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
	}
	.contact__note {
		max-inline-size: var(--so-container-reading);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		white-space: pre-line;
		text-wrap: pretty;
	}
	:where(.contact--tone-inverse) .contact__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* The word joiner keeps the arrow beside the last word and out of the clipboard. */
	.contact__arrow {
		user-select: none;
		-webkit-user-select: none;
		white-space: nowrap;
	}
	.contact__arrow::before {
		content: '\2060';
	}
	.contact__arrow svg {
		display: inline-block;
		inline-size: var(--so-text-small-size);
		block-size: var(--so-text-small-size);
		margin-inline-start: var(--so-space-2xs);
		vertical-align: -0.05em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
	}
	.contact__arrow:where(:dir(rtl)) svg {
		scale: -1 1;
	}

	.contact__list:where(.contact--layout-default *) {
		grid-template-columns: fit-content(12rem) minmax(0, 1fr);
	}
	.contact__method:where(.contact--layout-default *) {
		grid-column: 1 / -1;
	}
	@container addresses (min-width: 28rem) {
		.contact__method:where(.contact--layout-default *) {
			grid-template-columns: subgrid;
		}
		.contact__label:where(.contact--layout-default *) {
			padding-block-start: calc((var(--so-text-lead-size) * var(--so-text-body-line-height) - 1lh) / 2);
		}
		.contact__entry:where(.contact--layout-default *) {
			grid-column: 2;
		}
		.contact__entry:where(.contact--layout-default .contact__list:not(:has(.contact__label)) *) {
			grid-column: 1 / -1;
		}
	}
	@container contacts (min-width: 58rem) {
		.contact__inner:where(.contact--layout-default.contact--paired *) {
			grid-template-columns: calc((100% - var(--so-space-3xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		.contact__intro:where(.contact--layout-default.contact--paired *) {
			min-width: 0;
			max-width: none;
		}
		.contact__list:where(.contact--layout-default.contact--paired *) {
			padding-block-start: var(--so-space-xs);
		}
		.contact__inner:where(:not(.contact--layout-default *)) {
			row-gap: var(--so-space-2xl);
		}
	}

	/* Columns share a rule with the desk before them. Keep the measure of
	   a single address and leave the first one of every row unruled. */
	.contact__intro:where(:not(.contact--layout-default *)) {
		max-width: none;
	}
	.contact__lead:where(:not(.contact--layout-default *)) {
		max-width: var(--so-container-reading);
	}
	.contact__list:where(.contact--layout-desks *) {
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-2xl);
	}
	.contact__method:where(.contact--layout-desks *) {
		position: relative;
		row-gap: var(--so-space-sm);
	}
	@container contacts (min-width: 35rem) {
		.contact__list:where(.contact--layout-desks *:not([data-across='1'])) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.contact__method:where(.contact--layout-desks *)::before {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.contact__method:where(.contact--layout-desks *:nth-child(2n))::before {
			content: '';
		}
		.contact__method:where(.contact--layout-desks *:nth-child(odd):last-child) {
			grid-column: 1 / -1;
		}
	}
	@container contacts (min-width: 52rem) {
		.contact__list:where(.contact--layout-desks [data-across='3']) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.contact__method:where(.contact--layout-desks [data-across='3'] > *) {
			grid-column: auto;
		}
		.contact__method:where(.contact--layout-desks [data-across='3'] > *)::before {
			content: '';
		}
		.contact__method:where(.contact--layout-desks [data-across='3'] > :nth-child(3n + 1))::before {
			content: none;
		}
	}
	@container contacts (min-width: 58rem) {
		.contact__list:where(.contact--layout-desks [data-across='4']) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.contact__method:where(.contact--layout-desks [data-across='4'] > *) {
			grid-column: auto;
		}
		.contact__method:where(.contact--layout-desks [data-across='4'] > :not(:nth-child(4n + 1)))::before {
			content: '';
		}
	}

	/* Large addresses use one pair of headlines per line. */
	.contact__list:where(.contact--layout-lines *) {
		gap: 0;
	}
	.contact__method:where(.contact--layout-lines *) {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.contact__method:where(.contact--layout-lines *:first-child) {
		border-block-start-color: currentColor;
	}
	.contact__method:where(.contact--layout-lines *:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.contact__label:where(.contact--layout-lines *),
	:where(.contact--layout-lines .contact__entry) :global(.contact__value) {
		max-inline-size: 100%;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: none;
		text-wrap: pretty;
	}
	.contact__label:where(.contact--layout-lines *) {
		font-weight: var(--so-text-body-weight);
		color: inherit;
	}
	:where(.contact--layout-lines.contact--highlight .contact__method:first-child) :global(a.contact__value) {
		color: var(--so-color-brand);
	}
	:where(.contact--layout-lines.contact--highlight.contact--tone-inverse .contact__method:first-child) :global(a.contact__value) {
		color: var(--so-color-accent);
	}
	@container addresses (min-width: 42rem) {
		.contact__method:where(.contact--layout-lines *:has(.contact__label)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--contact-line-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		.contact__label:where(.contact--layout-lines *),
		:where(.contact--layout-lines .contact__entry) :global(.contact__value) {
			font-size: var(--so-text-h2-size);
		}
		.contact__arrow:where(.contact--layout-lines *) svg {
			inline-size: 0.6em;
			block-size: 0.6em;
		}
	}
</style>
