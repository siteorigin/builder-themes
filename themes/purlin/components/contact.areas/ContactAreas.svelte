<script>
	/** Service areas in reading order, then the phone and hours. On a wide board the introduction and facts share a column. The two maps keep north at the top. Fields and squeegee strokes run edge to edge. */
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Where we work',
		headingLevel = 'h2',
		lead = 'Choose your area or send us your postcode to check coverage.',
		facts,
		actionLabel = '',
		actionLink = null,
		baseLabel = 'Our base',
		areas,
		showLookup = false,
		lookupLabel = 'Find your area',
		matchLabel = 'Matching places',
		noMatchLabel = 'No match on the list. Ask us to check your area.',
		clearLabel = '',
		edgeHeading = 'Not on the list?',
		edgeText = 'Let us know the nearest town and what you need done.',
		edgeLinkLabel = '',
		edgeLink = null,
		variant_tone = 'default',
		variant_layout = 'board',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	const textLang = visitorTextLang();
	/** Each area's name sits one level under the section's heading. */
	const nameLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	/** The wiring map's eight directions, in the order a place without one takes the next free direction. */
	const BEARINGS = { north: 0, east: 90, south: 180, west: 270, 'north-east': 45, 'south-east': 135, 'south-west': 225, 'north-west': 315 };
	/** Only areas with a name and facts with a value show: a row cleared in the editor leaves no empty row or nameless link. */
	const places = $derived((areas ?? []).filter((area) => has(area.name)));
	// A partial place name helps visitors find the right row. A postcode or alias must match in full.
	// Keep every place on the board. A miss means only that the list has no match.
	let input = $state();
	let query = $state('');
	const finder = $derived(showLookup && places.length > 0);
	const key = (value) => String(value ?? '').normalize('NFKC').toLowerCase().replace(/[\s-]+/gu, '');
	const nameKey = (value) => key(value).normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1');
	const needle = $derived(finder ? key(query) : '');
	const partial = $derived(nameKey(needle));
	const matches = $derived(!needle ? [] : places.filter((area) =>
		(partial && nameKey(area.name).includes(partial)) ||
		(area.aliases ?? '').split(/[,،\n]/u).some((part) => key(part) === needle)
	));
	function clear() {
		query = '';
		input?.focus();
	}

	/** Where each place stands on the wiring map, by its ID: the base in the middle, the rest in their own direction. Null when the places do not fit one. */
	const mapped = $derived.by(() => {
		if (!['map', 'chart'].includes(variant_layout) || places.length < 2 || places.length > 9) return null;
		const base = places.find((area) => area.base) ?? places[0];
		const rest = places.filter((area) => area !== base);
		const spots = new Map([[base.id, 'base']]);
		const free = new Set(Object.keys(BEARINGS));
		for (const area of rest) if (free.delete(area.direction)) spots.set(area.id, area.direction);
		for (const area of rest) {
			if (spots.has(area.id)) continue;
			const [next] = free;
			free.delete(next);
			spots.set(area.id, next);
		}
		return spots;
	});
	/** A full board keeps all names and links available when the compass runs out of places. */
	const layout = $derived(!mapped && ['map', 'chart'].includes(variant_layout) ? 'board' : variant_layout);
	const action = $derived(has(actionLabel) && (so_editing || actionLink?.href));
	const edgeAction = $derived(has(edgeLinkLabel) && (so_editing || edgeLink?.href));
	const details = $derived((facts ?? []).filter((fact) => has(fact.value)));
	/** The first phone number among the facts is set large. */
	const phone = $derived(details.find((fact) => /^tel:/i.test(fact.link?.href ?? ''))?.id);
	/** With nothing but the edge link left in the index, the link stands under the introduction. */
	const bare = $derived(!has(places) && !has(edgeHeading) && !has(edgeText));
</script>

<!-- Let a long address break at the domain. Copying it still gives the exact address. -->
{#snippet address(copy)}
	{#if /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(copy)}
		<bdi dir="ltr">{#each String(copy).split(/(?<=@)/u) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}</bdi>
	{:else}
		{copy}
	{/if}
{/snippet}

{#snippet water(d, id)}
	<clipPath {id}><path {d} /></clipPath>
	<path class="areas__sea" {d} />
	<g clip-path={`url(#${id})`}>
		{#each [150, 92, 42] as width (width)}
			<path class="areas__depth" {d} style:stroke-width={`${width + 2}px`} /><path class="areas__depth areas__depth--fill" {d} style:stroke-width={`${width - 1}px`} />
		{/each}
	</g>
	<path class="areas__shore" {d} />
{/snippet}

<section
	class={['areas', 'so-section', `areas--tone-${variant_tone}`, `areas--layout-${layout}`, mapped && 'areas--mapped', headingLevel === 'h1' && 'areas--page', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['areas__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || finder}
			<div class={['areas__rail', so_o?.rail]}>
				<div class={['areas__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="areas__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['areas__heading', headingLevel === 'h1' && 'areas__heading--title', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['areas__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if finder}
						<div class={['areas__lookup', so_o?.lookup]} data-search-ignore>
							<label class="areas__label" for={uid + '-find'} lang={has(lookupLabel) ? undefined : textLang('searchLabel')}>{has(lookupLabel) ? lookupLabel : text().searchLabel}</label>
							<div class="areas__controls">
								<div class="areas__field">
									<SoIcon name="search" class="areas__glass" />
									<input
										id={uid + '-find'} type="search" class="areas__input" maxlength="120" autocomplete="off" spellcheck="false"
										aria-controls={uid + '-list'} bind:this={input} bind:value={query}
										onkeydown={(event) => { if (event.key === 'Escape' && !event.isComposing) clear(); }}
									/>
								</div>
								{#if query}
									<button class="areas__clear" type="button" onclick={clear} lang={has(clearLabel) ? undefined : textLang('searchClear')}>{has(clearLabel) ? clearLabel : text().searchClear}</button>
								{/if}
							</div>
							<p class={['areas__result', !needle && 'so-visually-hidden', so_o?.result]} role="status">
								{#if needle}
									{#if has(matches)}
										{#if has(matchLabel)}<strong>{matchLabel}</strong>{/if}
										<span>{#each matches as area, i (area.id)}{#if i}{' · '}{/if}<bdi>{area.name}</bdi>{/each}</span>
									{:else if has(noMatchLabel)}
										{noMatchLabel}
									{:else}
										<bdi dir="ltr">0 / {places.length}</bdi>
									{/if}
								{/if}
							</p>
						</div>
					{/if}
				</div>
			</div>
		{/if}
		{#if has(places) || has(edgeHeading) || has(edgeText) || edgeAction}
			<!-- The places come straight after the introduction, so a phone reaches its town before the ways to get in touch. -->
			<div class={['areas__side', bare && 'areas__side--bare', so_o?.indexColumn]}>
				<div class={['areas__index', bare && 'areas__index--bare', so_o?.index]}>
					{#if layout === 'chart' && has(places)}
						<!-- The chart: the shore, its depth lines (each a wide stroke under a slightly narrower one) and the brook. -->
						<svg class="areas__chart areas__chart--tall" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
							{@render water('M-60 -5 C0 -6 36 -3 50 5 C64 13 42 22 54 34 C72 44 78 48 60 60 C44 70 64 78 66 88 C68 98 52 108 58 130 C66 160 40 180 52 220 L52 600 L-400 600 L-400 -5 Z', `${uid}-tall`)}
						</svg>
					{/if}
					{#if has(places)}
						<!-- The wide chart and its places share one box, so they grow together. -->
						<div class="areas__sheet">
							{#if layout === 'chart'}
								<svg class="areas__chart areas__chart--wide" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
									{@render water('M-300 196 C-120 176 -60 136 -22 112 C4 96 20 78 29 58 C32 51 33.5 44 33.5 33 C33.5 22 30 12 33 2 C38 -14 62 -16 66 2 C69 16 65.5 34 67.5 50 C70 70 92 66 122 72 C170 80 220 64 340 92 L340 420 L-300 420 Z', `${uid}-wide`)}
									<path class="areas__brook" d="M2 -60 C10 -34 4 -18 13 -4 C20 8 22 20 33 24" />
									<path class="areas__quay" d="M33.4 25.5 H46 M38.5 25.5 V29.5 M43.5 25.5 V29.5" />
								</svg>
							{/if}
							<!-- The wires are as long as a place's own cell, so the map is sized whole and never by the gaps between places. -->
							<ul role="list" id={uid + '-list'} class={['areas__list', mapped ? so_o?.map : so_o?.list]}>
								{#each areas as area (area.id)}
									{#if places.includes(area)}
										<li class={['areas__area', matches.includes(area) && 'areas__area--match', area.base && has(baseLabel) && 'areas__area--base', mapped && `areas__area--at-${mapped.get(area.id)}`, so_o?.area, so_oi?.[area.id]?.area]} style:--areas-bearing={mapped ? `${BEARINGS[mapped.get(area.id)] ?? 0}deg` : undefined}>
											{#if mapped}<span class="areas__terminal" aria-hidden="true"></span>{/if}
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
						</div>
					{/if}
					{#if has(edgeHeading) || has(edgeText) || edgeAction}
						<div class={['areas__edge', bare && 'areas__edge--bare', so_o?.edge]}>
							{#if has(edgeHeading)}
								<svelte:element this={nameLevel} data-so-text={so_text?.('edgeHeading')} class="areas__edge-heading">{edgeHeading}</svelte:element>
							{/if}
							{#if has(edgeText)}<p data-so-text={so_text?.('edgeText')} class="areas__edge-text">{edgeText}</p>{/if}
							{#if edgeAction}
								<SoLink data-so-text={so_text?.('edgeLinkLabel')} link={edgeLink} appearance="text" class={['areas__edge-link', so_o?.edgeLink]}>{edgeLinkLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			</div>
		{/if}
		{#if has(details) || action}
			<div class={['areas__beside', (layout === 'fields' || layout === 'wiped') && so_o?.contactColumn]}>
				<div class={['areas__contact', so_o?.contact]}>
					{#if has(details)}
						<ul role="list" class={['areas__facts', so_o?.facts]}>
							{#each facts as fact (fact.id)}
								{#if details.includes(fact)}
									<li class={['areas__fact', fact.id === phone && 'areas__fact--phone', so_o?.fact, so_oi?.[fact.id]?.fact]}>
										{#if fact.icon}<span class="areas__fact-icon"><SoIcon name={fact.icon} /></span>{/if}
										{#if has(fact.label)}<span data-so-text={so_text?.('facts.label', fact.id)} class="areas__fact-label">{fact.label}</span>{/if}
										<SoLink data-so-text={so_text?.('facts.value', fact.id)} link={fact.link} appearance="plain" class="areas__fact-value">{@render address(fact.value)}</SoLink>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if action}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['areas__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</div>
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
	}
	/* The opening sign for a section that opens its page. */
	:where(.areas--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--areas-rule: color-mix(in srgb, currentColor 30%, transparent);
		--areas-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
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
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: currentColor;
	}

	.areas {
		--areas-field: 15;
		--areas-wipe: 8;
		align-content: center;
		container: areas / inline-size;
		padding-block: var(--so-space-section);
	}
	.areas__inner {
		--areas-split: 4; --areas-intro-contact-split: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.areas__rail, .areas__side { min-width: 0; }
	.areas__sheet, .areas__beside { display: contents; }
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
	.areas__fact:where(:not(:has(.areas__fact-icon))) { grid-template-columns: minmax(0, 1fr); }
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
	.areas__list { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; }
	.areas__area {
		min-width: 0;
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
		/* Prefer a natural break, even on a narrow map. Allow unbroken street names to fit too. */
		overflow-wrap: anywhere;
		hyphens: auto;
		text-wrap: balance;
	}
	/* Where the board opens its page, the places take the second heading's size: the page is about them. */
	:where(.areas--page:is(.areas--layout-board, .areas--layout-map, .areas--layout-chart, .areas--layout-fields, .areas--layout-wiped)) .areas__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
	}
	/* A linked place carries an arrow at rest, in its own ink, so it reads as a way on without a resting underline. */
	:where(.areas__name) :global(.areas__name-link) { color: inherit; text-decoration: none; text-underline-offset: 0.18em; text-decoration-thickness: 2px; }
	/* The arrow is a box of its own, so the hover underline stays on the words. It counts no width, so it keeps to the last
	   word's line however the name balances, and draws in the room the link keeps at its end. */
	:where(.areas__name) :global(.areas__name-link:where(:has(.areas__go))) { padding-inline-end: calc(var(--so-space-xs) + 1em); }
	.areas__go::after { content: '→'; content: '→' / ''; display: inline-block; contain: inline-size; white-space: nowrap; text-indent: var(--so-space-xs); font-weight: var(--so-text-h3-weight); }
	.areas__go:where(:dir(rtl))::after { content: '←'; content: '←' / ''; }
	:where(.areas__name) :global(.areas__name-link)::after { content: ''; position: absolute; inset: 0; }
	@media (hover: hover) {
		:where(.areas__name) :global(.areas__name-link:where(:hover)) { text-decoration: underline; }
	}
	.areas__note { max-width: 34em; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); color: var(--areas-quiet); text-wrap: pretty; }
	/* The base mark sits just below the name. */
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
		.areas__rail { grid-column: 1 / span var(--areas-split); grid-row: 1; }
		.areas__contact { grid-column: 1 / span var(--areas-split); grid-row: 2; }
		/* The index starts a column into its side, so the introduction keeps an empty one after it. */
		.areas__side { display: grid; grid-template-columns: subgrid; grid-column: calc(var(--areas-split) + 1) / -1; grid-row: 1 / span 2; }
		.areas__index { grid-column: 2 / -1; }
		.areas__rail:where(:only-child) { grid-column: 1 / span 8; }
		.areas__side:where(.areas__side--bare) { grid-column: 1 / span var(--areas-split); grid-row: 2; }
		.areas__index:where(.areas__index--bare) { grid-column: 1 / -1; }
		/* A bare link sits under the introduction, so the contact group moves down a row rather than share its place. */
		:where(.areas__side--bare + .areas__beside) > .areas__contact { grid-row: 3; }
	}

	/*
	 * The wiring map: the base is the supply, and one line runs from it to every place in its compass direction, each
	 * ending in a terminal. Wide, the places stand round the base on a board of fine points with north at the top. Narrow,
	 * the line runs down the list and each terminal's arrow points the way.
	 */
	.areas__list:where(.areas--mapped *) { --areas-wire: 0.375rem; --areas-terminal: 2rem; }
	.areas__area:where(.areas--mapped *) { border: 0; padding-block: 0 var(--so-space-lg); padding-inline-start: calc(var(--areas-terminal) + var(--so-space-md)); grid-template-columns: minmax(0, 1fr); row-gap: var(--so-space-2xs); }
	.areas__note:where(.areas--mapped *) { grid-row: auto; grid-column: 1; }
	.areas__area:where(.areas--mapped *)::before { pointer-events: none; content: ''; position: absolute; inset-block: 1rem auto; inset-inline-start: calc((var(--areas-terminal) - var(--areas-wire)) / 2); width: var(--areas-wire); height: 100%; background: var(--areas-ink); }
	.areas__go:where(.areas--mapped *)::after { font-size: 0.62em; margin-inline-start: 0.35em; }
	.areas__area:where(.areas--mapped .areas__list > :last-child)::before { display: none; }
	.areas__terminal { pointer-events: none; position: absolute; z-index: 1; inset-block-start: 0; inset-inline-start: 0; display: grid; place-items: center; width: var(--areas-terminal); height: var(--areas-terminal); border: var(--areas-wire) solid var(--areas-ink); border-radius: var(--so-radius-pill); background: var(--areas-ground); }
	.areas__terminal::after { content: ''; width: 0.75rem; height: 0.75rem; background: var(--areas-ink); clip-path: polygon(50% 0, 100% 100%, 50% 76%, 0 100%); rotate: var(--areas-bearing); }
	:where(.areas__area--at-base) .areas__terminal { background: var(--areas-ink); box-shadow: 0 0 0 0.5rem color-mix(in srgb, var(--areas-ink) 26%, transparent); }
	:where(.areas__area--at-base) .areas__terminal::after { display: none; }
	:where(.areas) { --areas-ground: var(--so-color-background); }
	:where(.areas--tone-muted) { --areas-ground: var(--so-color-surface-alt); }
	:where(.areas--tone-inverse) { --areas-ground: var(--so-color-inverse); }
	:where(.areas--tone-brand) { --areas-ground: var(--so-color-sign, var(--so-color-brand)); }
	:where(.areas--tone-accent) { --areas-ground: var(--so-color-accent); }
	@container areas (min-width: 60rem) {
		.areas__inner:where(.areas--mapped *) { position: relative; }
		/* Strong ink stays readable where the dot matrix or shore runs under a label. */
		.areas__list:where(.areas--mapped *), .areas__edge:where(.areas--mapped *) { --areas-quiet: currentColor; }
		.areas__base:where(.areas--mapped *) { color: inherit; }
		:where(.areas--mapped .areas__edge) :global(.areas__edge-link) { --so-btn-fg: currentColor; }
		/* The board of points the map is drawn on, fading out before the words. */
		.areas__inner:where(.areas--mapped *)::before {
			content: '';
			position: absolute;
			inset-block: calc(-1 * var(--so-space-section));
			inset-inline: calc(8.25% * var(--areas-split)) calc((100cqi - 100%) / -2);
			background: radial-gradient(circle, color-mix(in srgb, currentColor 15%, transparent) 1px, transparent 1.6px) 0 0 / 1.75rem 1.75rem;
			mask: linear-gradient(to right, transparent, currentColor 22%);
			pointer-events: none;
		}
		.areas__index:where(.areas--mapped *) { position: relative; grid-column: 1 / -1; }
		/* North is up and east is right in every language, so the map itself does not turn round with the page. */
		.areas__list:where(.areas--mapped *) { --areas-wire: 0.5rem; --areas-terminal: 2.5rem; direction: ltr; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(3, minmax(10rem, 1fr)); }
		.areas__area:where(.areas--mapped *) { padding-block: calc(var(--areas-terminal) + var(--so-space-sm)) var(--so-space-sm); padding-inline: calc(var(--areas-terminal) / 2 + var(--so-space-md)) var(--so-space-sm); }
		.areas__area--at-base { grid-area: 2 / 2; }
		.areas__area--at-north { grid-area: 1 / 2; }
		.areas__area--at-south { grid-area: 3 / 2; }
		.areas__area--at-east { grid-area: 2 / 3; }
		.areas__area--at-west { grid-area: 2 / 1; }
		.areas__area--at-north-east { grid-area: 1 / 3; }
		.areas__area--at-north-west { grid-area: 1 / 1; }
		.areas__area--at-south-east { grid-area: 3 / 3; }
		.areas__area--at-south-west { grid-area: 3 / 1; }
		/* Each line is one box as large as a place's own cell, drawn on the sides that lead back to the base. */
		.areas__area:where(.areas--mapped .areas__list > *)::before {
			display: block;
			inset-block: calc((var(--areas-terminal) - var(--areas-wire)) / 2) auto;
			width: calc(100% + var(--areas-wire));
			height: calc(100% + var(--areas-wire));
			border: 0 solid var(--areas-ink);
			background: none;
		}
		.areas__area:where(.areas--mapped .areas__area--at-base)::before { display: none; }
		.areas__area:where(.areas--mapped .areas__area--at-north)::before { border-inline-start-width: var(--areas-wire); }
		.areas__area:where(.areas--mapped .areas__area--at-south)::before { translate: 0 calc(-100% + var(--areas-wire)); border-inline-start-width: var(--areas-wire); }
		.areas__area:where(.areas--mapped .areas__area--at-east)::before { translate: calc(-100% + var(--areas-wire)) 0; border-block-start-width: var(--areas-wire); }
		.areas__area:where(.areas--mapped .areas__area--at-west)::before { border-block-start-width: var(--areas-wire); }
		.areas__area:where(.areas--mapped .areas__area--at-north-east)::before { translate: calc(-100% + var(--areas-wire)) 0; border-inline-end-width: var(--areas-wire); border-block-end-width: var(--areas-wire); border-end-end-radius: var(--areas-terminal); }
		.areas__area:where(.areas--mapped .areas__area--at-north-west)::before { border-block-start-width: var(--areas-wire); border-inline-end-width: var(--areas-wire); border-start-end-radius: var(--areas-terminal); }
		.areas__area:where(.areas--mapped .areas__area--at-south-east)::before { translate: calc(-100% + var(--areas-wire)) calc(-100% + var(--areas-wire)); border-inline-start-width: var(--areas-wire); border-block-end-width: var(--areas-wire); border-end-start-radius: var(--areas-terminal); }
		.areas__area:where(.areas--mapped .areas__area--at-south-west)::before { translate: 0 calc(-100% + var(--areas-wire)); border-inline-start-width: var(--areas-wire); border-block-start-width: var(--areas-wire); border-start-start-radius: var(--areas-terminal); }
		/* Keep the compass fixed but read names and notes in the page direction. */
		.areas__name:where(.areas--mapped *):where(:dir(rtl)), .areas__base:where(.areas--mapped *):where(:dir(rtl)), .areas__note:where(.areas--mapped *):where(:dir(rtl)) { direction: rtl; justify-self: stretch; text-align: start; }
		.areas__name:where(.areas--mapped *) { font-size: clamp(var(--so-text-h3-size), 4.6cqi, var(--so-text-h2-size)); }
		.areas__terminal::after { width: 0.9rem; height: 0.9rem; }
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
		:where(.areas--layout-strip) .areas__edge { grid-template-columns: auto minmax(0, 1fr) auto; column-gap: var(--so-space-md); align-items: baseline; }
	}

	/*
	 * The harbour chart: the same places in their directions, round the water instead of on wires. The land is the
	 * section's own ground; the water is darker, with a line for each depth. On a phone the shore runs down the start
	 * edge and the places stand along it.
	 */
	.areas:where(.areas--layout-chart) { --areas-mark: 1.5rem; --areas-quiet: currentColor; overflow: clip; }
	.areas__index:where(.areas--layout-chart *) { position: relative; isolation: isolate; padding-inline-start: 3.25rem; }
	.areas__contact:where(.areas--layout-chart *) { position: relative; padding-inline-start: 3.25rem; }
	.areas__chart { position: absolute; z-index: -1; overflow: visible; pointer-events: none; }
	.areas__chart--wide { display: none; }
	.areas__chart--tall { inset-block: 0; inset-inline-start: calc(-1 * var(--so-container-gutter)); width: 4.75rem; height: 100%; }
	.areas__chart--tall:where(:dir(rtl)) { transform: scaleX(-1); }
	.areas__sea, .areas__depth--fill { --areas-water: color-mix(in srgb, var(--areas-ground) 92%, black); }
	.areas__sea:where(:is(.areas--tone-default, .areas--tone-muted) *), .areas__depth--fill:where(:is(.areas--tone-default, .areas--tone-muted) *) { --areas-water: color-mix(in srgb, var(--areas-ground) 86%, var(--so-color-brand)); }
	.areas__sea { fill: var(--areas-water); }
	.areas__depth { fill: none; stroke: color-mix(in srgb, currentColor 11%, var(--areas-ground)); stroke-linejoin: round; vector-effect: non-scaling-stroke; }
	.areas__depth--fill { stroke: var(--areas-water); }
	.areas__shore, .areas__brook, .areas__quay { fill: none; stroke: color-mix(in srgb, currentColor 17%, var(--areas-ground)); stroke-width: 3px; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
	.areas__brook { stroke: color-mix(in srgb, currentColor 14%, var(--areas-ground)); }
	.areas__quay { stroke-width: 5px; }
	.areas__area:where(.areas--layout-chart.areas--mapped *, .areas--layout-chart *) { border: 0; padding-block: 0 var(--so-space-lg); padding-inline: 0; grid-template-columns: minmax(0, 1fr); }
	.areas__area:where(.areas--layout-chart *, .areas--layout-chart .areas__list > *)::before { display: none; }
	.areas__terminal:where(.areas--layout-chart *) { inset-block-start: 0.3rem; inset-inline-start: calc(-1 * var(--areas-mark) - 0.9rem); width: var(--areas-mark); height: var(--areas-mark); border: 3px solid currentColor; background: var(--areas-ground); }
	.areas__terminal:where(.areas--layout-chart *)::after { width: 0.45rem; height: 0.45rem; clip-path: none; border-radius: var(--so-radius-pill); background: currentColor; rotate: none; }
	.areas__terminal:where(.areas--layout-chart .areas__area--at-base *) { background: var(--so-color-accent); box-shadow: 0 0 0 0.35rem color-mix(in srgb, var(--so-color-accent) 34%, transparent); }
	.areas__terminal:where(.areas--layout-chart .areas__area--at-base *)::after { display: none; }
	@container areas (min-width: 60rem) {
		.areas__inner:where(.areas--layout-chart *) { grid-template-rows: auto 1fr; }
		.areas__inner:where(.areas--layout-chart *)::before { display: none; }
		.areas__index:where(.areas--layout-chart *) { padding: 0; }
		.areas__chart--tall { display: none; }
		.areas__chart--wide { display: block; direction: ltr; inset: 0; width: 100%; height: 100%; }
		.areas__sheet:where(.areas--layout-chart *) { display: block; position: relative; }
		.areas__rail:where(.areas--layout-chart *), .areas__contact:where(.areas--layout-chart *) { z-index: 1; padding: 0; }
		.areas__list:where(.areas--layout-chart *) { direction: ltr; min-height: 31rem; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: repeat(3, minmax(10rem, 1fr)); }
		.areas__area:where(.areas--layout-chart.areas--mapped *, .areas--layout-chart *) { padding-block: 0.1rem var(--so-space-md); padding-inline: calc(var(--areas-mark) / 2 + var(--so-space-sm)) calc(var(--areas-mark) / 2 + var(--so-space-xs)); }
		.areas__terminal:where(.areas--layout-chart *) { inset-inline-start: calc(var(--areas-mark) / -2); }
		.areas__edge:where(.areas--layout-chart *) { justify-self: end; width: calc(66.6% - var(--so-space-md)); border: 0; padding-block: 0; margin-block-start: -6rem; }
		.areas__edge:where(.areas--layout-chart .areas__sheet:has(:is(.areas__area--at-south, .areas__area--at-south-east, .areas__area--at-south-west)) + *) { margin-block-start: var(--so-space-lg); }
	}

	/*
	 * Fields from the air: every place is a field with its own crop, mown, ploughed, planted or left long, and the hedge
	 * between two is the gap. The slant belongs to the fields alone; the names stay upright.
	 */
	.areas:where(.areas--layout-fields) { --areas-hedge: 0.7rem; overflow: clip; padding-block: var(--so-space-2xl) 0; }
	.areas__inner:where(.areas--layout-fields *) { grid-template-rows: auto auto auto; }
	.areas__side:where(.areas--layout-fields *) { order: 3; display: block; grid-column: 1 / -1; grid-row: auto; }
	.areas__index:where(.areas--layout-fields *) { margin-inline: calc(-1 * max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2)); }
	.areas__list:where(.areas--layout-fields *) { display: flex; flex-wrap: wrap; gap: var(--areas-hedge); padding-block: var(--areas-hedge); background: var(--so-color-inverse); overflow: clip; }
	.areas__area:where(.areas--layout-fields *) { --field: color-mix(in oklab, var(--so-color-accent) 34%, var(--so-color-background)); --field-line: color-mix(in oklab, var(--so-color-brand) 30%, var(--field)); flex: 1 1 100%; box-sizing: border-box; isolation: isolate; min-height: calc(0.62rem * var(--areas-field)); align-content: center; padding-block: var(--so-space-lg); padding-inline: var(--so-container-gutter); border: 0; color: var(--so-color-text); --areas-quiet: currentColor; --areas-ink: currentColor; --so-eyebrow-mark: currentColor; }
	.areas__area:where(.areas--layout-fields *, .areas--layout-fields .areas__area--base)::before { --field-calm: linear-gradient(90deg, color-mix(in srgb, var(--field) 95%, transparent) 78%, transparent); content: ''; position: absolute; z-index: -1; inset-block: 0; inset-inline: -1.5rem; width: auto; height: auto; transform: skewY(-1.4deg); background-color: var(--field); background-image: var(--field-calm), repeating-linear-gradient(90deg, var(--field-line) 0 2.5rem, transparent 0 5rem); }
	.areas__area:where(.areas--layout-fields .areas__list > :nth-child(4n + 2)) { color: var(--so-color-on-accent, var(--so-color-text)); }
	.areas__area:where(.areas--layout-fields .areas__list > :nth-child(4n + 2))::before { --field: color-mix(in oklab, var(--so-color-accent) 86%, var(--so-color-background)); background-image: var(--field-calm), repeating-linear-gradient(0deg, color-mix(in oklab, var(--so-color-text) 20%, var(--field)) 0 2px, transparent 0 0.75rem); }
	.areas__area:where(.areas--layout-fields .areas__list > :nth-child(4n + 3))::before { --field: color-mix(in oklab, var(--so-color-brand) 31%, var(--so-color-background)); background-image: var(--field-calm), radial-gradient(circle, color-mix(in oklab, var(--so-color-brand) 30%, var(--field)) 0.62rem, transparent 0.68rem); background-size: auto, 2.5rem 2.5rem; }
	.areas__area:where(.areas--layout-fields .areas__list > :nth-child(4n + 4))::before { --field: color-mix(in oklab, var(--so-color-accent) 16%, var(--so-color-surface)); background-image: var(--field-calm), repeating-linear-gradient(62deg, color-mix(in oklab, var(--so-color-brand) 34%, var(--field)) 0 0.5rem, transparent 0 1.4rem); }
	.areas__area:where(.areas--layout-fields .areas__list > :nth-child(even))::before { transform: skewY(1.1deg); }
	/* Slanted crops reach across the seams, but each link and keyboard outline stays inside its own field. */
	.areas__area:where(.areas--layout-fields *)::before, .areas__area:where(.areas--layout-wiped *)::after { pointer-events: none; }
	.areas__area:where(:is(.areas--layout-fields, .areas--layout-wiped) *:has(:global(.areas__name-link:focus-visible))) { outline-color: currentColor; outline-offset: calc(-1 * var(--so-space-xs)); }
	.areas__area:where(.areas--layout-fields *):where(:dir(rtl))::before { background-position: top right; scale: -1 1; }
	/* The words stand on a clear patch of their own field. */
	.areas__name:where(.areas--layout-fields *) { justify-self: start; }
	.areas__note:where(.areas--layout-fields *) { max-width: 18em; text-wrap: balance; }
	.areas__edge:where(.areas--layout-fields *) { padding-block: var(--so-space-lg); padding-inline: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2); border: 0; }
	@container areas (min-width: 44rem) {
		.areas__area:where(.areas--layout-fields *) { flex: 1 1 38%; min-height: calc(1rem * var(--areas-field)); }
		.areas__area:where(.areas--layout-fields .areas__list > :nth-child(4n + 1), .areas--layout-fields .areas__list > :nth-child(4n + 4)) { flex-basis: 55%; }
		.areas__area:where(.areas--layout-fields .areas__list > *)::before { --field-calm: linear-gradient(90deg, color-mix(in srgb, var(--field) 96%, transparent) min(66%, 32rem), transparent 94%); inset-inline: -3rem; transform: skewX(-9deg); }
		.areas__area:where(.areas--layout-fields .areas__list > :nth-child(4n + 3), .areas--layout-fields .areas__list > :nth-child(4n + 4))::before { transform: skewX(7deg); }
		.areas__area:where(.areas--layout-fields .areas__list > :nth-child(odd))::before { inset-inline-end: 0; }
		.areas__area:where(.areas--layout-fields .areas__list > :nth-child(even))::before { inset-inline-start: 0; }
		.areas__area:where(.areas--layout-fields .areas__list > :nth-child(odd)) { padding-inline-start: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2); padding-inline-end: var(--so-space-2xl); }
		.areas__area:where(.areas--layout-fields .areas__list > :nth-child(even)) { padding-inline-start: var(--so-space-3xl, 4rem); }
	}
	@container areas (min-width: 60rem) {
		.areas__rail:where(.areas--layout-fields *) { grid-area: 1 / 1 / auto / span var(--areas-intro-contact-split); padding-inline-end: calc((100% + var(--so-grid-gutter)) / var(--areas-intro-contact-split)); }
		.areas__beside:where(.areas--layout-fields *) { display: block; min-width: 0; grid-area: 1 / calc(var(--areas-intro-contact-split) + 1) / auto / -1; }
	}

	/*
	 * Wiped: a window full of suds, and a stroke of the squeegee for every place, the glass clean behind it and the name on
	 * the glass. The strokes run from one side and then the other; on a phone they all run from the start edge.
	 */
	.areas:where(.areas--layout-wiped) { overflow: clip; padding-block: var(--so-space-2xl) 0; }
	.areas__inner:where(.areas--layout-wiped *) { grid-template-rows: auto auto auto; }
	.areas__side:where(.areas--layout-wiped *) { order: 3; display: block; grid-column: 1 / -1; grid-row: auto; }
	.areas__index:where(.areas--layout-wiped *) { --wipe-edge: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2); margin-inline: calc(-1 * var(--wipe-edge)); }
	.areas__list:where(.areas--layout-wiped *) {
		--wipe-foam: color-mix(in srgb, white 88%, var(--so-color-brand));
		--wipe-ring: color-mix(in srgb, white 62%, var(--so-color-brand));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		overflow: clip;
		background-color: var(--wipe-foam);
		background-image: radial-gradient(circle at 30% 34%, white 0 22%, transparent 23%), radial-gradient(circle, white 0 54%, var(--wipe-ring) 56% 62%, transparent 65%), radial-gradient(circle, transparent 0 52%, var(--wipe-ring) 55% 61%, transparent 64%), radial-gradient(circle, white 0 56%, var(--wipe-ring) 58% 64%, transparent 67%);
		background-size: 3.1rem 3.1rem, 4.3rem 4.3rem, 2.3rem 2.3rem, 1.5rem 1.5rem;
		background-position: 0.4rem 1.2rem, 1.7rem 0.6rem, 0.9rem 1.9rem, 0.2rem 0.3rem;
	}
	.areas__area:where(.areas--layout-wiped *) { --areas-quiet: currentColor; --areas-ink: currentColor; --so-eyebrow-mark: currentColor; box-sizing: border-box; position: relative; align-content: center; width: 88%; min-height: calc(0.75rem * var(--areas-wipe)); padding-block: var(--so-space-sm); padding-inline: var(--wipe-edge) var(--so-space-md); border: 0; background: var(--so-color-sign, var(--so-color-brand)); color: var(--so-color-on-sign, var(--so-color-on-brand)); box-shadow: 0 0 0 0.4rem white; }
	.areas__area:where(.areas--layout-wiped *, .areas--layout-wiped .areas__area--base)::before { content: none; }
	.areas__area:where(.areas--layout-wiped .areas__list > :nth-child(even)) { width: 80%; }
	/* The squeegee at the end of its stroke: the blade, the channel that holds it and the handle. */
	.areas__area:where(.areas--layout-wiped *)::after { content: ''; position: absolute; inset-block: -0.9rem; inset-inline-start: 100%; width: 3.5rem; background: linear-gradient(var(--so-color-inverse), var(--so-color-inverse)) 0 0 / 0.3rem 100%, linear-gradient(90deg, color-mix(in srgb, var(--so-color-inverse) 36%, white), white 45%, color-mix(in srgb, var(--so-color-inverse) 50%, white)) 0.3rem 0 / 0.8rem 100%, linear-gradient(color-mix(in srgb, var(--so-color-brand) 78%, white), var(--so-color-brand) 60%) 1.1rem 50% / 2.4rem 1.2rem; background-repeat: no-repeat; filter: drop-shadow(0 0.25rem 0.3rem color-mix(in srgb, var(--so-color-inverse) 34%, transparent)); }
	.areas__area:where(.areas--layout-wiped *):where(:dir(rtl))::after { transform: scaleX(-1); }
	.areas__name:where(.areas--layout-wiped *) { justify-self: start; }
	.areas__edge:where(.areas--layout-wiped *) { padding-block: var(--so-space-lg); padding-inline: var(--wipe-edge); border: 0; }
	@container areas (min-width: 44rem) {
		.areas__list:where(.areas--layout-wiped *) { gap: 1.9rem; padding-block: var(--so-space-2xl); }
		.areas__area:where(.areas--layout-wiped *) { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); column-gap: var(--so-space-xl); align-items: center; width: 82%; min-height: calc(1rem * var(--areas-wipe)); }
		.areas__area:where(.areas--layout-wiped .areas__list > :nth-child(even)) { justify-self: end; width: 76%; padding-inline: var(--so-space-2xl) var(--wipe-edge); }
		.areas__area:where(.areas--layout-wiped .areas__list > :nth-child(3n)) { width: 70%; }
		.areas__area:where(.areas--layout-wiped .areas__list > :nth-child(even))::after { inset-inline: auto 100%; transform: scaleX(-1); }
		.areas__area:where(.areas--layout-wiped .areas__list > :nth-child(even)):where(:dir(rtl))::after { transform: none; }
		.areas__area:where(.areas--layout-wiped *)::after { width: 5.5rem; background-size: 0.3rem 100%, 0.8rem 100%, 4.4rem 1.5rem; }
		.areas__name:where(.areas--layout-wiped *) { grid-column: 1; grid-row: 1; font-size: calc(0.95 * var(--so-text-display-size)); line-height: 1; }
		.areas__base:where(.areas--layout-wiped *) { grid-column: 1; grid-row: 2; }
		.areas__note:where(.areas--layout-wiped *) { grid-column: 2; grid-row: 1 / span 2; max-width: 24em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: balance; }
	}
	@container areas (min-width: 60rem) {
		.areas__rail:where(.areas--layout-wiped *) { grid-area: 1 / 1 / auto / span var(--areas-intro-contact-split); padding-inline-end: calc((100% + var(--so-grid-gutter)) / var(--areas-intro-contact-split)); }
		.areas__beside:where(.areas--layout-wiped *) { display: block; min-width: 0; grid-area: 1 / calc(var(--areas-intro-contact-split) + 1) / auto / -1; }
	}

	@media (forced-colors: active) {
		.areas__eyebrow::before, .areas__base::before, .areas__area--base::before { background: Highlight; }
	}

	/* The finder stays in the introduction, clear of the mapped links. */
	.areas__lookup {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: 32rem;
		margin-block-start: var(--so-space-xs);
	}
	.areas__label {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.areas__controls { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-2xs) var(--so-space-sm); }
	.areas__field {
		flex: 1 1 12rem;
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-inline: var(--so-space-sm);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-text);
		border-radius: var(--so-radius-sm);
	}
	:where(.areas__field) :global(.areas__glass) { color: var(--so-color-text); flex: none; width: 1.125rem; height: 1.125rem; }
	.areas__input {
		appearance: none;
		font: inherit;
		font-size: var(--so-text-body-size);
		min-width: 0;
		width: 100%;
		min-height: 46px;
		padding: var(--so-space-xs) 0;
		border: 0;
		background: transparent;
		color: var(--so-color-text);
	}
	.areas__input::-webkit-search-cancel-button { appearance: none; }
	.areas__input:where(:focus-visible) { outline: none; }
	.areas__field:where(:focus-within) { outline: 2px solid var(--areas-focus, var(--so-color-focus)); outline-offset: 3px; }
	.areas__clear {
		background: none;
		border: 0;
		color: inherit;
		font: inherit;
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		padding: 0;
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	.areas__result:where(:not(.so-visually-hidden)) { display: grid; gap: var(--so-space-2xs); }
	:where(:global(html:not(.so-js))) .areas__lookup { display: none; }
	@media not print {
		:where(.areas__area--match) .areas__name { outline: 2px solid currentColor; outline-offset: 0.15em; }
	}
	@media print {
		.areas__lookup { display: none; }
	}
</style>
