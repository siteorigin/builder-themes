<script>
	/**
	 * Footprints: the steps of something a grown-up and a child do together, with the prints of both wandering past
	 * them to where two pairs of boots stand side by side. The trail runs across the page from tablet up, and down the
	 * margin on a phone. It is drawn in code, one stretch for each step, so it is as long as the steps are many.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How to start',
		headingLevel = 'h1',
		lead = 'One step at a time, with a visit first.',
		steps,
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
	const rows = $derived((Array.isArray(steps) ? steps : []).filter((step) => has(step?.title) || has(step?.description)));
	const shown = $derived(hasHead || rows.length > 0 || !!so_editing);
	const stepHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 1) + 1, 6)}` : headingLevel);

	/** One walker's prints along a curve: left and right by turns, toes a little out. `lane` is how far off the curve. */
	const walk = (from, to, stride, width, lane, curve) => {
		const prints = [];
		for (let i = 0, at = from; at < to; i += 1, at += stride) {
			const foot = i % 2 ? 1 : -1;
			const turn = (Math.atan(curve(at + 1) - curve(at)) * 180) / Math.PI;
			prints.push({ at: Math.round(at), off: Math.round(curve(at) + lane + foot * width), turn: Math.round(turn + foot * 9), foot });
		}
		return prints;
	};
	/** The stretch across a step bends up over an odd one and down under an even one, so the steps ride the bends. */
	const across = (bend, from = 0) => {
		const grown = (at) => 70 + bend * 46 * Math.sin((Math.PI * at) / 300);
		return { grown: walk(from + 12, 300, 50, 11, -8, grown), child: walk(from + 6, 300, 25, 6, 34, (at) => grown(at) + 6 * Math.sin(at / 17)) };
	};
	const down = (() => {
		const grown = (at) => 30 + 9 * Math.sin(at / 75);
		return { grown: walk(20, 2400, 50, 10, 0, grown), child: walk(8, 2400, 25, 5, 35, (at) => grown(at) + 5 * Math.sin(at / 23)) };
	})();
</script>

{#snippet sole()}
	<path d="M0-22C10-22 13-12 11-3 10 3 8 5 7 8H-7C-8 5-12 3-12-4-13-14-9-22 0-22ZM-7 11H7V17C7 24-7 24-7 17Z" />
	<path class="prints__tread" d="M-8-12H8M-9-5H8M-7 2H7M-5 16H5" />
{/snippet}

{#if shown}
<section
	class={['prints', 'so-section', `prints--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['prints__inner', so_o?.container]}>
		{#if hasHead}
			<div class={['prints__head', so_o?.intro]}>
				{#if has(eyebrow) || has(heading)}
					<div class={['prints__say', so_o?.headingColumn]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['prints__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['prints__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					</div>
				{/if}
				{#if aside}
					<div class={['prints__aside', so_o?.asideColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['prints__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if action}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['prints__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if rows.length}
			<div class="prints__way">
				<svg class="prints__down" viewBox="0 0 88 2400" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
					{#each down.grown as p (p.at)}<g class="prints__grown" transform="translate({p.off} {p.at}) rotate({180 - p.turn}) scale({p.foot * 0.8} .8)">{@render sole()}</g>{/each}
					{#each down.child as p (p.at)}<g class="prints__child" transform="translate({p.off} {p.at}) rotate({180 - p.turn}) scale({p.foot * 0.46} .46)">{@render sole()}</g>{/each}
				</svg>
				<ol role="list" class={['prints__list', rows.length > 4 && 'prints__list--many', rows.length === 2 && 'prints__list--two', rows.length === 3 && 'prints__list--three', so_o?.list]}>
					{#each steps as step (step.id)}
						{#if rows.includes(step)}
							{@const n = rows.indexOf(step)}
							{@const trail = across(n % 2 ? 1 : -1, n ? 0 : -900)}
							<li class={['prints__step', so_o?.step, so_oi?.[step.id]?.step]}>
								<svg class="prints__across" viewBox={n % 2 ? '0 0 300 178' : '0 0 300 138'} aria-hidden="true">
									{#each trail.grown as p (p.at)}<g class="prints__grown" transform="translate({p.at} {p.off}) rotate({p.turn + 90}) scale({p.foot * 0.92} .92)">{@render sole()}</g>{/each}
									{#each trail.child as p (p.at)}<g class="prints__child" transform="translate({p.at} {p.off}) rotate({p.turn + 90}) scale({p.foot * 0.5} .5)">{@render sole()}</g>{/each}
								</svg>
								<div class={['prints__text', so_o?.text, so_oi?.[step.id]?.text]}>
									{#if has(step.title)}<svelte:element this={stepHeading} class={['prints__title', so_o?.title, so_oi?.[step.id]?.title]}><span class="prints__count" aria-hidden="true">{n + 1}</span><span data-so-text={so_text?.('steps.title', step.id)}>{step.title}</span></svelte:element>{/if}
									{#if has(step.description)}<p data-so-text={so_text?.('steps.description', step.id)} class={['prints__description', so_o?.description, so_oi?.[step.id]?.description]}>{step.description}</p>{/if}
								</div>
								{#if n === rows.length - 1}
									<svg class="prints__boots" viewBox="0 0 190 104" aria-hidden="true">
										<g class="prints__grown"><path d="M8 4H44V62C56 66 74 70 74 92V98H8ZM50 4H86V62C98 66 116 70 116 92V98H50Z" /><path class="prints__tread" d="M8 16H44M50 16H86M8 89H74M50 89H116M47 4V98" /></g>
										<g class="prints__child"><path d="M126 46H146V74C154 76 163 80 163 93V98H126ZM149 46H169V74C177 76 186 80 186 93V98H149Z" /><path class="prints__tread" d="M126 54H146M149 54H169M126 91H163M149 91H186M147.500 46V98" /></g>
									</svg>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.prints {
		--prints-ground: var(--so-color-opening, var(--so-color-background));
		align-content: center;
		overflow-wrap: anywhere;
		overflow: clip;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--prints-ground);
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.prints:where(.prints--tone-page, .prints--tone-muted) {
		--prints-ground: var(--so-color-background);
		padding-block: var(--so-space-section);
		color: var(--so-color-text);
	}
	.prints:where(.prints--tone-muted) {
		--prints-ground: var(--so-color-surface-alt);
	}
	.prints__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* --prints-heading-share: how many of twelve columns the heading takes beside the introduction. */
	.prints__head {
		--prints-heading-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.prints__say,
	.prints__aside {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.prints__aside {
		gap: var(--so-space-md);
	}
	.prints__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.prints__heading {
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
	.prints__lead {
		max-width: min(100%, 30em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}

	/* The button takes the opening's own colours, which a look changes with its ground. */
	:where(.prints--tone-opening .prints__aside) :global(.prints__action) {
		--so-btn-bg: var(--so-color-board-action, var(--so-color-brand));
		--so-btn-fg: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-btn-bg-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
	}
	:where(.prints--tone-opening .prints__aside) :global(.prints__action:where(:focus-visible)) {
		outline-color: var(--so-color-on-opening, var(--so-color-text));
	}
	.prints__way {
		--prints-width: min(5.5rem, 26vw);
		position: relative;
	}
	.prints__list {
		margin: var(--so-space-lg) 0 0;
		padding: 0;
		list-style: none;
	}
	.prints__step {
		position: relative;
		min-width: 0;
		min-height: 9rem;
		padding-block-end: var(--so-space-lg);
		padding-inline-start: calc(var(--prints-width) + var(--so-space-md));
	}
	.prints__text {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.prints__title {
		font-family: var(--so-text-h3-family);
		font-size: calc(1.15 * var(--so-text-h3-size));
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.prints__count {
		margin-inline-end: var(--so-space-xs);
	}
	.prints__description {
		max-width: 34em;
		text-wrap: pretty;
	}

	/* The trail. The grown-up's boots take the ink of the opening; the child's are brick red, whatever the look. */
	.prints__down,
	.prints__across {
		fill: none;
		pointer-events: none;
	}
	.prints__down {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: var(--prints-width);
		height: 100%;
		mask-image: linear-gradient(black calc(100% - 2rem), transparent);
	}
	.prints__across {
		display: none;
		overflow: visible;
	}
	.prints__grown {
		fill: color-mix(in srgb, currentColor 88%, var(--prints-ground));
	}
	.prints__child {
		fill: color-mix(in srgb, var(--so-color-error) 78%, var(--so-color-accent));
	}
	.prints__tread {
		fill: none;
		stroke: var(--prints-ground);
		stroke-width: 2.5;
	}
	.prints__boots {
		display: block;
		width: 9rem;
		max-width: 100%;
		height: auto;
		margin-block-start: var(--so-space-md);
	}
	:is(.prints__across, .prints__down, .prints__boots):where(:dir(rtl)) {
		scale: -1 1;
	}

	@media (min-width: 768px) {
		.prints__head {
			flex-direction: row;
			align-items: end;
			gap: var(--so-space-xl);
		}
		.prints__say {
			flex: var(--prints-heading-share) 1 0;
		}
		.prints__aside {
			flex: calc(12 - var(--prints-heading-share)) 1 0;
		}
		.prints__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.prints__step {
			min-height: 0;
			padding-inline: 0;
		}
		.prints__text {
			padding-inline-end: var(--so-space-lg);
		}
		.prints__down {
			display: none;
		}
		.prints__across {
			display: block;
			width: 100%;
			height: auto;
			margin-block-end: var(--so-space-md);
		}
		.prints__boots {
			width: 13rem;
		}
		/* If clearing a step leaves only one, the trail, the words and the boots share a line. */
		.prints__step:where(:only-child) {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) minmax(0, 0.55fr);
			align-items: center;
			gap: var(--so-space-lg);
			padding-block-end: 0;
		}
		.prints__across:where(.prints__step:only-child *),
		.prints__boots:where(.prints__step:only-child *) {
			margin-block: 0;
		}
	}
	@media (min-width: 1024px) {
		.prints__list {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.prints__list:where(.prints__list--two) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.prints__list:where(.prints__list--three, .prints__list--many) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
