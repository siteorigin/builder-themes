<script>
	/**
	 * Service areas: where the business works, as text a visitor can check without a map. An eyebrow, a heading and
	 * a lead; the areas as a ruled index, each place's name set large with a line on what is covered there, the base
	 * marked; a dashed last row saying what happens if your place is not on the list; then the practical facts (the
	 * phone number first, then hours) and one action.
	 *
	 * Layout `board` (the Service areas page): the introduction with the facts and action under it at the start edge,
	 * the index beside them, one area to a row. Layout `strip` (a home page): the same parts closed up, the areas side
	 * by side. On a phone everything stacks in reading order: the places first, then the ways to get in touch.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Where we work',
		headingLevel = 'h2',
		lead = 'Find your town or suburb below. If you are close to one of them, ask.',
		facts,
		actionLabel = '',
		actionLink = null,
		baseLabel = 'Our base',
		areas,
		edgeHeading = 'Not on the list?',
		edgeText = 'Tell us where you are. If it is a short way from the areas above we will usually say yes, and if not we will say so.',
		edgeLinkLabel = '',
		edgeLink = null,
		variant_tone = 'default',
		variant_layout = 'board',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each area's name sits one level under the section's heading. */
	const nameLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	/** Only areas with a name and facts with a value show: a row cleared in the editor leaves no empty row or nameless link. */
	const places = $derived((areas ?? []).filter((area) => has(area.name)));
	const details = $derived((facts ?? []).filter((fact) => has(fact.value)));
	/** The first phone number among the facts is set large. */
	const phone = $derived(details.find((fact) => /^tel:/i.test(fact.link?.href ?? ''))?.id);
	/** With nothing but the edge link left in the index, the link stands under the introduction. */
	const bare = $derived(!has(places) && !has(edgeHeading) && !has(edgeText));
</script>

<section
	class={['areas', 'so-section', `areas--tone-${variant_tone}`, `areas--layout-${variant_layout}`, headingLevel === 'h1' && 'areas--page', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['areas__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['areas__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="areas__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['areas__heading', headingLevel === 'h1' && 'areas__heading--title', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['areas__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(places) || has(edgeHeading) || has(edgeText) || has(edgeLinkLabel)}
			<!-- The places come straight after the introduction, so a phone reaches its town before the ways to get in touch. -->
			<div class={['areas__index', bare && 'areas__index--bare', so_o?.index]}>
				{#if has(places)}
					<ul role="list" class={['areas__list', so_o?.list]}>
						{#each areas ?? [] as area (area.id)}
							{#if places.includes(area)}
								<li class={['areas__area', area.base && has(baseLabel) && 'areas__area--base', so_o?.area, so_oi?.[area.id]?.area]}>
									{#if area.link?.href}
										<svelte:element this={nameLevel} class="areas__name">
											<SoLink data-so-text={so_text?.('areas.name', area.id)} link={area.link} appearance="plain" class="areas__name-link">{area.name}<span class="areas__go" aria-hidden="true"></span></SoLink>
										</svelte:element>
									{:else}
										<svelte:element this={nameLevel} data-so-text={so_text?.('areas.name', area.id)} class="areas__name">{area.name}</svelte:element>
									{/if}
									{#if area.base && has(baseLabel)}<p data-so-text={so_text?.('baseLabel')} class="areas__base">{baseLabel}</p>{/if}
									{#if has(area.note)}<p data-so-text={so_text?.('areas.note', area.id)} class="areas__note">{area.note}</p>{/if}
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if has(edgeHeading) || has(edgeText) || has(edgeLinkLabel)}
					<div class={['areas__edge', bare && 'areas__edge--bare', so_o?.edge]}>
						{#if has(edgeHeading)}
							<svelte:element this={nameLevel} data-so-text={so_text?.('edgeHeading')} class="areas__edge-heading">{edgeHeading}</svelte:element>
						{/if}
						{#if has(edgeText)}<p data-so-text={so_text?.('edgeText')} class="areas__edge-text">{edgeText}</p>{/if}
						{#if has(edgeLinkLabel)}
							<SoLink data-so-text={so_text?.('edgeLinkLabel')} link={edgeLink} appearance="text" class={['areas__edge-link', so_o?.edgeLink]}>{edgeLinkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if has(details) || has(actionLabel)}
			<div class={['areas__contact', so_o?.contact]}>
				{#if has(details)}
					<ul role="list" class={['areas__facts', so_o?.facts]}>
						{#each facts ?? [] as fact (fact.id)}
							{#if details.includes(fact)}
								<li class={['areas__fact', fact.id === phone && 'areas__fact--phone', so_o?.fact, so_oi?.[fact.id]?.fact]}>
									<span class="areas__fact-icon"><SoIcon name={fact.icon} /></span>
									<span data-so-text={so_text?.('facts.label', fact.id)} class="areas__fact-label">{fact.label}</span>
									<SoLink data-so-text={so_text?.('facts.value', fact.id)} link={fact.link} appearance="plain" class="areas__fact-value">{fact.value}</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['areas__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's coverage: the places named in type, ruled like the rest of the theme. The move is the index: each area's
	 * name is set at a heading's weight and size at the start of its own hairline row, its note beside it, so the list
	 * reads like a board of destinations and a visitor finds their town by scanning one edge. The base carries the
	 * theme's amber square. The last row is dashed rather than ruled: the edge of the area, and what to do there.
	 */
	:where(.areas--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.areas--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.areas--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.areas) {
		--areas-rule: var(--so-color-border);
		--areas-quiet: var(--so-color-muted);
		--areas-ink: var(--so-surface-ink, var(--so-color-brand));
		--areas-focus: var(--so-surface-ink, var(--so-color-focus));
	}
	:where(.areas--tone-inverse) {
		--areas-rule: color-mix(in srgb, currentColor 26%, transparent);
		--areas-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--areas-ink: currentColor;
		/* The focus token is drawn for light grounds; on the dark ground the ring takes the text's own colour. */
		--areas-focus: currentColor;
	}	/* The opening sign's ground, for a section that opens its page. */
	:where(.areas--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--areas-rule: color-mix(in srgb, currentColor 30%, transparent);
		--areas-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}
	/* The highlight as a whole panel: the board at its loudest. */
	:where(.areas--tone-accent) {
		background-color: var(--so-color-accent);
		color: var(--so-color-on-accent, var(--so-color-text));
		--areas-rule: color-mix(in srgb, currentColor 34%, transparent);
		--areas-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-on-accent, var(--so-color-text));
		--so-surface-ink-text: var(--so-color-accent);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: currentColor;
	}

	.areas {
		align-content: center;
		container: areas / inline-size;
		padding-block: var(--so-space-section);
	}
	.areas__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.areas__contact { display: grid; align-content: start; justify-items: start; gap: var(--so-space-lg); min-width: 0; }
	.areas__intro { display: grid; gap: var(--so-space-sm); max-width: 36rem; }
	.areas__eyebrow {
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
		color: var(--areas-ink);
	}
	.areas__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.areas__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title (the Service areas page opens on the board), the heading takes the page title's size. */
	.areas__heading--title {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
	}
	.areas__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--areas-quiet); text-wrap: pretty; }

	/* The facts: compact rows, an icon at the start edge, the label over its value. The phone number is set large. */
	.areas__facts { display: grid; width: 100%; max-width: 30rem; margin: 0; padding: 0; list-style: none; }
	.areas__fact {
		display: grid;
		grid-template-columns: 1.25rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		align-items: center;
		position: relative;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--areas-rule);
	}
	.areas__fact:where(:last-child) { border-block-end: 1px solid var(--areas-rule); }
	.areas__fact-icon { grid-row: 1 / span 2; align-self: start; display: grid; place-items: center; color: var(--areas-ink); }
	:where(.areas__fact-icon) :global(.so-icon) { width: 1.1rem; height: 1.1rem; }
	.areas__fact-label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--areas-quiet);
	}
	:where(.areas__fact) :global(.areas__fact-value) {
		justify-self: start;
		min-width: 0;
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-body-line-height);
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	/* A linked value is a standalone row (the phone number, set large beside its icon), so it carries no resting underline; hover underlines it. */
	:where(.areas__fact) :global(.areas__fact-value:where(a)) { display: inline-flex; align-items: center; min-height: 2.75rem; text-decoration: none; text-underline-offset: 0.25em; text-decoration-thickness: 1.5px; }
	/* A linked fact is a tap target the size of its row. */
	:where(.areas__fact) :global(.areas__fact-value:where(a))::after { content: ''; position: absolute; inset: 0; }
	@media (hover: hover) {
		:where(.areas__fact) :global(.areas__fact-value:where(a:hover)) { text-decoration: underline; }
	}
	/* The whole row is the target, so the focus ring draws round the row rather than the words. */
	:where(.areas__fact) :global(.areas__fact-value:where(:focus-visible)), :where(.areas__area) :global(.areas__name-link:where(:focus-visible)) { outline: none; }
	.areas__fact:where(:has(:global(.areas__fact-value:focus-visible))), .areas__area:where(:has(:global(.areas__name-link:focus-visible))) { outline: 2px solid var(--areas-focus); outline-offset: 2px; border-radius: var(--so-radius-sm); }
	:where(.areas__fact--phone) :global(.areas__fact-value) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		font-variant-numeric: tabular-nums;
	}

	/* The index: one area to a row, the name large at the start edge, its note beside it. */
	.areas__index { container: areas-index / inline-size; display: grid; align-content: start; min-width: 0; }
	.areas__list { display: grid; margin: 0; padding: 0; list-style: none; }
	.areas__area {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		align-content: start;
		position: relative;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--areas-rule);
	}
	/* A place's name is the section's largest type after its heading: a third heading's style, a step up from it. */
	.areas__name {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 1.25);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		/* A long place name breaks between syllables in a narrow track, never at an arbitrary letter. */
		overflow-wrap: break-word;
		hyphens: auto;
		text-wrap: balance;
	}
	/* Where the board opens its page, the places take the second heading's size: the page is about them. */
	:where(.areas--page.areas--layout-board) .areas__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
	}
	/* A linked place carries an arrow at rest, in its own ink, so it reads as a way on without a resting underline. */
	:where(.areas__name) :global(.areas__name-link) { color: inherit; text-decoration: none; text-underline-offset: 0.18em; text-decoration-thickness: 2px; }
	.areas__go::after { content: '→'; content: '→' / ''; margin-inline-start: var(--so-space-xs); font-weight: var(--so-text-h3-weight); }
	.areas__go:where(:dir(rtl))::after { content: '←'; content: '←' / ''; }
	:where(.areas__name) :global(.areas__name-link)::after { content: ''; position: absolute; inset: 0; }
	@media (hover: hover) {
		:where(.areas__name) :global(.areas__name-link:where(:hover)) { text-decoration: underline; }
	}
	.areas__note { max-width: 34em; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); color: var(--areas-quiet); text-wrap: pretty; }
	/* The base: the theme's amber square and a small label above the name. */
	.areas__base {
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
		color: var(--areas-ink);
	}
	.areas__base::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.areas__area--base::before { content: ''; position: absolute; inset-block-start: -1px; inset-inline-start: 0; width: 2.5rem; height: 3px; background: var(--areas-ink); }

	/* The edge of the area: a dashed row, what to do if your place is not listed. */
	.areas__edge {
		display: grid;
		justify-items: start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-lg) 0;
		border-block-start: 1px dashed color-mix(in srgb, currentColor 45%, transparent);
	}
	/* With no list or words before it, the link stands alone under the introduction, without the dashed rule. */
	.areas__edge--bare { padding-block: 0; border-block-start: 0; }
	.areas__edge-heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.areas__edge-text { max-width: 34em; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); color: var(--areas-quiet); text-wrap: pretty; }
	/* Flush with the text above it, and a full-size target on any theme's buttons. */
	:where(.areas__edge) :global(.areas__edge-link) { min-height: 2.75rem; padding-block: var(--so-space-sm); padding-inline: 0; }

	/* On a phone the rows close up, so a long list stays short. */
	@container areas-index (max-width: 32rem) {
		:where(.areas--layout-board) .areas__area { padding-block: var(--so-space-md); }
	}
	/* A board from a tablet's width: the name and the base marker under it on the start half, the note beside them. */
	@container areas-index (min-width: 32rem) {
		:where(.areas--layout-board) .areas__area { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); align-items: baseline; }
		:where(.areas--layout-board) .areas__name, :where(.areas--layout-board) .areas__base { grid-column: 1; }
		:where(.areas--layout-board) .areas__note { grid-column: 2; grid-row: 1 / span 2; }
		:where(.areas--layout-board) .areas__edge { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); row-gap: 0; align-items: baseline; }
		:where(.areas--layout-board) .areas__edge-text, :where(.areas--layout-board .areas__edge) :global(.areas__edge-link) { grid-column: 2; }
	}
	/* From a desktop's width: the introduction, then the facts and action under it, at the start edge; the index beside both. */
	@container areas (min-width: 60rem) {
		.areas__inner { grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: auto 1fr; column-gap: var(--so-grid-gutter); align-items: start; }
		.areas__intro { grid-column: 1 / span 4; grid-row: 1; }
		.areas__contact { grid-column: 1 / span 4; grid-row: 2; }
		.areas__index { grid-column: 6 / -1; grid-row: 1 / span 2; }
		.areas__intro:where(:only-child) { grid-column: 1 / span 8; }
		.areas__index:where(.areas__index--bare) { grid-column: 1 / span 4; grid-row: 2; }
		/* A bare link sits under the introduction, so the contact group moves down a row rather than share its place. */
		:where(.areas__index--bare) + .areas__contact { grid-row: 3; }
	}

	/* A strip: the areas side by side, names at a third heading's size, the edge as one line under them. */
	:where(.areas--layout-strip) .areas__inner { row-gap: var(--so-space-xl); }
	:where(.areas--layout-strip) .areas__area { padding-block: var(--so-space-md); }
	:where(.areas--layout-strip) .areas__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	:where(.areas--layout-strip) .areas__note { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); text-wrap: pretty; }
	:where(.areas--layout-strip) .areas__edge:where(:not(.areas__edge--bare)) { padding-block: var(--so-space-md) 0; }
	:where(.areas--layout-strip) .areas__edge-heading { font-family: var(--so-text-body-family); font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); letter-spacing: var(--so-text-body-tracking); }
	/* Two to a row, then as many as fit once the index itself holds four 8.5rem tracks and their three gutters (four towns never split three and one), as it does beside the introduction on a desktop. */
	@container areas-index (min-width: 30rem) {
		:where(.areas--layout-strip) .areas__list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
	}
	@container areas-index (min-width: 40rem) {
		:where(.areas--layout-strip) .areas__list { grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr)); }
		/* Five or six places go three to a row (3 + 2, 3 + 3), never four over a lone fifth. */
		:where(.areas--layout-strip) .areas__list:where(:has(> :nth-child(5)):not(:has(> :nth-child(7)))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@container areas (min-width: 60rem) {
		:where(.areas--layout-strip) .areas__index:where(:not(.areas__index--bare)) { grid-column: 6 / -1; }
		:where(.areas--layout-strip) .areas__edge { grid-template-columns: auto minmax(0, 1fr) auto; column-gap: var(--so-space-md); align-items: baseline; }
	}

	@media (forced-colors: active) {
		.areas__eyebrow::before, .areas__base::before, .areas__area--base::before { background: Highlight; }
	}
</style>
