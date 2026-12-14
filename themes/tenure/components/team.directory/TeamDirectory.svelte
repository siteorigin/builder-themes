<script>
	/**
	 * The adviser directory: everyone at the firm, in the order given (principals first), each with a 4:5 portrait,
	 * serif name, role, a line on what they work on and their areas of focus. Above them a segmented filter by area
	 * (a select on phones) narrows the list; the chosen area is kept in the address (?focus=) so a profile's area can
	 * link back to the directory already filtered, and a polite live line says how many are shown. Without scripts the
	 * filter stays disabled and everyone is listed.
	 *
	 * When anyone in the list has no portrait, every entry is a ruled row instead: a small 4:5 plate (the portrait, or
	 * the person's initials on the quiet mat) beside the words, so a firm with photographs still to come reads as
	 * finished rather than as a wall of empty frames. With nobody to list, the section stays in the editor's Edit and
	 * out of the published page.
	 *
	 * Two further layouts, each the standard one until it can be drawn. Together: everyone in one unbroken picture, side
	 * by side with no gaps, the names beneath; choosing an area keeps the whole firm in view and quietens the others. By
	 * area: the list turned round, each area large and, beside it, the faces and names of whoever does that work.
	 *
	 * At a table: up to eight people round a long drawn table, half along each side, with the heading laid on it. Nothing
	 * is filtered, since everyone can be seen at once; a larger firm gets the standard layout.
	 *
	 * Areas are written per person as text, separated by commas ("Retirement, Pensions"); the filter offers each area
	 * once, in the order people first name it. Connected to a People collection, each person is an entry.
	 */
	import { onMount } from 'svelte';
	import { replaceState } from '$app/navigation';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Our people',
		heading = 'Find the right adviser',
		headingLevel = 'h2',
		lead = 'Get to know the people at the practice and the questions they work on. You can ask for someone by name when you contact the office.',
		areaFilter = 'auto',
		showAreas,
		filterLabel = 'Area of focus',
		allLabel = 'Everyone',
		countLabel = 'Showing {count} of {total}',
		people = [
			{ id: 'item-1', name: 'Eleanor Harrow', role: 'Founding principal', focus: 'Retirement income and later-life planning', areas: 'Retirement, Later life', portrait: { src: null, alt: '' }, link: { type: 'none', target: '' } },
			{ id: 'item-2', name: 'Samuel Lane', role: 'Principal', focus: 'Business owners, succession and exit', areas: 'Business owners, Retirement', portrait: { src: null, alt: '' }, link: { type: 'none', target: '' } },
			{ id: 'item-3', name: 'Mira Desai', role: 'Senior planner', focus: 'Families, education and protection', areas: 'Families, Protection', portrait: { src: null, alt: '' }, link: { type: 'none', target: '' } },
			{ id: 'item-4', name: 'Owen Price', role: 'Planner', focus: 'First plans and pensions for people in their thirties and forties', areas: 'Families, Retirement', portrait: { src: null, alt: '' }, link: { type: 'none', target: '' } }
		],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const PARAM = 'focus';
	const uid = $props.id();

	// Keep a partly written entry in Edit, and never publish an empty profile link.
	const list = $derived(Array.isArray(people) ? people.filter((person) => person && (so_editing || has(person.name))) : []);
	/** Names sit one level below the section's heading, or take its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${Math.min(has(heading) ? level + 1 : level, 6)}`;
	});
	/** One missing portrait turns every entry into a ruled row with a small plate, so no large frame stands empty. */
	const plates = $derived(list.some((person) => !has(person?.portrait)));
	/** With no portrait at all the plates hold only initials, so they step down a size. */
	const bare = $derived(list.length > 0 && !list.some((person) => has(person?.portrait)));
	/** With nobody to show, the section keeps its heading in the editor's Edit, where it is the owner's handle, and
	   stays out of the published page, giving up its section and tone hooks so the sections either side keep their
	   own spacing. */
	const unseen = $derived(!list.length && !so_editing);
	const keyOf = (label) => label.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
	function areasOf(person) {
		const labels = new Map();
		for (const word of String(person?.areas ?? '').split(/[,،，、]/)) {
			const key = keyOf(word);
			if (key && !labels.has(key)) labels.set(key, word.trim());
		}
		return [...labels.values()];
	}
	/** Each area once, in the order people first name it. */
	const areas = $derived.by(() => {
		const found = new Map();
		for (const person of list) for (const label of areasOf(person)) if (!found.has(keyOf(label))) found.set(keyOf(label), label);
		return [...found].map(([key, label]) => ({ key, label }));
	});

	/** Together needs every portrait: one gap would break the picture. */
	const together = $derived(variant_layout === 'together' && list.length > 1 && !plates);
	const atTable = $derived(variant_layout === 'table' && list.length > 1 && list.length <= 8);
	const nearSide = $derived(Math.ceil(list.length / 2));
	const byArea = $derived(variant_layout === 'areas' && areas.length > 1);
	const peopleIn = (key) => list.filter((person) => areasOf(person).some((area) => keyOf(area) === key));
	/** Whoever names no area is still listed, after the areas. */
	const unplaced = $derived(byArea ? list.filter((person) => !areasOf(person).length) : []);

	let live = $state(false);
	let chosen = $state('');
	const canFilter = $derived(areaFilter !== 'none' && !byArea && !atTable && areas.length > 1 && areas.some((area) => peopleIn(area.key).length < list.length));
	const listAreas = $derived(showAreas ?? !together);
	const everyone = $derived(has(allLabel) ? allLabel : 'Everyone');
	const filterName = $derived(has(filterLabel) ? filterLabel : has(heading) ? heading : 'Area of focus');
	const active = $derived(live && canFilter && areas.some((a) => a.key === chosen) ? chosen : '');
	const shown = $derived(active ? list.filter((p) => areasOf(p).some((a) => keyOf(a) === active)) : list);
	const activeLabel = $derived(areas.find((area) => area.key === active)?.label ?? everyone);
	const count = $derived(
		(typeof countLabel === 'string' ? countLabel : '').replaceAll('{count}', String(shown.length)).replaceAll('{total}', String(list.length))
	);

	onMount(() => {
		if (!so_editing) chosen = new URL(window.location.href).searchParams.get(PARAM) ?? '';
		live = true;
	});

	function choose(key) {
		chosen = key;
		if (so_editing) return;
		const url = new URL(window.location.href);
		if (key) url.searchParams.set(PARAM, key);
		else url.searchParams.delete(PARAM);
		try {
			replaceState(url, {});
		} catch {
			// Before the router has started the address simply stays as it was.
		}
	}

	/** Match the first and last initials used on the team grid, including names outside the Latin alphabet. */
	function initials(name) {
		const words = String(name ?? '').trim().split(/\s+/);
		const first = Array.from(words[0])[0] ?? '';
		const last = words.length > 1 ? (Array.from(words.at(-1))[0] ?? '') : '';
		return (first + last).toUpperCase();
	}
</script>

{#snippet faces(group)}
	<ul class={['dir__faces', so_o?.faces]} role="list">
		{#each group as person (person.id)}
			<li class={['dir__face', so_o?.person]}>
				<div class={['dir__portrait', so_o?.portrait]}>
					{#if has(person.portrait)}
						<SoImage image={{ ...person.portrait, alt: '' }} sizes="(min-width: 768px) 112px, 72px" class="dir__image" />
					{:else}
						<span class="dir__initials" aria-hidden="true">{initials(person.name)}</span>
					{/if}
				</div>
				<p class={['dir__name', so_o?.name]}>
					{#if person.link?.href}<SoLink link={person.link} appearance="plain" card="span" class="dir__link" data-so-text={so_text?.('people.name', person.id)}>{person.name}</SoLink>{:else}<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>{/if}
				</p>
			</li>
		{/each}
	</ul>
{/snippet}

{#snippet seats(group, side)}
	<ul class={['dir__seats', `dir__seats--${side}`, so_o?.faces]} role="list">
		{#each group as person (person.id)}
			<li class={['dir__seat', so_o?.person]}>
				<div class={['dir__portrait', so_o?.portrait]}>
					{#if has(person.portrait)}
						<SoImage image={{ ...person.portrait, alt: '' }} sizes="(min-width: 768px) 208px, 41vw" class="dir__image" />
					{:else}
						<span class="dir__initials" aria-hidden="true">{initials(person.name)}</span>
					{/if}
				</div>
				<div class="dir__card">
					<svelte:element this={itemHeading} class={['dir__name', so_o?.name]}>{#if person.link?.href}<SoLink link={person.link} appearance="plain" card="span" class="dir__link" data-so-text={so_text?.('people.name', person.id)}>{person.name}</SoLink>{:else}<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>{/if}</svelte:element>
					{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['dir__role', so_o?.role]}>{person.role}</p>{/if}
				</div>
			</li>
		{/each}
	</ul>
{/snippet}

<section
	class={['dir', !unseen && 'so-section', !unseen && `dir--tone-${variant_tone}`, together && 'dir--together', atTable && 'dir--table', atTable && 'dir--quiet-title', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
	hidden={unseen}
>
	<div class={['dir__inner', list.length === 1 && 'dir__inner--one', so_o?.container]}>
		{#if !atTable && (has(eyebrow) || has(heading) || has(lead))}
			<div class={['dir__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['dir__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['dir__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['dir__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}

		{#if canFilter}
			<div class={['dir__filter', areaFilter === 'menu' && 'dir__filter--menu', so_o?.filter]}>
				<p id={`${uid}-label`} class={['dir__filter-label', !has(filterLabel) && 'so-visually-hidden']} data-so-text={so_text?.('filterLabel')}>{filterName}</p>
				<div class="dir__segments" role="group" aria-labelledby={`${uid}-label`}>
					<button type="button" class="dir__segment" aria-pressed={active === ''} disabled={!live} onclick={() => choose('')}>
						<span data-so-text={so_text?.('allLabel')}>{everyone}</span>
					</button>
					{#each areas as area (area.key)}
						<button type="button" class="dir__segment" aria-pressed={active === area.key} disabled={!live} onclick={() => choose(area.key)}>{area.label}</button>
					{/each}
				</div>
				<label class="dir__select-wrap">
					<span class="so-visually-hidden">{filterName}</span>
					<select class="dir__select" disabled={!live} value={active} onchange={(e) => choose(e.currentTarget.value)}>
						<option value="">{everyone}</option>
						{#each areas as area (area.key)}<option value={area.key}>{area.label}</option>{/each}
					</select>
				</label>
				<!-- Always present, so a change is announced; it names the area too, since two areas can show the same count. -->
				<p class={['dir__count', !has(countLabel) && 'so-visually-hidden']} role="status">{#if live}<span class="so-visually-hidden">{activeLabel}: </span>{has(countLabel) ? count : shown.length}{/if}</p>
			</div>
		{/if}

		{#if atTable}
			<!-- The table's top comes first, so every name follows the section's heading; the grid seats half the
			     people above it and half below, and the profile links still run far side, then near. -->
			<div class="dir__table">
				<div class={['dir__top', so_o?.intro, so_o?.tableTop]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['dir__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['dir__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['dir__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
				{@render seats(list.slice(0, nearSide), 'far')}
				{@render seats(list.slice(nearSide), 'near')}
			</div>
		{:else if byArea}
			<ul class={['dir__areas-list', so_o?.people]} role="list">
				{#each areas as area (area.key)}
					<li class="dir__area">
						<svelte:element this={itemHeading} class={['dir__area-name', so_o?.areaTitle]}>{area.label}</svelte:element>
						{@render faces(peopleIn(area.key))}
					</li>
				{/each}
				{#if unplaced.length}<li class="dir__area dir__area--rest">{@render faces(unplaced)}</li>{/if}
			</ul>
		{:else if list.length}
			<ul class={['dir__people', list.length === 4 && 'dir__people--four', plates && 'dir__people--plates', bare && 'dir__people--bare', so_o?.people]}>
				{#each list as person (person.id)}
					<li class={['dir__person', together && !shown.includes(person) && 'dir__person--quiet', so_o?.person]} hidden={!together && !shown.includes(person)}>
						<div class={['dir__portrait', so_o?.portrait]}>
							{#if has(person.portrait)}
								<SoImage image={{ ...person.portrait, alt: '' }} sizes={plates ? '(min-width: 768px) 88px, 80px' : together ? '(min-width: 1024px) 34vw, (min-width: 560px) 50vw, 60vw' : '(min-width: 1024px) 280px, (min-width: 560px) 45vw, 96px'} class="dir__image" />
							{:else}
								<span class="dir__initials" aria-hidden="true">{initials(person.name)}</span>
							{/if}
						</div>
						<div class={['dir__words', so_o?.words]}>
							{#if has(person.name)}
								<svelte:element this={itemHeading} class={['dir__name', so_o?.name]}>
									{#if person.link?.href}
										<SoLink link={person.link} appearance="plain" card="span" class="dir__link" data-so-text={so_text?.('people.name', person.id)}>{person.name}</SoLink>
									{:else}<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>{/if}
								</svelte:element>
							{/if}
							{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['dir__role', so_o?.role]}>{person.role}</p>{/if}
							{#if has(person.focus)}<p data-so-text={so_text?.('people.focus', person.id)} class={['dir__focus', so_o?.focus]}>{person.focus}</p>{/if}
							{#if listAreas && areasOf(person).length}
								<p class="dir__areas" data-so-text={so_text?.('people.areas', person.id)}>{areasOf(person).join(', ')}</p>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.dir {
		align-content: center;
		--dir-ground: var(--so-color-background);
		--dir-mat: var(--so-color-surface-alt);
		--dir-quiet: var(--so-color-muted);
		--dir-mark: var(--so-color-brand);
		--dir-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
		background-color: var(--dir-ground);
		color: var(--so-color-text);
	}
	.dir:where([hidden]) {
		display: none;
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	.dir--tone-muted {
		--dir-rule: color-mix(in srgb, currentColor 22%, transparent);
		--dir-ground: var(--so-color-surface-alt);
		--dir-mat: var(--so-color-background);
	}
	.dir--tone-inverse {
		--dir-ground: var(--so-color-inverse);
		--dir-mat: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		--dir-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--dir-mark: var(--so-color-on-inverse);
		--dir-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		color: var(--so-color-on-inverse);
	}
	.dir__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.dir__intro {
		max-width: var(--so-container-reading);
		margin-block-end: var(--so-space-xl);
	}
	.dir__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--dir-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.dir__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.dir__lead {
		margin-block-start: var(--so-space-md);
		color: var(--dir-quiet);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	.dir__lead:where(:first-child) {
		margin-block-start: 0;
	}

	/* The filter: a ruled row of areas, the chosen one underlined in the brand colour; a select on phones. */
	.dir__filter {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-end: var(--so-space-xl);
		padding-block: var(--so-space-sm);
		border-block: 1px solid var(--dir-rule);
	}
	.dir__filter-label {
		color: var(--dir-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.dir__segments {
		display: none;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}
	.dir__segment {
		position: relative;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-small-size);
		cursor: pointer;
	}
	.dir__segment:where(:disabled) {
		cursor: default;
	}
	.dir__segment:where([aria-pressed='true']) {
		color: var(--dir-mark);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}
	@media (hover: hover) {
		.dir__segment:where(:not(:disabled, [aria-pressed='true']):hover) {
			color: var(--dir-mark);
		}
	}
	/* On a phone the choice has a row to itself, so a long area reads whole; its label and the count share the one above. */
	.dir__select-wrap {
		flex: 1 0 100%;
		order: 1;
	}
	.dir__select {
		width: 100%;
		min-height: 2.75rem;
		padding-inline: var(--so-space-sm);
		border: 1px solid var(--dir-quiet);
		border-radius: var(--so-radius-sm);
		background-color: var(--dir-ground);
		color: inherit;
		font: inherit;
	}
	/* The filter's select draws its own small chevron, inset from the end edge, as the enquiry form's does. */
	.dir__select {
		appearance: none;
		padding-inline-end: calc(var(--so-space-sm) * 2 + 0.75rem);
		background-image:
			linear-gradient(45deg, transparent 50%, currentColor 50%),
			linear-gradient(135deg, currentColor 50%, transparent 50%);
		background-position:
			calc(100% - var(--so-space-sm) - 0.375rem) 50%,
			calc(100% - var(--so-space-sm)) 50%;
		background-size: 0.375rem 0.375rem;
		background-repeat: no-repeat;
	}
	.dir__select:where(:dir(rtl)) {
		background-position:
			var(--so-space-sm) 50%,
			calc(var(--so-space-sm) + 0.375rem) 50%;
	}
	@media (forced-colors: active) {
		.dir__select {
			appearance: auto;
			background-image: none;
			padding-inline-end: var(--so-space-sm);
		}
	}
	.dir__count {
		color: var(--dir-quiet);
		margin-inline-start: auto;
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 768px) {
		.dir__segments:where(:not(.dir__filter--menu *)) {
			display: flex;
		}
		.dir__select-wrap:where(:not(.dir__filter--menu *)) {
			display: none;
		}
		:where(.dir__filter--menu) .dir__select-wrap {
			flex: 0 1 22rem;
			order: 0;
			min-width: 0;
		}
	}

	/* The people: portraits on a linen mat, names in the serif under each. */
	.dir__people {
		display: grid;
		/* Two across from the phone up (a filtered list stays on screen), three from desktop, like the principals. */
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.dir__person {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--so-space-md);
	}
	.dir__person:where([hidden]) {
		display: none;
	}
	.dir__portrait {
		position: relative;
		container-type: inline-size;
		width: 100%;
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
		background-color: var(--dir-mat);
	}
	:where(.dir__portrait) :global(.dir__image) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 20%;
	}
	.dir__initials {
		color: var(--dir-quiet);
		font-family: var(--so-font-display);
		font-size: min(var(--so-text-stat-size), 38cqi);
		line-height: 1;
	}
	.dir__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
	}
	/* A linked name closes on an arrow in the action colour, as the principals' names do, so a phone visitor sees it
	   leads to the person's page; focus rings the whole entry, which the link covers. */
	:where(.dir__name) :global(.dir__link) {
		--dir-inset: max(0px, (2.75rem - 1lh) / 2);
		display: inline-block;
		vertical-align: top;
		min-width: 2.75rem;
		max-width: 100%;
		min-height: 2.75rem;
		margin-block: calc(-1 * var(--dir-inset));
		padding-block: var(--dir-inset);
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	:where(.dir__name) :global(.dir__link::after) {
		content: '\00a0\2192';
		content: '\00a0\2192' / '';
		display: inline-block;
		color: var(--dir-mark);
		font-family: var(--so-text-small-family);
		font-size: 0.8em;
		text-decoration: none;
	}
	:where(.dir__name:dir(rtl)) :global(.dir__link::after) {
		content: '\00a0\2190';
		content: '\00a0\2190' / '';
	}
	:where(.dir__name) :global(.dir__link:where(:focus-visible)) {
		outline: none;
	}
	.dir__person:where(:has(:global(:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
		border-radius: var(--so-radius-sm);
	}
	/* The name's link covers the whole entry, portrait included, as the card's hover promises. */
	:where(.dir__name) :global(.dir__link::before) {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.dir__person:hover) :global(.dir__link) {
			color: var(--dir-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 4px;
		}
	}
	.dir__role {
		margin-block-start: var(--so-space-xs);
		color: var(--dir-mark);
		font-size: var(--so-text-small-size);
	}
	.dir__focus {
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.dir__areas {
		margin-block-start: var(--so-space-sm);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--dir-rule);
		color: var(--dir-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* Plates: an ink rule over the list, a hairline under each entry, and in each a small 4:5 plate beside the words. */
	.dir__people:where(.dir__people--plates) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		border-block-start: 1px solid currentColor;
	}
	:where(.dir__people--plates) .dir__person {
		grid-template-columns: 5rem minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--dir-rule);
	}
	:where(.dir__people--bare) .dir__person {
		grid-template-columns: 4rem minmax(0, 1fr);
	}
	/* The initials in the serif at heading size, the plate edged with a hairline so it holds its shape on a ground
	   the mat is close to. */
	:where(.dir__people--plates) .dir__portrait {
		outline: 1px solid var(--dir-rule);
		outline-offset: -1px;
	}
	:where(.dir__people--plates) .dir__initials {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.dir__people--plates) .dir__areas {
		margin-block-start: var(--so-space-xs);
		padding-block-start: 0;
		border-block-start: 0;
	}
	@media (min-width: 768px) {
		.dir__people:where(.dir__people--plates) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.dir__people--plates) .dir__person {
			grid-template-columns: 5.5rem minmax(0, 1fr);
			padding-block: var(--so-space-lg);
		}
	}
	@media (min-width: 1024px) {
		.dir__people {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Four stand four across rather than three over one; four plates stay two by two. */
		.dir__people:where(.dir__people--four:not(.dir__people--plates)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.dir__people:where(.dir__people--four.dir__people--plates) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Portraits side by side: the words fill the row's height and each person's areas sit on its foot, so their
	   hairlines run level across the row when one name or focus line takes more lines than its neighbours'. */
	@media (min-width: 560px) {
		:where(.dir__people:not(.dir__people--plates)) .dir__person {
			grid-template-rows: auto 1fr;
		}
		:where(.dir__people:not(.dir__people--plates)) .dir__words {
			display: flex;
			flex-direction: column;
		}
		:where(.dir__people:not(.dir__people--plates)) .dir__areas {
			margin-block-start: auto;
		}
		:where(.dir__people:not(.dir__people--plates) .dir__words) > :global(:has(+ .dir__areas)) {
			padding-block-end: var(--so-space-sm);
		}
	}
	/* On a narrow phone two portraits a row leave each name a few words a line: each person becomes a row instead, a
	   small portrait beside the words, as the plates are. */
	@media (max-width: 559.98px) {
		.dir__people:where(:not(.dir__people--plates)) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: 0;
			border-block-start: 1px solid currentColor;
		}
		:where(.dir__people:not(.dir__people--plates)) .dir__person {
			grid-template-columns: 6rem minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-md);
			padding-block: var(--so-space-md);
			border-block-end: 1px solid var(--dir-rule);
		}
		:where(.dir__people:not(.dir__people--plates)) .dir__areas {
			margin-block-start: var(--so-space-xs);
			padding-block-start: 0;
			border-block-start: 0;
		}
	}

	/* Together: one unbroken picture of the firm the width of the page, names under each person. Nobody leaves when an
	   area is chosen: those who do other work stand back. */
	.dir__people:where(.dir--together .dir__people) {
		gap: 0;
		margin-inline: calc(50% - 50vw);
		border-block-start: 0;
	}
	.dir__person:where(.dir--together .dir__person) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		padding-block: 0;
		border-block-end: 0;
	}
	.dir__portrait:where(.dir--together .dir__portrait) {
		border-radius: 0;
	}
	:where(.dir--together .dir__person) :global(.dir__image) {
		transition: opacity 200ms ease, filter 200ms ease;
	}
	:where(.dir--together .dir__person--quiet) :global(.dir__image) {
		opacity: 0.28;
		filter: grayscale(1);
	}
	.dir__words:where(.dir--together .dir__words) {
		padding-block: var(--so-space-sm) var(--so-space-xl);
		padding-inline: var(--so-container-gutter) var(--so-space-sm);
	}
	.dir__words:where(.dir--together .dir__person--quiet .dir__words) {
		color: var(--dir-quiet);
	}
	/* The portraits touch, so the ring is drawn inside the entry, over its own portrait and never under a neighbour's. */
	.dir__person:where(.dir--together .dir__person:has(:global(:focus-visible))) {
		outline: none;
	}
	:where(.dir--together .dir__name) :global(.dir__link:where(:focus-visible)::before) {
		outline: 3px solid var(--so-color-focus);
		outline-offset: -3px;
		box-shadow: inset 0 0 0 5px var(--so-color-background);
	}
	@media (prefers-reduced-motion: reduce) {
		:where(.dir--together .dir__person) :global(.dir__image) {
			transition: none;
		}
	}
	@media (max-width: 559.98px) {
		/* On a phone the picture stands on its side: the portraits touch down the page's edge, and each person has the
		   rest of the line, so no name is broken and no words are squeezed under half a screen. */
		.dir__people:where(.dir--together .dir__people) {
			grid-template-columns: minmax(0, 1fr);
		}
		.dir__person:where(.dir--together .dir__person) {
			grid-template-columns: 40% minmax(0, 1fr);
			align-items: stretch;
		}
		.dir__portrait:where(.dir--together .dir__portrait) {
			aspect-ratio: 1;
			height: 100%;
			width: 100%;
		}
		.dir__words:where(.dir--together .dir__words) {
			align-self: center;
			padding-block: var(--so-space-sm);
			padding-inline: var(--so-space-md) var(--so-container-gutter);
		}
		/* The choice of area on one line with its name, close over the faces it picks out. */
		.dir__filter:where(.dir--together .dir__filter) {
			flex-wrap: nowrap;
			gap: var(--so-space-md);
			margin-block-end: var(--so-space-md);
			padding-block: 0;
			border-block: 0;
		}
		.dir__filter-label:where(.dir--together .dir__filter-label) {
			flex: none;
			max-width: 45%;
		}
		.dir__select-wrap:where(.dir--together .dir__select-wrap) {
			flex: 1 1 0;
			order: 0;
			min-width: 0;
		}
		.dir__count:where(.dir--together .dir__count) {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}
	@media (min-width: 1024px) {
		.dir__people:where(.dir--together .dir__people) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.dir__words:where(.dir--together .dir__words) {
			padding-block: var(--so-space-md) var(--so-space-2xl);
			padding-inline: var(--so-container-gutter) var(--so-space-lg);
		}
	}

	/* A practice of one. With no one else to filter for, set the portrait next to the introduction. */
	@media (min-width: 768px) {
		.dir__inner--one:where(:has(.dir__intro)) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.dir__inner--one) .dir__people {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.dir__inner--one .dir__people:not(.dir__people--plates)) .dir__person {
			grid-template-columns: minmax(0, 4fr) minmax(0, 5fr);
			grid-template-rows: auto;
			column-gap: var(--so-space-xl);
		}
		:where(.dir__inner--one .dir__people:not(.dir__people--plates)) .dir__words {
			display: block;
		}
	}

	/* At a table: its edge is drawn, and each portrait sits across that edge as a person does, names on the outside. */
	.dir--table {
		padding-block: var(--so-space-lg) var(--so-space-section);
	}
	.dir__table {
		--dir-seat: min(41vw, 10.5rem);
		/* How far the table's edge stops short of a portrait: on a phone, far enough that none shows between two. */
		--dir-clear: var(--so-space-md);
		--dir-lap: calc(var(--dir-seat) * 0.42);
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto minmax(15rem, auto) auto;
	}
	.dir__seats {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		gap: var(--so-space-lg) var(--so-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.dir__seats:where(.dir__seats--far) {
		grid-row: 1;
		align-items: flex-end;
		margin-block-end: calc(-1 * var(--dir-lap));
	}
	.dir__seats:where(.dir__seats--near) {
		grid-row: 3;
		align-items: flex-start;
		margin-block-start: calc(-1 * var(--dir-lap));
	}
	.dir__seat {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		width: var(--dir-seat);
		max-width: 100%;
		text-align: center;
	}
	.dir__portrait:where(.dir__seat .dir__portrait) {
		aspect-ratio: 1;
		box-shadow: 0 0 0 var(--dir-clear) var(--dir-ground);
	}
	/* Two to a side on a phone leave a name one line, without its arrow: the whole seat is the link. */
	@media (max-width: 767.98px) {
		:where(.dir__seat .dir__name) :global(.dir__link::after) {
			content: none;
		}
	}
	.dir__card:where(.dir__seats--far .dir__card) {
		order: -1;
	}
	.dir__role:where(.dir__seat .dir__role) {
		margin-block-start: var(--so-space-2xs);
	}
	.dir__seat:where(:has(:global(:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-xs);
	}
	@media (hover: hover) {
		:where(.dir__seat:hover) :global(.dir__link) {
			color: var(--dir-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 4px;
		}
	}
	.dir__top {
		grid-row: 2;
		display: grid;
		align-content: center;
		justify-items: center;
		padding-block: calc(var(--dir-lap) + var(--so-space-xl));
		padding-inline: var(--so-space-lg);
		border: 1px solid var(--dir-mark);
		border-radius: var(--so-radius-pill);
		text-align: center;
	}
	.dir__heading:where(.dir__top .dir__heading) {
		max-width: 14em;
		text-wrap: balance;
	}
	.dir__lead:where(.dir__top .dir__lead) {
		max-width: 26em;
		margin-block-start: var(--so-space-sm);
		text-wrap: balance;
	}
	@media (min-width: 768px) {
		:where(.dir--table) .dir__inner {
			container-type: inline-size;
		}
		.dir__table {
			--dir-seat: min(13rem, calc((92cqi - 2 * var(--so-space-sm)) / 3));
			--dir-clear: var(--so-space-xs);
		}
		.dir__table:where(:has(.dir__seat:nth-child(4))) {
			--dir-seat: min(13rem, calc((92cqi - 3 * var(--so-space-sm)) / 4));
		}
		.dir__seats {
			padding-inline: 4%;
		}
		.dir__heading:where(.dir__top .dir__heading) {
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
		}
	}

	/* By area: what the visitor needs, large; who does it, beside it. */
	.dir__areas-list,
	.dir__faces {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.dir__areas-list {
		gap: var(--so-space-2xl);
	}
	.dir__area {
		display: grid;
		gap: var(--so-space-md);
	}
	.dir__area-name {
		color: var(--dir-mark);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.dir__faces {
		gap: var(--so-space-sm);
	}
	.dir__face {
		position: relative;
		display: grid;
		grid-template-columns: 4.5rem minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-md);
	}
	.dir__face:where(:has(:global(:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	@media (min-width: 768px) {
		.dir__areas-list {
			gap: var(--so-space-2xl);
		}
		.dir__area {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.dir__face {
			grid-template-columns: 7rem minmax(0, 1fr);
		}
		.dir__area-name {
			margin-block-start: -0.12em;
			font-size: calc(var(--so-text-display-size) * 1.3);
		}
		.dir__faces:where(.dir__area--rest .dir__faces) {
			grid-column: 2;
		}
	}

	/* Whoever names no area stands under a rule of their own, so they do not read as the last area's. */
	.dir__area--rest {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--dir-rule);
	}
</style>
