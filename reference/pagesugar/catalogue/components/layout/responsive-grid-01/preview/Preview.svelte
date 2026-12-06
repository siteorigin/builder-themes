<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	type Art = 'timeline' | 'board' | 'list' | 'goals';
	/** `board` is the chip count per column in a board schematic, so each board shows its own lanes. */
	type Item = { title: string; body: string; meta: string; art?: Art; board?: number[] };
	type Scene = { title?: string; lede?: string; items: Item[]; caption?: string; dir?: 'rtl' };

	const TEMPLATES: Item[] = [
		{
			title: 'Product roadmap',
			body: 'Quarters across the top, one lane per team. Drag an initiative to move its dates.',
			meta: 'Timeline · 4 lanes',
			art: 'timeline'
		},
		{
			title: 'Sprint board',
			body: 'To do, In progress, Review and Done.',
			meta: 'Board · 4 columns',
			art: 'board',
			board: [3, 2, 2, 1]
		},
		{
			title: 'Launch plan: private beta to general availability',
			body: 'Each step has an owner and a go or no-go date, ending in a checklist for support to sign off.',
			meta: 'Checklist · 18 tasks',
			art: 'list'
		},
		{
			title: 'Quarterly goals',
			body: 'Three objectives, each with key results that fill in as linked work is done.',
			meta: 'Goals · 3 objectives',
			art: 'goals'
		},
		{
			title: 'Bug triage',
			body: 'New reports land in Inbox, with severity and area fields ready to filter.',
			meta: 'Board · 5 columns',
			art: 'board',
			board: [3, 1, 2, 1, 2]
		},
		{
			title: 'Client review',
			body: 'A read-only timeline for guests, who can comment but not edit.',
			meta: 'Timeline · guest access',
			art: 'timeline'
		}
	];

	const CLINIC: Item[] = [
		{
			title: 'Check-up and clean',
			body: 'A 45-minute exam, scale and polish, with X-rays every second visit.',
			meta: '45 min · from $145'
		},
		{
			title: 'Children’s check-up',
			body: 'For under-12s, with a fluoride varnish and time to get used to the chair.',
			meta: '30 min · from $85'
		},
		{
			title: 'Emergency appointment',
			body: 'Same-day slots held each morning for pain, swelling or a broken tooth.',
			meta: 'Call before 10 am'
		},
		{
			title: 'Whitening',
			body: 'Custom trays made from a scan, with gel for two weeks at home.',
			meta: '2 visits · $480'
		},
		{
			title: 'Fillings',
			body: 'Tooth-coloured composite, matched to the shade of the teeth around it.',
			meta: 'From $190'
		},
		{
			title: 'Night guard',
			body: 'A hard acrylic guard for grinding, fitted in one visit and adjusted in a second.',
			meta: '2 visits · $520'
		}
	];

	const BREAD: Item[] = [
		{ title: 'Country sourdough', body: 'Two-day ferment, dark crust.', meta: '$9.50' },
		{ title: 'Seeded rye', body: 'Sunflower, flax and caraway.', meta: '$8.00' },
		{ title: 'Baguette', body: 'Baked at 7 am and again at noon.', meta: '$4.50' },
		{ title: 'Focaccia', body: 'Olive oil, rosemary, sea salt.', meta: '$7.00' },
		{ title: 'Brioche loaf', body: 'Butter and egg, for toast.', meta: '$10.00' },
		{ title: 'Spelt tin', body: 'Wholegrain spelt, soft crumb.', meta: '$8.50' },
		{ title: 'Fruit loaf', body: 'Figs, raisins and orange peel.', meta: '$9.00' },
		{ title: 'Ciabatta', body: 'Open crumb, sold in pairs.', meta: '$6.00' },
		{ title: 'Cinnamon knot', body: 'Cardamom sugar on top.', meta: '$4.00' },
		{ title: 'Croissant', body: 'Laminated with cultured butter.', meta: '$4.20' },
		{ title: 'Pain au chocolat', body: 'Two bars of dark chocolate.', meta: '$4.80' },
		{ title: 'Olive bread', body: 'Kalamata olives, thyme.', meta: '$8.00' }
	];

	const FILES: Item[] = [
		{
			title: 'halcyon-roadmap-export-2026-09-12-final-v4.csv',
			body: 'Exported from Product roadmap by the planning team.',
			meta: '184 KB · 12 Sep 2026'
		},
		{
			title: 'https://status.halcyon.example/incidents/2026-09-03-timeline-sync-delay',
			body: 'Linked from the Bug triage board.',
			meta: 'Link · 3 Sep 2026'
		},
		{
			title: 'Q4-planning-offsite-agenda-and-pre-reads-for-every-team-lead.pdf',
			body: 'Attached to Quarterly goals.',
			meta: '2.4 MB · 18 Sep 2026'
		}
	];

	const ARABIC: Item[] = [
		{
			title: 'خارطة طريق المنتج',
			body: 'الأرباع في الأعلى ومسار لكل فريق. اسحب أي مبادرة لتغيير مواعيدها.',
			meta: 'مخطط زمني · ٤ مسارات',
			art: 'timeline'
		},
		{
			title: 'لوحة الدورة',
			body: 'قوائم «للتنفيذ» و«قيد العمل» و«المراجعة» و«منجز»، مع دورة مدتها أسبوعان.',
			meta: 'لوحة · ٤ أعمدة',
			art: 'board',
			board: [3, 2, 2, 1]
		},
		{
			title: 'خطة الإطلاق',
			body: 'كل خطوة من النسخة التجريبية حتى الإطلاق العام، مع مسؤول وموعد قرار لكل منها.',
			meta: 'قائمة مهام · ١٨ مهمة',
			art: 'list'
		}
	];

	const UNEVEN: Item[] = [
		TEMPLATES[0],
		{
			...TEMPLATES[2],
			body: 'Every step from private beta to general availability: the pricing page, the docs, the support rota, the migration guide and the announcement, each with an owner and a go or no-go date.'
		},
		{ ...TEMPLATES[1], body: 'Four columns and a two-week sprint.' }
	];

	const SCENES: Record<string, Scene> = {
		default: {
			title: 'Start from a template',
			lede: 'Each one opens as a new board, with its lanes, fields and views ready.',
			items: TEMPLATES
		},
		columns: {
			title: 'Treatments and prices',
			lede: 'Harbour Street Dental. Prices are for patients without insurance.',
			items: CLINIC
		},
		'auto-24rem': {
			title: 'Start from a template',
			lede: 'Each one opens as a new board, with its lanes, fields and views ready.',
			items: TEMPLATES.slice(0, 4)
		},
		single: {
			title: 'Start from a template',
			items: TEMPLATES.slice(0, 1),
			caption: 'repeat="fit": a lone item stretches across the row.'
		},
		'single-fill': {
			title: 'Start from a template',
			items: TEMPLATES.slice(0, 1),
			caption: 'repeat="fill": a lone item keeps the width of one column.'
		},
		many: {
			title: 'Today’s bread',
			lede: 'Mill Lane Bakery. Baked from 5 am; what is left at 4 pm goes to the food bank.',
			items: BREAD
		},
		uneven: {
			title: 'Start from a template',
			items: UNEVEN,
			caption: 'No itemRows: items share a height, but their parts do not share lines.'
		},
		'uneven-aligned': {
			title: 'Start from a template',
			items: UNEVEN,
			caption: 'itemRows={4}: titles, descriptions and details sit on shared lines.'
		},
		'long-content': {
			title: 'Recent attachments',
			items: FILES
		},
		rtl: {
			title: 'ابدأ من قالب',
			lede: 'يُفتح كل قالب كلوحة جديدة بمساراتها وحقولها وطرق عرضها جاهزة.',
			items: ARABIC,
			dir: 'rtl'
		},
		empty: { title: 'Recent attachments', items: [] }
	};

	const scene = $derived(SCENES[fixture.id] ?? SCENES.default);
	const itemTag = $derived(fixture.props.as === 'ul' ? 'li' : 'div');
	const stacked = $derived(!fixture.props.itemRows);
	const uid = $props.id();
</script>

{#snippet card(item: Item)}
	<svelte:element
		this={itemTag}
		class={['card', stacked && 'card--stack', item.art && 'card--art']}
	>
		{#if item.art}
			<div class="art art--{item.art}" aria-hidden="true">
				{#if item.art === 'timeline'}
					<span class="bar" style="inset-inline-start: 8%; inline-size: 38%"></span>
					<span class="bar" style="inset-inline-start: 30%; inline-size: 44%"></span>
					<span class="bar bar--accent" style="inset-inline-start: 18%; inline-size: 30%"></span>
					<span class="bar" style="inset-inline-start: 52%; inline-size: 36%"></span>
				{:else if item.art === 'board'}
					{#each item.board ?? [3, 2, 2, 1] as count, i (i)}
						<span class="column">
							{#each Array.from({ length: count }, (_, j) => j) as j (j)}
								<span class="chip"></span>
							{/each}
						</span>
					{/each}
				{:else if item.art === 'list'}
					{#each [74, 58, 66] as width, i (i)}
						<span class="row">
							<span class={['box', i === 0 && 'box--done']}></span>
							<span class="line" style="inline-size: {width}%"></span>
						</span>
					{/each}
				{:else}
					{#each [82, 46, 64] as fill, i (i)}
						<span class="track"><span class="fill" style="inline-size: {fill}%"></span></span>
					{/each}
				{/if}
			</div>
		{/if}
		<h3 class="title">{item.title}</h3>
		<p class="body">{item.body}</p>
		<p class="meta">{item.meta}</p>
	</svelte:element>
{/snippet}

{#snippet header(title?: string, lede?: string, id = `${uid}-title`)}
	{#if title}
		<div class="head">
			<h2 class="heading" {id}>{title}</h2>
			{#if lede}<p class="lede">{lede}</p>{/if}
		</div>
	{/if}
{/snippet}

<div class={['scene', fixture.id === 'sidebar' && 'scene--wide']} dir={scene.dir}>
	{#if fixture.id === 'sidebar'}
		<!-- The same grid twice: one column in the 20rem rail, three in the main column. The rail is
			plain space rather than a panel, so no card sits inside another card. This scene
			deliberately shows a sixth spacing value: the rail's grid keeps the 16 px gap and the main
			grid steps to 24 px, because each measures its own width. -->
		<div class="split">
			<aside class="rail">
				<h2 class="rail-heading" id="{uid}-pinned">Pinned</h2>
				<Subject {...fixture.props} aria-labelledby="{uid}-pinned">
					{#each TEMPLATES.slice(0, 2) as item (item.title)}{@render card(item)}{/each}
				</Subject>
			</aside>
			<div>
				{@render header(
					'All templates',
					'Container mode: each grid counts columns from its own width, not the window’s.',
					`${uid}-all`
				)}
				<Subject {...fixture.props} aria-labelledby="{uid}-all">
					{#each TEMPLATES as item (item.title)}{@render card(item)}{/each}
				</Subject>
			</div>
		</div>
	{:else}
		{@render header(scene.title, scene.lede)}
		{#if scene.items.length}
			<Subject
				{...fixture.props}
				role={fixture.props.as === 'ul' ? undefined : 'group'}
				aria-labelledby={scene.title ? `${uid}-title` : undefined}
			>
				{#each scene.items as item (item.title)}{@render card(item)}{/each}
			</Subject>
		{:else}
			<!-- An empty grid renders nothing useful, so the page shows its own empty state instead. -->
			<p class="empty">Nothing is attached yet. Files and links added to a board appear here.</p>
		{/if}
	{/if}
	{#if scene.caption}<p class="caption">{scene.caption}</p>{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	/*
	 * Spacing inside the scene, per breakpoint: 4, 8, 12, 16 and 32 px on phones; 4, 8, 12, 24 and
	 * 32 px from 640 px, where the medium grid gap also steps to 24. Section padding is excluded.
	 */
	.scene {
		box-sizing: border-box;
		width: 100%;
		max-width: 72rem;
		margin: 0 auto;
		padding: 48px 16px 64px;
		color: #18181b;
	}
	/* Wide enough that the main column crosses 48rem and shows three columns at 1280 px. */
	.scene--wide {
		max-width: 80rem;
	}
	@media (min-width: 640px) {
		.scene {
			padding: 64px 24px 80px;
		}
	}
	@media (min-width: 1024px) {
		.scene {
			padding-inline: 32px;
		}
	}
	.head {
		margin-block-end: 32px;
		max-width: 42rem;
	}
	.heading {
		margin: 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
		margin: 12px 0 0;
		font-size: 16px;
		line-height: 1.5;
		letter-spacing: -0.011em;
		color: #52525b;
		text-wrap: pretty;
		max-inline-size: 32rem;
	}
	.card {
		box-sizing: border-box;
		margin: 0;
		padding: 16px;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
		overflow: hidden;
		row-gap: 8px;
	}
	.card--art {
		padding-block-start: 0;
	}
	.card--stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	/* The details line sits at the foot when items share a height but not rows. */
	.card--stack .meta {
		align-self: stretch;
		margin-block-start: auto;
		padding-block-start: 4px;
	}
	.title {
		margin: 0;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.body {
		margin: 0;
		max-inline-size: 28rem;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.meta {
		margin: 0;
		align-self: end;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
		font-variant-numeric: tabular-nums;
	}
	.scene[dir='rtl'] .heading,
	.scene[dir='rtl'] .lede,
	.scene[dir='rtl'] .title {
		letter-spacing: 0;
	}

	/* A flush schematic of the template, drawn in the neutral ramp: a framed product surface. */
	.art {
		position: relative;
		box-sizing: border-box;
		height: 96px;
		margin: 0 -16px 12px;
		padding: 0 16px;
		background: #fafafa;
		box-shadow: inset 0 -1px 0 rgb(0 0 0 / 0.08);
	}
	.art--timeline .bar {
		position: absolute;
		height: 8px;
		border-radius: 4px;
		background: #d4d4d8;
	}
	.art--timeline .bar:nth-child(1) {
		top: 20px;
	}
	.art--timeline .bar:nth-child(2) {
		top: 36px;
	}
	.art--timeline .bar:nth-child(3) {
		top: 52px;
	}
	.art--timeline .bar:nth-child(4) {
		top: 68px;
	}
	.bar--accent,
	.box--done,
	.fill {
		background: #18181b !important;
	}
	.art--board {
		display: grid;
		grid-auto-columns: 1fr;
		grid-auto-flow: column;
		align-content: center;
		gap: 8px;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.chip {
		height: 12px;
		border-radius: 4px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.art--list,
	.art--goals {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 8px;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.box {
		flex: none;
		width: 12px;
		height: 12px;
		border-radius: 4px;
		background: #fff;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.16);
	}
	.line {
		height: 4px;
		border-radius: 4px;
		background: #d4d4d8;
	}
	.track {
		display: block;
		height: 8px;
		border-radius: 4px;
		background: #e4e4e7;
	}
	.fill {
		display: block;
		height: 100%;
		border-radius: 4px;
	}

	.split {
		display: grid;
		gap: 32px;
	}
	@media (min-width: 768px) {
		.split {
			grid-template-columns: 20rem minmax(0, 1fr);
			align-items: start;
		}
	}
	.rail-heading {
		margin: 0 0 12px;
		font-size: 12px;
		line-height: 1.35;
		font-weight: 500;
		color: #71717a;
	}
	.empty {
		margin: 0;
		padding: 32px 16px;
		border-radius: 12px;
		border: 1px dashed rgb(0 0 0 / 0.12);
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-align: center;
	}
	.caption {
		margin: 16px 0 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	/* Desktop steps come last so they win over the base rules above. */
	@media (min-width: 640px) {
		.card {
			padding: 24px;
		}
		.card--art {
			padding-block-start: 0;
		}
		.art {
			margin-inline: -24px;
			padding-inline: 24px;
		}
		.caption {
			margin-block-start: 24px;
		}
		.empty {
			padding-inline: 24px;
		}
	}
</style>
