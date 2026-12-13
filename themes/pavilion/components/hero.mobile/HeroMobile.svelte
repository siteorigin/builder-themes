<script>
	/**
	 * Mobile: two to six things in balance, each a paper shape on a cord of its own length, hung from one wooden rod on
	 * a nail. What each one is stands under it. On a phone the cord runs down the margin with the shapes strung on it.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Play is how we learn',
		headingLevel = 'h1',
		lead = '',
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'opening',
		so_text,
		so_editing,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && has(actionLink));
	const aside = $derived(has(lead) || action);
	const hasHead = $derived(has(eyebrow) || has(heading) || aside);
	const rows = $derived((Array.isArray(items) ? items : []).filter((item) => has(item?.title) || has(item?.text)));
	const shown = $derived(hasHead || rows.length > 0 || !!so_editing);
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 1) + 1, 6)}` : headingLevel);

	/** The paper each thing is cut from, by turns: a round, a pebble, a cloud, a leaf. */
	const PAPERS = [
		'M80 6C122 6 154 38 154 80S122 154 80 154 6 122 6 80 38 6 80 6Z',
		'M62 8C104-2 150 22 155 66 160 112 128 152 82 154 36 156 4 126 5 82 6 44 26 16 62 8Z',
		'M80 6C98 6 112 16 117 31 139 31 155 47 154 69 154 82 148 92 139 98 142 124 122 146 97 142 84 158 58 158 47 142 24 143 8 124 14 102-4 84 4 54 30 48 34 22 56 6 80 6Z',
		'M80 4C124 10 156 48 152 94 149 132 118 156 80 156S11 132 8 94C4 48 36 10 80 4Z'
	];
</script>

{#snippet drawing(subject)}
	{#if subject === 'brush'}
		<path class="mobile__b" d="M107 34 118 45 76 94 60 79Z" /><path class="mobile__c" d="M58 78 77 96C72 103 64 104 58 102L48 92C49 86 52 81 58 78Z" /><path class="mobile__a" d="M47 92 59 103C58 120 44 127 28 124 37 117 34 98 47 92Z" />
		<path class="mobile__a" d="M96 112C108 106 124 111 125 121S108 137 98 131 88 117 96 112Z" />
	{:else if subject === 'book'}
		<path class="mobile__a" d="M22 48H138V118H22Z" /><path class="mobile__c" d="M80 52C66 40 46 38 30 42V108C46 104 66 106 80 116ZM80 52C94 40 114 38 130 42V108C114 104 94 106 80 116Z" />
		<path class="mobile__line" d="M80 52V116M40 56C50 54 60 56 70 61M40 72C50 70 60 72 70 77M92 94C102 88 112 86 121 88" /><circle class="mobile__b" cx="107" cy="65" r="12" />
	{:else if subject === 'can'}
		<path class="mobile__b" d="M52 64H104L110 122H46Z" /><path class="mobile__b" d="M106 96 130 58 138 64 110 112ZM124 50 146 66 142 72 120 57Z" /><path class="mobile__line mobile__line--wide" d="M54 72C28 62 24 108 49 110M60 62C62 36 96 36 98 62" />
		<path class="mobile__c" d="M78 82C88 92 92 98 92 104 92 112 86 116 78 116S64 112 64 104C64 98 68 92 78 82Z" />
	{:else if subject === 'pillow'}
		<path class="mobile__c" d="M24 72C20 56 30 54 42 58 66 64 94 64 118 58 130 54 140 56 136 72 132 86 132 98 136 112 140 126 130 128 118 124 94 118 66 118 42 124 30 128 20 126 24 112 28 98 28 86 24 72Z" />
		<path class="mobile__b" d="M92 24C82 36 88 54 104 56 110 57 115 55 119 52 116 66 98 71 85 62 70 51 74 28 92 24Z" /><path class="mobile__line" d="M46 88C54 94 62 94 70 88M90 88C98 94 106 94 114 88" />
	{:else if subject === 'spoon'}
		<path class="mobile__b" d="M32 84H128C128 112 108 128 80 128S32 112 32 84Z" /><path class="mobile__c" d="M26 76H134V88H26Z" /><path class="mobile__a" d="M98 78 116 28 125 31 108 78ZM112 34C106 20 116 10 125 13S138 30 124 37Z" />
		<path class="mobile__line" d="M54 62C48 54 60 48 54 38M74 62C68 54 80 48 74 38" />
	{:else if subject === 'leaf'}
		<path class="mobile__b" d="M36 122C20 78 52 32 124 34 132 98 92 132 48 112Z" /><path class="mobile__line" d="M28 134C48 104 72 82 102 58M62 94 60 70M80 78 78 56M66 92 92 98M84 76 108 80" />
	{:else if subject === 'ball'}
		<circle class="mobile__c" cx="80" cy="82" r="48" /><path class="mobile__b" d="M80 34C58 46 52 112 70 129 34 126 18 88 42 52 52 40 66 34 80 34Z" /><path class="mobile__a" d="M80 34C106 34 128 56 128 82 128 102 116 120 98 126 108 92 102 54 80 34Z" />
	{:else if subject === 'blocks'}
		<path class="mobile__a" d="M26 86H74V130H26Z" /><path class="mobile__b" d="M82 86H130V130H82Z" /><path class="mobile__c" d="M50 80 78 34 106 80Z" /><circle class="mobile__c" cx="106" cy="108" r="12" />
	{/if}
{/snippet}

{#if shown}
<section
	class={['mobile', 'so-section', `mobile--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['mobile__inner', so_o?.container]}>
		{#if hasHead}
			<div class={['mobile__head', so_o?.intro]}>
				{#if has(eyebrow) || has(heading)}
					<div class={['mobile__say', so_o?.headingColumn]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['mobile__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['mobile__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					</div>
				{/if}
				{#if aside}
					<div class={['mobile__aside', so_o?.asideColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['mobile__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if action}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['mobile__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if rows.length}
			<div class="mobile__hang">
				<svg class="mobile__cord" viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden="true"><path d="M40 70 500 8 960 70" /></svg>
				<span class="mobile__nail" aria-hidden="true"></span>
				<span class="mobile__rod" aria-hidden="true"></span>
			</div>
			<ul role="list" class={['mobile__list', rows.length > 4 && 'mobile__list--many', so_o?.list]} style:--mobile-count={rows.length > 4 ? 3 : rows.length}>
				{#each items as item (item.id)}
					{#if rows.includes(item)}
						{@const n = rows.indexOf(item)}
						<li class={['mobile__item', `mobile__item--${(n % 4) + 1}`, so_o?.item, so_oi?.[item.id]?.item]}>
							<svg class="mobile__thing" viewBox="0 0 160 160" aria-hidden="true">
								<path class="mobile__paper" d={PAPERS[n % 4]} />
								{@render drawing(item.drawing)}
							</svg>
							<div class={['mobile__text', so_o?.text, so_oi?.[item.id]?.text]}>
								{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['mobile__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>{/if}
								{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['mobile__description', so_o?.description, so_oi?.[item.id]?.description]}>{item.text}</p>{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.mobile {
		--mobile-width: min(7.5rem, 34vw);
		--mobile-cord: var(--so-color-on-opening, var(--so-color-text));
		--mobile-brick: color-mix(in srgb, var(--so-color-error) 78%, var(--so-color-accent));
		align-content: center;
		overflow-wrap: anywhere;
		overflow: clip;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.mobile:where(.mobile--tone-page, .mobile--tone-muted) {
		--mobile-cord: var(--so-color-text);
		background: var(--so-color-background);
		padding-block: var(--so-space-section);
		color: var(--so-color-text);
	}
	.mobile:where(.mobile--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.mobile__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* --mobile-heading-share: how many of twelve columns the heading takes beside the introduction. */
	.mobile__head {
		--mobile-heading-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.mobile__say,
	.mobile__aside {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.mobile__aside {
		gap: var(--so-space-md);
	}
	.mobile__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.mobile__heading {
		max-width: 100%;
		font-family: var(--so-text-display-family);
		font-size: calc(1.15 * var(--so-text-display-size));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.mobile__lead {
		max-width: min(100%, 30em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}

	/* The button takes the opening's own colours, which a look changes with its ground. */
	:where(.mobile--tone-opening .mobile__aside) :global(.mobile__action) {
		--so-btn-bg: var(--so-color-board-action, var(--so-color-brand));
		--so-btn-fg: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-btn-bg-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
	}
	:where(.mobile--tone-opening .mobile__aside) :global(.mobile__action:where(:focus-visible)) {
		outline-color: var(--so-color-on-opening, var(--so-color-text));
	}
	/* The nail, the cord over it and the rod. */
	.mobile__hang {
		position: relative;
		width: var(--mobile-width);
		height: 3.5rem;
		margin-block-start: var(--so-space-lg);
	}
	.mobile__cord {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--mobile-cord);
		stroke-width: 2;
	}
	.mobile__cord path {
		vector-effect: non-scaling-stroke;
	}
	.mobile__nail {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: calc(50% - 0.4rem);
		width: 0.8rem;
		height: 0.8rem;
		border-radius: var(--so-radius-pill);
		background: var(--mobile-cord);
	}
	.mobile__rod {
		position: absolute;
		inset-block-end: -0.4rem;
		inset-inline: 0;
		height: 0.8rem;
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, var(--mobile-brick) 45%, var(--mobile-cord));
	}

	/* --mobile-drop: how uneven the cords hang, as a percentage of their normal lengths. */
	.mobile__list {
		--mobile-drop: 100;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.mobile__item {
		--mobile-paper: var(--so-color-surface);
		--mobile-a: var(--so-color-brand);
		--mobile-b: var(--mobile-brick);
		--mobile-c: var(--so-color-accent);
		--mobile-line: var(--so-color-brand);
		position: relative;
		display: grid;
		grid-template-columns: var(--mobile-width) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: center;
		min-width: 0;
		padding-block-start: var(--so-space-lg);
	}
	.mobile__item:where(.mobile__item--2) {
		--mobile-paper: var(--so-color-brand);
		--mobile-a: var(--mobile-brick);
		--mobile-b: var(--so-color-accent);
		--mobile-c: var(--so-color-surface);
	}
	.mobile__item:where(.mobile__item--3) {
		--mobile-paper: color-mix(in srgb, var(--so-color-brand) 24%, var(--so-color-surface));
		--mobile-a: var(--mobile-brick);
		--mobile-b: var(--so-color-brand);
		--mobile-line: var(--so-color-brand);
	}
	.mobile__item:where(.mobile__item--4) {
		--mobile-paper: var(--so-color-inverse);
		--mobile-a: var(--mobile-brick);
		--mobile-b: var(--so-color-accent);
		--mobile-c: var(--so-color-surface);
		--mobile-line: var(--so-color-inverse);
	}
	.mobile__item::before {
		content: '';
		position: absolute;
		inset-block: 0 50%;
		inset-inline-start: calc(var(--mobile-width) / 2 - 1px);
		width: 2px;
		background: var(--mobile-cord);
	}
	.mobile__item:where(:not(:last-child))::after {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 50% 0;
		inset-inline-start: calc(var(--mobile-width) / 2 - 1px);
		width: 2px;
		background: var(--mobile-cord);
	}
	.mobile__list {
		position: relative;
		z-index: 0;
	}
	.mobile__thing {
		position: relative;
		display: block;
		width: 100%;
		height: auto;
		rotate: -5deg;
	}
	.mobile__thing:where(:nth-child(1):is(.mobile__item--2 > *, .mobile__item--4 > *)) {
		rotate: 4deg;
	}
	.mobile__paper {
		fill: var(--mobile-paper);
		/* An edge, for a look whose ground is the paper's own colour. */
		stroke: color-mix(in srgb, var(--mobile-cord) 22%, transparent);
		stroke-width: 1.5;
	}
	.mobile__a {
		fill: var(--mobile-a);
	}
	.mobile__b {
		fill: var(--mobile-b);
	}
	.mobile__c {
		fill: var(--mobile-c);
	}
	.mobile__line {
		fill: none;
		stroke: var(--mobile-line);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.mobile__line:where(.mobile__line--wide) {
		stroke: var(--mobile-b);
		stroke-width: 7;
	}
	.mobile__text {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.mobile__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.mobile__description {
		max-width: 32em;
		text-wrap: pretty;
	}

	@media (min-width: 768px) {
		.mobile__head {
			flex-direction: row;
			align-items: end;
			gap: var(--so-space-xl);
		}
		.mobile__say {
			flex: var(--mobile-heading-share) 1 0;
		}
		.mobile__aside {
			flex: calc(12 - var(--mobile-heading-share)) 1 0;
		}
		.mobile__hang {
			width: 100%;
			height: 4.5rem;
			margin-block-start: var(--so-space-md);
		}
		.mobile__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
			row-gap: var(--so-space-lg);
		}
		.mobile__item {
			--mobile-length: 3rem;
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: var(--so-space-md);
			padding-block-start: calc(var(--mobile-length) * var(--mobile-drop) / 100 + 1rem);
		}
		.mobile__item:where(.mobile__item--2) {
			--mobile-length: 7rem;
		}
		.mobile__item:where(.mobile__item--3) {
			--mobile-length: 1rem;
		}
		.mobile__item:where(.mobile__item--4) {
			--mobile-length: 6rem;
		}
		.mobile__item::before {
			inset-block: 0 auto;
			height: calc(var(--mobile-length) * var(--mobile-drop) / 100 + 3rem);
			inset-inline-start: calc(50% - 1px);
		}
		/* A row that wraps hangs from a rod of its own, drawn a piece to each column. */
		.mobile__item:where(:not(:last-child))::after {
			content: none;
		}
		.mobile__item:where(:nth-child(n + 3))::after {
			content: '';
			position: absolute;
			z-index: -1;
			inset-block: -0.4rem auto;
			inset-inline: calc(-0.5 * var(--so-space-lg));
			width: auto;
			height: 0.8rem;
			background: color-mix(in srgb, var(--mobile-brick) 45%, var(--mobile-cord));
		}
		.mobile__item:where(:only-child) {
			grid-column: 1 / -1;
		}
		.mobile__hang:where(:has(+ .mobile__list > :only-child)),
		.mobile__list:where(:has(> :only-child)) {
			max-width: 24rem;
			margin-inline: auto;
		}
		.mobile__thing {
			width: min(15rem, 88%);
		}
		.mobile__text {
			width: 100%;
			max-width: 17rem;
		}
	}
	@media (min-width: 1024px) {
		.mobile__list {
			grid-template-columns: repeat(var(--mobile-count, 4), minmax(0, 1fr));
		}
		.mobile__item:where(:nth-child(n + 3):not(.mobile__list--many > :nth-child(n + 4)))::after {
			content: none;
		}
	}
	@media (min-width: 1280px) {
		.mobile__list:where(.mobile__list--many) {
			grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		}
		.mobile__item:where(:nth-child(n + 4))::after {
			content: none;
		}
	}
	/* Extra rods meet halfway across the gap, and finish flush with the outermost cord's cell. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.mobile__item:where(:nth-child(n + 3):nth-child(odd))::after {
			inset-inline-start: 0;
		}
		.mobile__item:where(:nth-child(n + 3):is(:nth-child(even), :last-child))::after {
			inset-inline-end: 0;
		}
	}
	@media (min-width: 1024px) {
		.mobile__item:where(:nth-child(4))::after {
			inset-inline-start: 0;
		}
		.mobile__item:where(:nth-child(n + 4):last-child)::after {
			inset-inline-end: 0;
		}
	}
	@media (forced-colors: active) {
		.mobile__nail,
		.mobile__rod,
		.mobile__item::before,
		.mobile__item::after {
			background: CanvasText;
		}
	}
</style>
