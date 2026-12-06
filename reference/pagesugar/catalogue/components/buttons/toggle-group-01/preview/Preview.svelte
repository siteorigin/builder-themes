<script lang="ts">
	import { createRawSnippet, type Component, type Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: ToggleGroup, fixture }: Props = $props();

	type FixtureItem = { value: string; label: string; glyph?: string; disabled?: boolean };

	const uid = $props.id();
	const id = $derived(fixture.id);
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(id === 'rtl');

	/* JSON cannot hold a snippet, so each fixture item names a glyph and the scene draws it. */
	const GLYPHS: Record<string, string> = {
		'align-left': 'M2.75 3.5h10.5M2.75 6.5h7M2.75 9.5h10.5M2.75 12.5h7',
		'align-start': 'M2.75 3.5h10.5M2.75 6.5h7M2.75 9.5h10.5M2.75 12.5h7',
		'align-center': 'M2.75 3.5h10.5M4.5 6.5h7M2.75 9.5h10.5M4.5 12.5h7',
		'align-right': 'M2.75 3.5h10.5M6.25 6.5h7M2.75 9.5h10.5M6.25 12.5h7',
		'align-end': 'M2.75 3.5h10.5M6.25 6.5h7M2.75 9.5h10.5M6.25 12.5h7',
		'align-justify': 'M2.75 3.5h10.5M2.75 6.5h10.5M2.75 9.5h10.5M2.75 12.5h10.5',
		bold: 'M4.75 3h4a2.5 2.5 0 0 1 0 5h-4zM4.75 8h4.75a2.5 2.5 0 0 1 0 5H4.75z',
		italic: 'M10 3H6.5M9.5 13H6M9 3 7 13',
		underline: 'M4.75 2.75v4.5a3.25 3.25 0 0 0 6.5 0v-4.5M3.75 13.25h8.5',
		strike:
			'M2.75 8h10.5M10.75 4.5C10.25 3.5 9.25 3 8 3 6.25 3 5 3.9 5 5.25M5.5 11c.5 1.25 1.5 2 2.75 2 1.75 0 2.75-.9 2.75-2.25',
		list: 'M6 4h7.25M6 8h7.25M6 12h7.25M2.75 4h.5M2.75 8h.5M2.75 12h.5',
		grid: 'M2.75 2.75h4v4h-4zM9.25 2.75h4v4h-4zM2.75 9.25h4v4h-4zM9.25 9.25h4v4h-4z',
		map: 'M6 3 2.75 4.25v9L6 12l4 1.25 3.25-1.25v-9L10 4.25 6 3ZM6 3v9M10 4.25v9',
		board: 'M2.75 3.25h10.5v9.5H2.75zM6.25 3.25v9.5M9.75 3.25v9.5',
		timeline: 'M2.75 4h6M5 8h7M7.25 12h6',
		calendar: 'M3.25 4.25h9.5v9h-9.5zM3.25 7h9.5M5.75 2.75v2.5M10.25 2.75v2.5'
	};
	/* Start and end glyphs follow the writing direction. */
	const MIRRORED = new Set(['align-start', 'align-end']);

	const toItems = (list: FixtureItem[]) =>
		list.map(({ glyph, ...item }) => ({
			...item,
			icon: glyph ? glyphSnippet(glyph) : undefined
		}));

	/* Raw markup carries no scoped class, so the size and the mirror are inline. */
	function glyphSnippet(name: string): Snippet {
		const flip = MIRRORED.has(name) && rtl ? ' style="scale:-1 1"' : '';
		return createRawSnippet(() => ({
			render: () =>
				`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"${flip}><path d="${GLYPHS[name]}" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`
		}));
	}

	const p = $derived({
		...fixture.props,
		items: toItems((fixture.props.items as FixtureItem[]) ?? [])
	});

	/* The scene owns the value so the preview responds to clicks and keys. */
	let value = $state<string | string[] | undefined>(undefined);
	let companion = $state<string | string[] | undefined>(undefined);
	$effect.pre(() => {
		value = fixture.props.value as string | string[] | undefined;
		companion =
			id === 'multiple' ? 'center' : id === 'group-disabled' ? 'left' : ['bold', 'italic'];
	});

	const STYLES: FixtureItem[] = [
		{ value: 'bold', label: 'Bold', glyph: 'bold' },
		{ value: 'italic', label: 'Italic', glyph: 'italic' },
		{ value: 'underline', label: 'Underline', glyph: 'underline' },
		{ value: 'strike', label: 'Strikethrough', glyph: 'strike' }
	];
	const STYLES_AR: FixtureItem[] = [
		{ value: 'bold', label: 'غامق', glyph: 'bold' },
		{ value: 'italic', label: 'مائل', glyph: 'italic' },
		{ value: 'underline', label: 'تسطير', glyph: 'underline' },
		{ value: 'strike', label: 'يتوسطه خط', glyph: 'strike' }
	];
	const ALIGN: FixtureItem[] = [
		{ value: 'left', label: 'Align left', glyph: 'align-left' },
		{ value: 'center', label: 'Align centre', glyph: 'align-center' },
		{ value: 'right', label: 'Align right', glyph: 'align-right' },
		{ value: 'justify', label: 'Justify', glyph: 'align-justify' }
	];

	/* Editor scenes: which group is the fixture and which one the scene adds beside it. */
	const editor = $derived(['default', 'multiple', 'rtl', 'group-disabled'].includes(id));
	const fixtureIsStyles = $derived(id === 'multiple' || id === 'group-disabled');
	const align = $derived(String((fixtureIsStyles ? companion : value) ?? 'left'));
	const styles = $derived<string[]>(
		((fixtureIsStyles ? value : companion) as string[] | undefined) ?? []
	);
	const companionProps = $derived(
		fixtureIsStyles
			? {
					type: 'single',
					label: 'Text alignment',
					iconOnly: true,
					disabled: id === 'group-disabled',
					items: toItems(ALIGN)
				}
			: {
					type: 'multiple',
					label: rtl ? 'نمط النص' : 'Text style',
					iconOnly: true,
					items: toItems(rtl ? STYLES_AR : STYLES)
				}
	);
	const TEXT_ALIGN: Record<string, string> = {
		left: 'left',
		right: 'right',
		center: 'center',
		justify: 'justify',
		start: 'start',
		end: 'end'
	};

	/* The bounded paragraph moves with its alignment, so centred text centres in the card. */
	const PLACE: Record<string, string> = { center: 'auto', right: 'auto 0', end: 'auto 0' };

	type Bake = { name: string; price: string; tags: string[] };
	const BAKES: Bake[] = [
		{
			name: 'Country sourdough',
			price: '$9.50',
			tags: ['sourdough', 'vegan', 'nut-free', 'savoury']
		},
		{ name: 'Seeded rye', price: '$8.00', tags: ['rye', 'seeded', 'vegan', 'nut-free', 'savoury'] },
		{ name: 'Cardamom bun', price: '$4.50', tags: ['sweet', 'nut-free'] },
		{
			name: 'Gluten-free seeded loaf',
			price: '$11.00',
			tags: ['gluten-free', 'seeded', 'vegan', 'nut-free']
		},
		{ name: 'Walnut and fig loaf', price: '$10.50', tags: ['sweet', 'vegan'] },
		{ name: 'Cheese and onion scone', price: '$4.00', tags: ['savoury', 'nut-free'] }
	];
	const chosen = $derived<string[]>(Array.isArray(value) ? value : []);
	const bakes = $derived(BAKES.filter((b) => chosen.every((tag) => b.tags.includes(tag))));
	const allLabels = $derived((fixture.props.items as FixtureItem[]).map((i) => i.label));
	const chosenLabels = $derived(
		(fixture.props.items as FixtureItem[])
			.filter((i) => chosen.includes(i.value))
			.map((i) => i.label)
	);

	const PRACTICES = [
		{ name: 'Harbour Street', area: 'City centre', hours: 'Open until 7 pm' },
		{ name: 'Northfield', area: 'Northfield Road', hours: 'Open until 5:30 pm' },
		{ name: 'Westbank', area: 'Riverside', hours: 'Closed today' }
	];

	type Initiative = { name: string; status: string; label: string; due: string };
	const INITIATIVES: Initiative[] = [
		{
			name: 'Guest access for client reviews',
			status: 'in-progress',
			label: 'In progress',
			due: '14 Nov'
		},
		{ name: 'Calendar sync', status: 'planned', label: 'Planned', due: '5 Dec' },
		{ name: 'Board templates', status: 'planned', label: 'Planned', due: '19 Dec' },
		{ name: 'CSV export', status: 'shipped', label: 'Shipped', due: '30 Sep' }
	];
	const initiatives = $derived(INITIATIVES.filter((i) => !value || i.status === value));

	const SESSIONS: Record<string, string> = {
		'weekday-early': 'Monday to Friday · 6:00 to 8:00 am · 6 lanes · $5.20',
		family: 'Saturday · 10:00 am to 12:30 pm · Floats and the shallow end · $12 per family',
		lessons: 'Tuesday · 7:30 pm · 8 weeks · Groups of 6 · $96',
		sunday: 'Sunday · 1:00 to 5:00 pm · Whole pool · $5.20'
	};
</script>

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if editor}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head">
				<p class="eyebrow">{rtl ? 'ملخص المبادرة' : 'Initiative brief'}</p>
				<h2 class="title" id="{uid}-title">
					{rtl ? 'وصول الضيوف لمراجعات العملاء' : 'Guest access for client reviews'}
				</h2>
				{#if id === 'group-disabled'}
					<p class="meta">View only · Ask the Platform team for edit access</p>
				{/if}
			</header>
			<div class="toolbar">
				{#if fixtureIsStyles}
					<ToggleGroup {...p} bind:value />
					<span class="toolbar__rule" aria-hidden="true"></span>
					<ToggleGroup {...companionProps} bind:value={companion} />
				{:else}
					<ToggleGroup {...companionProps} bind:value={companion} />
					<span class="toolbar__rule" aria-hidden="true"></span>
					<ToggleGroup {...p} bind:value />
				{/if}
			</div>
			<div class="doc">
				<p
					class="doc__text"
					style:text-align={TEXT_ALIGN[align] ?? 'start'}
					style:margin-inline={PLACE[align] ?? '0'}
				>
					{#if rtl}
						يمكن للضيوف التعليق على البطاقات والمخططات الزمنية، <span
							class={['doc__selection', ...styles.map((s) => `is-${s}`)]}
							>ولا يرون الفوترة أو اللوحات الأخرى أبدًا</span
						>. يصدر في ١٤ نوفمبر لكل خطط Team وBusiness.
					{:else}
						Guests can comment on cards and timelines but <span
							class={['doc__selection', ...styles.map((s) => `is-${s}`)]}
							>never see billing or other boards</span
						>. Ships on 14 November for every Team and Business plan, and each guest is free.
					{/if}
				</p>
			</div>
		</section>
	{:else if id === 'labelled'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head card__head--split">
				<div>
					<p class="eyebrow">Harbour Street Dental</p>
					<h2 class="title" id="{uid}-title">Find a practice</h2>
					<p class="meta">Three practices · Same-day emergency appointments at each</p>
				</div>
				<ToggleGroup {...p} bind:value />
			</header>
			<!-- Every view shares one grid cell, so switching never changes the card's height. -->
			<div class="stack">
				{#each ['list', 'grid', 'map'] as view (view)}
					{@const shown = (value ?? 'list') === view}
					<div class="stack__layer" class:stack__layer--hidden={!shown} inert={!shown}>
						{#if view === 'map'}
							<div class="map" aria-label="Map of practices" role="img">
								<span class="pin" style="inset-inline-start: 22%; top: 30%"></span>
								<span class="pin" style="inset-inline-start: 58%; top: 18%"></span>
								<span class="pin" style="inset-inline-start: 70%; top: 62%"></span>
							</div>
						{:else}
							<ul class={['places', view === 'grid' && 'places--grid']}>
								{#each PRACTICES as place (place.name)}
									<li class="place">
										<span class="place__name">{place.name}</span>
										<span class="place__meta">{place.area} · {place.hours}</span>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				{/each}
			</div>
		</section>
	{:else if id === 'disabled-item'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head card__head--split">
				<div>
					<h2 class="title" id="{uid}-title">Q4 roadmap</h2>
					<p class="meta">18 initiatives · 5 Oct to 27 Dec 2026</p>
				</div>
				<ToggleGroup {...p} bind:value />
			</header>
			<p class="note">Connect a calendar in Settings to use Calendar view.</p>
		</section>
	{:else if id === 'many-items'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head">
				<p class="eyebrow">Mill Lane Bakery</p>
				<h2 class="title" id="{uid}-title">This week's bake</h2>
				<p class="meta">Collect Saturday 10 October, 8 to 10 am</p>
			</header>
			<div class="pad">
				<ToggleGroup {...p} bind:value />
			</div>
			<!-- The longest summary sits invisibly beneath the live one, holding its height. -->
			<div class="stack">
				<p class="note stack__layer stack__layer--hidden" aria-hidden="true">
					{BAKES.length} of {BAKES.length} bakes · {allLabels.join(' and ')}
				</p>
				<p class="note stack__layer" aria-live="polite">
					{bakes.length} of {BAKES.length} bakes{chosenLabels.length
						? ` · ${chosenLabels.join(' and ')}`
						: ''}
				</p>
			</div>
			<!-- Room for every bake, so filtering never changes the card's height. -->
			<ul class="places places--reserve">
				{#each bakes as bake (bake.name)}
					<li class="place place--row">
						<span class="place__name">{bake.name}</span>
						<span class="place__meta num">{bake.price}</span>
					</li>
				{:else}
					<li class="place">No bake is all of these this week. Remove a filter to see more.</li>
				{/each}
			</ul>
		</section>
	{:else if id === 'none-selected'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head card__head--split">
				<div>
					<h2 class="title" id="{uid}-title">Q4 initiatives</h2>
					<p class="meta">{value ? `${initiatives.length} of 4` : 'All 4'} shown</p>
				</div>
				<ToggleGroup {...p} bind:value />
			</header>
			<!-- The full list sits invisibly beneath the filtered one, holding the card's height. -->
			<div class="stack">
				{#each [INITIATIVES, initiatives] as list, layer (layer)}
					<ul
						class="places stack__layer"
						class:stack__layer--hidden={layer === 0}
						inert={layer === 0}
					>
						{#each list as it (it.name)}
							<li class="place place--row">
								<span class="place__name">{it.name}</span>
								<span class="place__meta">{it.label} · <span class="num">{it.due}</span></span>
							</li>
						{/each}
					</ul>
				{/each}
			</div>
		</section>
	{:else if id === 'long-content'}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head">
				<p class="eyebrow">Riverside Community Pool</p>
				<h2 class="title" id="{uid}-title">Book a session</h2>
			</header>
			<div class="pad">
				<ToggleGroup {...p} bind:value />
			</div>
			<p class="note">{SESSIONS[String(value)] ?? 'Choose a session to see times and prices.'}</p>
		</section>
	{:else}
		<section class="card" aria-labelledby="{uid}-title">
			<header class="card__head card__head--split">
				<div>
					<h2 class="title" id="{uid}-title">Q4 roadmap</h2>
					<p class="meta">Timeline · 5 Oct to 27 Dec 2026</p>
				</div>
				<ToggleGroup {...p} bind:value />
			</header>
			{#if id === 'empty'}
				<p class="note">No views are available until the roadmap loads.</p>
			{/if}
		</section>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 40rem;
		color: #18181b;
		font-size: 14px;
		line-height: 1.5;
	}

	.card {
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.card__head {
		padding: 24px 24px 16px;
	}
	.card__head--split {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.eyebrow {
		margin: 0 0 8px;
		font-size: 11px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
		text-wrap: balance;
	}
	.meta {
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 1.35;
		color: #71717a;
		text-wrap: pretty;
	}
	.stage[dir='rtl'] .eyebrow,
	.stage[dir='rtl'] .title {
		letter-spacing: 0;
		text-transform: none;
	}
	.num {
		font-variant-numeric: tabular-nums;
	}

	.toolbar {
		container-type: inline-size;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
		padding: 8px 24px;
		border-block: 1px solid rgb(0 0 0 / 0.06);
		background: #fafafa;
	}
	.toolbar__rule {
		width: 1px;
		height: 20px;
		background: rgb(0 0 0 / 0.1);
	}
	/* Once the groups stack, the rule would separate nothing. */
	@container (width < 23rem) {
		.toolbar__rule {
			display: none;
		}
	}
	.stack {
		display: grid;
	}
	.stack__layer {
		grid-area: 1 / 1;
		min-width: 0;
	}
	.stack__layer--hidden {
		visibility: hidden;
	}
	.places--reserve {
		min-height: 292px;
	}

	.doc {
		padding: 24px;
	}
	.doc__text {
		margin: 0;
		max-width: 32em;
		font-size: 16px;
		line-height: 1.6;
		color: #18181b;
		text-wrap: pretty;
	}
	.doc__selection {
		border-radius: 2px;
		background: #e4e4e7;
		box-shadow: 0 0 0 1px #e4e4e7;
	}
	.is-bold {
		font-weight: 600;
	}
	.is-italic {
		font-style: italic;
	}
	.is-underline {
		text-decoration: underline;
	}
	.is-strike {
		text-decoration: line-through;
	}
	.is-underline.is-strike {
		text-decoration: underline line-through;
	}

	.pad {
		padding: 0 24px;
	}
	.note {
		margin: 0;
		padding: 16px 24px 24px;
		font-size: 13px;
		color: #52525b;
	}

	.places {
		margin: 0;
		padding: 0 24px 16px;
		list-style: none;
	}
	.places--grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
		gap: 8px;
		padding-bottom: 24px;
	}
	.place {
		display: flex;
		flex-direction: column;
		padding: 12px 0;
		border-top: 1px solid rgb(0 0 0 / 0.06);
	}
	.places--grid .place {
		padding: 12px;
		border: 0;
		border-radius: 8px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.place--row {
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
	}
	.place__name {
		font-weight: 500;
	}
	.place__meta {
		color: #71717a;
	}

	.map {
		position: relative;
		height: 180px;
		margin: 0 24px 24px;
		border-radius: 8px;
		background:
			linear-gradient(rgb(0 0 0 / 0.04) 1px, transparent 1px) 0 0 / 24px 24px,
			linear-gradient(90deg, rgb(0 0 0 / 0.04) 1px, transparent 1px) 0 0 / 24px 24px,
			#f4f4f5;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.06);
	}
	.pin {
		position: absolute;
		width: 12px;
		height: 12px;
		border: 2px solid #fff;
		border-radius: 9999px;
		background: #18181b;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.2);
	}
</style>
