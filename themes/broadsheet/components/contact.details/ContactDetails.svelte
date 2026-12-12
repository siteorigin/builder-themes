<script>
	/**
	 * Broadsheet's letters to the editor: the kicker, heading, standfirst and one optional action on a start rail, then
	 * the ways to write in as a short colophon, each method named in small capitals at the start of its line (with its
	 * small plain icon) and its address or number in the reading face beside it. Lines are parted by space, never ruled.
	 * From desktop the rail and the colophon stand side by side; below it they stack on one start edge.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Write to the editors',
		headingLevel = 'h2',
		lead = 'We read every letter and print a few in each issue, edited for length. Tips get a reply within a week.',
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || has(actionLabel));
	// A value that is one email address, in the parts a narrow line may break it between: its name with the "@", then
	// each part of its domain from its dot on. Null for any other value.
	function emailParts(value) {
		const address = typeof value === 'string' ? value.trim() : '';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(address)) return null;
		const at = address.indexOf('@') + 1;
		return [address.slice(0, at), ...address.slice(at).split(/(?=\.)/)];
	}

	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
</script>

<!-- An email address too long for its line breaks after its "@" or before a dot, never inside a part. The breaks add
     nothing to the text a visitor copies. -->
{#snippet value(copy)}{@const parts = emailParts(copy)}{#if parts}{#each parts as part, i (i)}{#if i}<wbr />{/if}{part}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, hasIntro && listed.length && 'contact--paired', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['contact__intro', so_o?.intro]}>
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
			<ul class={['contact__list', styled(so_o?.list) && 'contact__list--styled', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if so_editing || shownOf(item)}
						{@const shown = shownOf(item)}
						<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
							<span class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>
								<SoIcon name={item.icon} class="contact__icon" />
								<span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span>
							</span>
							{#if shown || so_editing}
								<SoLink link={item.link} appearance="plain" class={['contact__value', emailParts(so_editing ? item.value : shown) && 'contact__value--email', so_o?.value, so_oi?.[item.id]?.value]}><span data-so-text={so_text?.('items.value', item.id)}>{@render value(so_editing ? item.value : shown)}</span>{#if goes(item.link)}<span class="contact__arrow" aria-hidden="true">&#8288;<svg viewBox="0 0 16 16" focusable="false"><path d="M2.5 8h10.5M9 4l4 4-4 4" /></svg></span>{/if}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.contact {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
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
	.contact__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		max-width: var(--so-container-reading);
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.contact__eyebrow {
		margin-block-end: var(--so-space-lg);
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
	/* The action `space.xl` under the standfirst, further than the standfirst sits under its heading, so the opening's
	   last step reads as the next one and never closes up on the words over it (REVIEW.md D19). */
	:where(.contact__intro) :global(.contact__action) {
		margin-block-start: var(--so-space-xl);
	}

	/*
	 * The colophon: one method a line (or as many columns as the author sets), its name in small capitals, its address in
	 * the reading face. Every name takes one width (up to 9rem, a small step before its address), so the addresses share
	 * a start edge down the list; where a method's cell is too narrow for both (a phone, or a column of several), the
	 * address goes under its name.
	 */
	.contact__list {
		--contact-line-split: 5;
		--contact-name: min(9rem, 40%);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.contact__method {
		container: contact-method / inline-size;
		display: flex;
		flex-wrap: wrap;
		align-content: start;
		align-items: start;
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-2xs);
		min-width: 0;
	}
	/* A name keeps its words whole wherever they fit (break-word, unlike the page's anywhere, counts whole words in the
	   name's narrowest width), so its track never splits one. */
	.contact__label {
		display: inline-flex;
		flex: 0 0 var(--contact-name);
		align-items: start;
		overflow-wrap: break-word;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	/* Beside its value, the name's first line sits level with the value's first line: lowered by half the difference
	   between their line boxes, so a name that wraps still starts beside its value. */
	@media (min-width: 600px) {
		.contact__label {
			padding-block-start: calc((var(--so-text-lead-size) * var(--so-text-body-line-height) - var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height)) / 2);
		}
	}
	:where(.contact--tone-inverse) .contact__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* The icon is a small plain mark at the label's size, never in a box. */
	/* Centred on the name's first line. */
	:where(.contact__label) :global(.contact__icon) {
		flex: none;
		width: 1.25em;
		height: 1.25em;
		margin-block-start: calc((1lh - 1.25em) / 2);
	}
	/* The address takes the rest of its line, up to a reading measure, and goes under the name whenever less than an
	   address's room (12rem) is left beside it, so the addresses beside their names always share one start edge. */
	:where(.contact__method) :global(.contact__value) {
		flex: 1 1 12rem;
		min-width: 0;
		max-inline-size: var(--so-container-reading);
		min-block-size: 24px;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		color: inherit;
		overflow-wrap: anywhere;
	}
	/* A value that goes somewhere ends in a small arrow in its own ink, held to its last word and left out of what a
	   visitor selects and copies; a value that goes nowhere has none. */
	.contact__arrow {
		margin-inline-start: var(--so-space-2xs);
		user-select: none;
		-webkit-user-select: none;
	}
	.contact__arrow svg {
		display: inline-block;
		inline-size: var(--so-text-small-size);
		block-size: var(--so-text-small-size);
		vertical-align: -0.05em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
	}
	.contact__arrow:where(:dir(rtl)) svg {
		scale: -1 1;
	}
	@media (any-pointer: coarse) {
		/* A linked value starts where a plain one does; its fingertip's height runs on below the words. */
		:where(.contact__method) :global(a.contact__value) {
			display: block;
			min-block-size: 44px;
			min-inline-size: 44px;
		}
	}

	/* A method's cell too narrow for a name and a short address side by side (a phone, or one of several columns): the
	   name and the address each take the full width, the address just under the name. */
	@container contact-method (max-width: 23.99rem) {
		.contact__label {
			flex-basis: 100%;
			padding-block-start: 0;
		}
		:where(.contact__method) :global(.contact__value) {
			flex-basis: 100%;
		}
		/* An address or opening hours over two lines or more there takes lines of even length; an email address keeps
		   to its own break points. */
		:where(.contact__method) :global(.contact__value:where(:not(.contact__value--email))) {
			text-wrap: balance;
		}
	}

	/* From tablet the methods sit a line's worth apart. In the list as it comes, every name shares one track as wide as
	   the longest name (up to 12rem), and the addresses one start edge a small step after it; where the author has laid
	   the list out themselves, each method keeps its own reflow. */
	@media (min-width: 600px) {
		.contact__list {
			gap: var(--so-space-lg);
		}
		.contact__list:where(:not(.contact__list--styled)) {
			grid-template-columns: fit-content(12rem) minmax(0, 1fr);
			column-gap: var(--so-space-md);
		}
		.contact__method:where(.contact__list:not(.contact__list--styled) > *) {
			display: grid;
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			column-gap: normal;
			/* A size container cannot share its parent's tracks, and a name with its address in the list as it comes
			   never needs the narrow-cell reflow. */
			container-type: normal;
		}
	}

	/* From desktop, with a rail to stand beside: the rail at the start, the colophon in the wider column beside it. A
	   colophon on its own keeps the section's width. */
	@media (min-width: 1024px) {
		.contact__inner:where(.contact--paired *) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-3xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		.contact__intro:where(.contact--paired *) {
			min-width: 0;
			max-width: none;
		}
		.contact__list:where(.contact--paired *) {
			min-width: 0;
			padding-block-start: var(--so-space-xs);
		}
	}

	/* Desks in columns: the heading runs along the start edge over its standfirst, then each way to write stands in a
	   column of its own between column rules, its name over its address, as a paper lists its desks. One under another
	   on a phone, two across on a tablet, all of them (up to four) from desktop. */
	@media (min-width: 600px) {
		.contact__list:where(.contact--layout-desks *:not(.contact__list--styled)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-2xl);
		}
		.contact__method:where(.contact--layout-desks .contact__list:not(.contact__list--styled) > *) {
			position: relative;
			display: flex;
			flex-direction: column;
			flex-wrap: nowrap;
			grid-column: auto;
			row-gap: var(--so-space-sm);
		}
		.contact__label:where(.contact--layout-desks *) {
			flex-basis: auto;
			padding-block-start: 0;
		}
		:where(.contact--layout-desks .contact__method) :global(.contact__value) {
			flex: none;
			text-wrap: balance;
		}
		.contact__method:where(.contact--layout-desks .contact__list:not(.contact__list--styled) > :nth-child(even))::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
	}
	.contact__intro:where(.contact--layout-desks.contact--layout-desks *) {
		max-width: none;
	}
	.contact__lead:where(.contact--layout-desks *) {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 1024px) {
		.contact__inner:where(.contact--layout-desks.contact--paired *) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-2xl);
		}
		.contact__list:where(.contact--layout-desks *) {
			padding-block-start: 0;
		}
		.contact__list:where(.contact--layout-desks *:not(.contact__list--styled)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.contact__list:where(.contact--layout-desks *:not(.contact__list--styled)):where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.contact__method:where(.contact--layout-desks .contact__list:not(.contact__list--styled) > :not(:nth-child(4n + 1)))::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
	}

	/* Large addresses: the heading runs along the start edge over its standfirst, then one ruled row a way to write, its
	   name at the start and its address beside it as large as a section's heading. The first is where to write when in
	   doubt, so it takes the brand color. */
	.contact__intro:where(.contact--layout-lines.contact--layout-lines *) {
		max-width: none;
	}
	.contact__lead:where(.contact--layout-lines *) {
		max-width: var(--so-container-reading);
	}
	.contact__list:where(.contact--layout-lines *) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		padding-block-start: 0;
	}
	.contact__method:where(.contact--layout-lines .contact__list > *) {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.contact__method:where(.contact--layout-lines .contact__list > :first-child) {
		border-block-start-color: currentColor;
	}
	.contact__method:where(.contact--layout-lines .contact__list > :last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	:where(.contact--layout-lines .contact__method) :global(.contact__value) {
		max-inline-size: none;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	:where(.contact--layout-lines .contact__method:first-child) :global(a.contact__value) {
		color: var(--so-color-brand);
	}
	:where(.contact--layout-lines.contact--tone-inverse .contact__method:first-child) :global(a.contact__value) {
		color: var(--so-color-accent);
	}
	/* As a switchboard lists its desks: each name as large as its address, in the plain weight, with no mark before it. */
	:where(.contact--layout-lines .contact__label) :global(.contact__icon) {
		display: none;
	}
	.contact__label:where(.contact--layout-lines *) {
		padding-block-start: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: none;
		color: inherit;
	}
	@media (min-width: 768px) {
		.contact__method:where(.contact--layout-lines .contact__list > *) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--contact-line-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		.contact__label:where(.contact--layout-lines *) {
			font-size: var(--so-text-h2-size);
		}
		:where(.contact--layout-lines .contact__method) :global(.contact__value) {
			font-size: var(--so-text-h2-size);
		}
		.contact__arrow:where(.contact--layout-lines *) svg {
			inline-size: 0.6em;
			block-size: 0.6em;
		}
	}
	@media (min-width: 1024px) {
		.contact__inner:where(.contact--layout-lines.contact--paired *) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-2xl);
		}
	}
</style>
