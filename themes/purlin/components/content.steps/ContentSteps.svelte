<script>
	/** Numbered service rows or a fruit tree trained along wires, with one branch for each stage of the year. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'From first call to finished job',
		headingLevel = 'h2',
		lead = 'We agree the work and the price with you before we start.',
		steps,
		icons = true,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const populated = (step) => has(step.title) || has(step.description);
	const shown = $derived((steps ?? []).filter((step) => so_editing || populated(step)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	const espalier = $derived(variant_layout === 'espalier');
	/** Where a branch's shoots stand along it, how they lean and how tall they are. */
	const SHOOTS = [[96, -14, 0.8], [142, 9, 1], [186, -7, 0.9], [232, 12, 1.1], [280, -10, 0.85], [326, 6, 1.05], [372, -12, 0.95], [418, 10, 0.8], [462, -6, 1], [506, 13, 0.75], [546, 22, 0.7]];
	const LEAF = 'M0 0C10-7 13-20 3-34C-9-25-11-10 0 0Z';
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<!-- One trained branch, from the trunk outwards: in bud, in full leaf, thinning, or bare and pruned. -->
{#snippet branch(season)}
	<svg class="steps__branch" viewBox="0 0 580 150" aria-hidden="true" focusable="false">
		<path class="steps__wire" d="M-40 111H2400" />
		{#each SHOOTS as [x, lean, size], n (x)}
			<g transform={`translate(${x} 107) rotate(${lean}) scale(${size})`}>
				<g class="steps__shoot">
					<path class="steps__twig" d={season === 3 ? 'M0 2V-30' : 'M0 2V-52'} />
					{#if season === 0}
						<path class="steps__leaf steps__leaf--young" transform="translate(0 -22) rotate(58) scale(.6)" d={LEAF} />
						{#if n % 3 !== 2}
							<g transform="translate(0 -58)"><path class="steps__petal" d="M0-4A7 7 0 1 1 5-3A7 7 0 1 1 5 5A7 7 0 1 1-2 7A7 7 0 1 1-6 1A7 7 0 1 1 0-4Z" /><circle class="steps__eye" r="4" /></g>
						{:else}
							<path class="steps__leaf steps__leaf--young" transform="translate(0 -46) scale(.65)" d={LEAF} />
						{/if}
					{:else if season === 1}
						<path class="steps__leaf" transform="translate(0 -10) rotate(-64)" d={LEAF} />
						<path class="steps__leaf steps__leaf--deep" transform="translate(0 -20) rotate(60) scale(1.1)" d={LEAF} />
						<path class="steps__leaf steps__leaf--deep" transform="translate(0 -38) rotate(-38) scale(.95)" d={LEAF} />
						<path class="steps__leaf" transform="translate(0 -48) rotate(16)" d={LEAF} />
					{:else if season === 2}
						{#if n % 4 !== 3}<path class="steps__leaf steps__leaf--turned" transform="translate(0 -44) rotate(-28)" d={LEAF} />{/if}
						{#if n % 3 === 0}<path class="steps__leaf steps__leaf--turned" transform="translate(0 -18) rotate(62) scale(.9)" d={LEAF} />{/if}
					{:else}
						<path class="steps__bud" d="M-4-8 0-16 4-8 0-2Z" />
						<ellipse class="steps__cut" cy="-31" rx="5" ry="3" />
					{/if}
				</g>
			</g>
		{/each}
		<path class="steps__wood" d="M0 150C30 146 36 126 76 119C200 111 340 118 572 108L570 103C340 107 200 98 72 105C26 109 24 126 0 128Z" />
		<path class="steps__tie" d="M166 98q-7 11 0 22M172 97q-7 11 0 22M398 99q-6 9 0 19M404 99q-6 9 0 19" />
		{#if season === 2}<path class="steps__leaf steps__leaf--turned" transform="translate(300 146) rotate(96) scale(.8)" d={LEAF} /><path class="steps__leaf steps__leaf--turned" transform="translate(370 150) rotate(140) scale(.7)" d={LEAF} />{/if}
	</svg>
{/snippet}

<!-- With no step to show, a published page leaves the section out rather than a heading over nothing; the editor keeps it. -->
{#if has(shown) || so_editing}
<section
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__rail', so_o?.introColumn]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		<div class={['steps__side', so_o?.listColumn]}>
			{#if has(steps)}
				<ol class="steps__list">
					{#each steps as step (step.id)}
						{#if populated(step) || so_editing}
							<li class={['steps__step', so_o?.step, so_oi?.[step.id]?.step]}>
								{#if espalier}{@render branch(shown.indexOf(step) % 4)}{:else if icons && has(step.icon) && has(step.title)}<span aria-hidden="true" class={['steps__marker', so_o?.marker, so_oi?.[step.id]?.marker]}><SoIcon name={step.icon} /></span>{/if}
								{#if has(step.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>{/if}
								{#if has(step.description)}
									<p data-so-text={so_text?.('steps.description', step.id)} class={['steps__text', !has(step.title) && 'steps__text--alone', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
			{/if}
			{#if has(actionLabel) && (so_editing || has(actionLink?.href))}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's process steps: numbered along one hairline. Each step sits under its own rule with a brand tab, a big
	 * display numeral (drawn by a CSS counter, so the list's own numbering is not read twice) and the step's icon
	 * at the end. The split layout pins the heading and stacks the steps as ruled rows beside it; the compact list is the
	 * same rows a size smaller, in one column, for what happens next under a request form.
	 */
	:where(.steps--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.steps--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.steps--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --steps-rule: color-mix(in srgb, currentColor 24%, transparent); --steps-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.steps { align-content: center; overflow-wrap: anywhere; container: steps / inline-size; padding-block: var(--so-space-section); }
	.steps__inner {
		--steps-split: 4;
		--steps-growth: 100;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	/* The steps and their action, spaced as the section is. */
	.steps__side { display: grid; row-gap: inherit; min-width: 0; }
	.steps__rail { min-width: 0; }
	.steps__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.steps__eyebrow {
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
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.steps__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.steps__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}	/* As a page's title the heading takes the page title's size. */
	.steps__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.steps__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--steps-quiet, var(--so-color-muted));
	}

	/* Up to four steps to a row: five or six go three to a row (3 + 2, 3 + 3), so a sixth never sits alone under five
	   narrow columns and a long step keeps a readable width. */
	.steps__list { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, 25%)), 1fr)); margin: 0; padding: 0; list-style: none; counter-reset: step; }
	/* Counted against the section's own width, so a narrow placement (a split's column) is never forced to three. */
	@container steps (min-width: 48rem) {
		.steps__list:where(:has(> .steps__step:nth-child(5)):not(:has(> .steps__step:nth-child(7)))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	/* A single step keeps a reading width: its rule ends with the words it introduces. */
	.steps__list:where(:has(> .steps__step:only-child)) { max-width: 40rem; }
	.steps__step {
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: start;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-sm);
		min-width: 0;
		padding-block: var(--so-space-lg);
		padding-inline-end: var(--so-space-lg);
		border-block-start: 1px solid var(--steps-rule, var(--so-color-border));
		counter-increment: step;
	}
	.steps__step::before {
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
		content: counter(step, decimal-leading-zero);
		content: counter(step, decimal-leading-zero) / '';
		grid-column: 1;
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: 0;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.steps__step::after { content: ''; position: absolute; inset-block-start: -1px; inset-inline-start: 0; width: 2.5rem; height: 3px; background: var(--so-surface-ink, var(--so-color-brand)); }
	/* The step's icon sits right after its numeral, so it reads as part of that step, not as a mark on the next. */
	.steps__marker { grid-column: 2; grid-row: 1; align-self: center; justify-self: start; display: grid; place-items: center; width: 2rem; height: 2rem; margin-block-end: var(--so-space-sm); color: var(--so-surface-ink, var(--so-color-brand)); }
	:where(.steps__marker) :global(.so-icon) { width: 1.5rem; height: 1.5rem; }
	.steps__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		grid-column: 1 / -1;
		text-wrap: balance;
	}
	.steps__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--steps-quiet, var(--so-color-muted));
		grid-column: 1 / -1;
		max-width: 30em;
	}
	:where(.steps__inner) :global(.steps__action) { justify-self: start; }
	/* On a phone the action is full width, as every other section's is. */
	@container steps (max-width: 599.98px) { :where(.steps__inner) :global(.steps__action) { justify-self: stretch; justify-content: center; } }
	/* On a phone the numeral sits beside the title, as a ruled row, instead of a line of its own over it; the icon sits
	   just before the title, level with its first line, as it does in the split and compact layouts. */
	@container steps (max-width: 599.98px) {
		.steps__step { grid-template-columns: auto auto minmax(0, 1fr); column-gap: 0; padding-inline-end: 0; }
		.steps__step::before { grid-column: 1; grid-row: 1 / span 2; margin-block-end: 0; margin-inline-end: var(--so-space-md); font-size: var(--so-text-h2-size); line-height: var(--so-text-h2-line-height); }
		.steps__title { grid-column: 3; grid-row: 1; align-self: start; }
		.steps__marker { grid-column: 2; grid-row: 1; align-self: start; width: 1.5rem; height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height)); margin-block-end: 0; margin-inline-end: var(--so-space-xs); }
		:where(.steps__marker) :global(.so-icon) { width: 1.15rem; height: 1.15rem; }
		.steps__text { grid-column: 2 / -1; grid-row: 2; }
	}

	@container steps (min-width: 1024px) {
		:where(.steps--layout-split) .steps__inner {
			--steps-columns: max(2, var(--so-grid-columns));
			--steps-span: round(max(1, min(var(--steps-columns) - 1, var(--steps-columns) * var(--steps-split) / 12)), 1);
			--steps-line: calc(var(--steps-span) + 1);
			/* The list starts a column into its side, so the introduction keeps an empty one after it. */
			--steps-list: min(2, var(--steps-columns) - var(--steps-span));
			grid-template-columns: repeat(var(--steps-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.steps--layout-split) .steps__rail { grid-row: 1; grid-column: 1 / var(--steps-line); align-self: stretch; }
		:where(.steps--layout-split) .steps__side { grid-row: 1; grid-column: var(--steps-line) / -1; grid-template-columns: subgrid; }
		:where(.steps--layout-split) .steps__intro { position: sticky; inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg)); }
		:where(.steps--layout-split) .steps__list { grid-column: var(--steps-list) / -1; grid-template-columns: minmax(0, 1fr); }
		:where(.steps--layout-split) :global(.steps__action) { grid-column: var(--steps-list) / -1; margin-block-start: calc(var(--so-space-lg) - var(--so-space-2xl)); }
		/* With the introduction cleared there is no rail to keep: the list and its action start at the start edge. */
		:where(.steps--layout-split) .steps__inner:where(:not(:has(> .steps__rail))) { --steps-list: 1; --steps-line: 1; }
		:where(.steps--layout-split .steps__side:only-child) > .steps__list { grid-column: 1 / span round(var(--steps-columns) * 8 / 12, 1); }
		/* The icon sits just before the title it belongs to, not out at the row's far edge. */
		:where(.steps--layout-split) .steps__step { grid-template-columns: auto auto minmax(0, 1fr); column-gap: 0; padding-inline-end: 0; }
		:where(.steps--layout-split) .steps__step::before { grid-column: 1; grid-row: 1 / span 2; margin-block-end: 0; margin-inline-end: var(--so-space-md); }
		:where(.steps--layout-split) .steps__title { grid-column: 3; grid-row: 1; }
		:where(.steps--layout-split) .steps__marker { grid-column: 2; grid-row: 1; align-self: start; height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height)); margin-block-end: 0; margin-inline-end: var(--so-space-sm); }
		:where(.steps--layout-split) .steps__text { grid-column: 2 / -1; grid-row: 2; }
	}
	/* The compact list: what happens after a request, under the form it follows. One column at any width, the heading a
	   step smaller, each step a tight ruled row with its numeral and icon at the start edge. */
	:where(.steps--layout-list) .steps__inner { gap: var(--so-space-md); padding-block-start: var(--so-space-md); }
	:where(.steps--layout-list) .steps__intro { gap: var(--so-space-xs); }
	:where(.steps--layout-list) .steps__heading {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 1.2);
		line-height: var(--so-text-h3-line-height);
	}
	:where(.steps--layout-list) .steps__lead { font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); }
	:where(.steps--layout-list) .steps__list { grid-template-columns: minmax(0, 1fr); border-block-end: 1px solid var(--steps-rule, var(--so-color-border)); }
	:where(.steps--layout-list) .steps__step { grid-template-columns: auto auto minmax(0, 1fr); column-gap: 0; row-gap: var(--so-space-2xs); padding-block: var(--so-space-md); padding-inline-end: 0; }
	:where(.steps--layout-list) .steps__step::before { grid-column: 1; grid-row: 1 / span 2; margin-block-end: 0; margin-inline-end: var(--so-space-md); font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h3-line-height); }
	:where(.steps--layout-list) .steps__step::after { width: 1.75rem; }
	/* The icon stands on the title's first line, however many lines a long title takes. */
	:where(.steps--layout-list) .steps__marker { grid-column: 2; grid-row: 1; align-self: start; width: 1.5rem; height: calc(var(--so-text-body-size) * var(--so-text-body-line-height)); margin-block-end: 0; margin-inline-end: var(--so-space-xs); }
	:where(.steps--layout-list .steps__marker) :global(.so-icon) { width: 1.15rem; height: 1.15rem; }
	:where(.steps--layout-list) .steps__title { grid-column: 3; grid-row: 1; align-self: start; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); font-weight: var(--so-text-h2-weight); letter-spacing: 0; }
	:where(.steps--layout-list) .steps__text { grid-column: 2 / -1; grid-row: 2; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); max-width: none; }
	:where(.steps--layout-list) :global(.steps__action) { margin-block-start: var(--so-space-xs); }
	/*
	 * Espalier: a fruit tree trained flat along garden wires, a branch for each step and its words under it. The branches
	 * go through the year as they go round: in blossom, in leaf, thinning, then bare with clean pruning cuts. Two to a
	 * tier either side of the trunk; on a phone the trunk stands at the start edge with every branch on one side.
	 */
	:where(.steps--layout-espalier) {
		--tree-wood: color-mix(in oklab, var(--so-color-inverse) 72%, var(--so-color-accent));
		--tree-leaf: color-mix(in oklab, var(--so-color-brand) 78%, var(--so-color-accent));
		--tree-trunk: 1.1rem;
	}
	.steps:where(.steps--layout-espalier) { overflow: clip; padding-block: var(--so-space-xl) 0; }
	:where(.steps--layout-espalier) .steps__inner { row-gap: var(--so-space-md); }
	:where(.steps--layout-espalier) .steps__intro { max-width: none; }
	:where(.steps--layout-espalier) .steps__heading:where(h1) { font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); }
	.steps__list:where(.steps--layout-espalier *) { position: relative; grid-template-columns: minmax(0, 1fr); max-width: none; padding-block-end: var(--so-space-xl); }
	.steps__list:where(.steps--layout-espalier *)::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset-block: 2.5rem 0;
		inset-inline-start: 0;
		width: var(--tree-trunk);
		background: linear-gradient(90deg, color-mix(in srgb, var(--tree-wood) 80%, black), var(--tree-wood) 40%, color-mix(in srgb, var(--tree-wood) 82%, white) 62%, var(--tree-wood));
		clip-path: polygon(34% 0, 62% 0.4rem, 70% 18%, 84% 40%, 78% 62%, 92% 84%, 100% 100%, 0 100%, 12% 82%, 4% 60%, 20% 38%, 16% 16%);
	}
	.steps__step:where(.steps--layout-espalier *) { grid-template-columns: minmax(0, 1fr); row-gap: 0; border: 0; padding-block: 0 var(--so-space-md); padding-inline: 0; }
	.steps__step:where(.steps--layout-espalier *)::before, .steps__step:where(.steps--layout-espalier *)::after { content: none; }
	.steps__branch { display: block; width: calc(100% - var(--tree-trunk) * 0.5); height: auto; margin-inline-start: calc(var(--tree-trunk) * 0.5); overflow: visible; }
	.steps__branch:where(:dir(rtl)) { transform: scaleX(-1); }
	:where(.steps--layout-espalier) .steps__title { grid-area: auto; padding-inline-start: 2.5rem; font-size: calc(var(--so-text-h3-size) * 1.25); line-height: 1.15; }
	:where(.steps--layout-espalier) .steps__text { grid-area: auto; max-width: 34em; padding-inline-start: 2.5rem; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); }
	:where(.steps--layout-espalier .steps__side) > :global(.steps__action) { margin-block-end: var(--so-space-xl); }
	.steps__shoot { transform: scale(calc(var(--steps-growth) / 100)); }
	.steps__wood { fill: var(--tree-wood); }
	.steps__twig, .steps__wire, .steps__tie { fill: none; stroke: var(--tree-wood); stroke-width: 4; stroke-linecap: round; }
	.steps__wire { stroke: color-mix(in srgb, currentColor 34%, transparent); stroke-width: 1.5; }
	.steps__tie { stroke: var(--so-color-accent); stroke-width: 3; }
	.steps__leaf { fill: var(--tree-leaf); }
	.steps__leaf--deep { fill: color-mix(in oklab, var(--tree-leaf) 76%, black); }
	.steps__leaf--young { fill: color-mix(in oklab, var(--tree-leaf) 66%, var(--so-color-accent)); }
	.steps__leaf--turned { fill: var(--so-color-accent); }
	.steps__petal { fill: white; stroke: color-mix(in srgb, var(--tree-wood) 46%, white); stroke-width: 1.5; }
	.steps__eye, .steps__cut { fill: var(--so-color-accent); }
	.steps__cut { fill: color-mix(in srgb, var(--so-color-accent) 34%, white); stroke: var(--tree-wood); stroke-width: 1.5; }
	.steps__bud { fill: var(--tree-wood); }
	@container steps (min-width: 768px) {
		:where(.steps--layout-espalier) .steps__list { --tree-trunk: 2rem; }
		.steps__list:where(.steps--layout-espalier *) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.steps__list:where(.steps--layout-espalier *)::before { inset-inline-start: calc(50% - var(--tree-trunk) / 2); }
		.steps__branch { width: 100%; margin: 0; }
		.steps__branch:where(.steps__step:nth-child(odd) *) { transform: scaleX(-1); }
		.steps__branch:where(.steps__step:nth-child(odd) *):where(:dir(rtl)) { transform: none; }
		:where(.steps--layout-espalier) .steps__title, :where(.steps--layout-espalier) .steps__text { padding-inline: 4rem var(--so-space-md); }
		:where(.steps--layout-espalier .steps__step:nth-child(odd)) > :is(.steps__title, .steps__text) { padding-inline: 0 4rem; }
	}

	:where(.steps--layout-list) .steps__text--alone { grid-row: 1; }
	@container steps (max-width: 599.98px) {
		:where(.steps:not(.steps--layout-espalier)) .steps__text--alone { grid-row: 1; }
	}
	@container steps (min-width: 1024px) {
		:where(.steps--layout-split) .steps__text--alone { grid-row: 1; }
	}
	.steps__side:where(.steps--layout-espalier :has(> :global(.steps__action))) { padding-block-end: var(--so-space-xl); }
	@media (forced-colors: active) { .steps__eyebrow::before, .steps__step::after { background: Highlight; } }
</style>
