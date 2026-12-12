<script>
	/**
	 * A numbered journey beside one picture: each step is ruled, with its numeral in the display face and its title as
	 * the button that opens it; the open step is marked by a heavier rule and carries its description, and its 3:2
	 * picture (or quiet contour lines and its numeral, when it has none) stands in the stage beside the list. Picture
	 * first puts the stage at the start. The steps take the share of twelve their split sets.
	 *
	 * One step is open at a time, the first until the visitor chooses another. The closed ones take so-state-off rather
	 * than leaving the page, so they still print and still show without scripts.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From first look to the front door',
		headingLevel = 'h2',
		lead = 'Four short steps, in the order they happen. Nothing is booked until the owner confirms.',
		steps,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();

	/** The step the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const open = $derived(activeItem(steps, chosen, 0));

	// The contour lines of a stage with no picture: closed rings round one low hill, drawn once from a few sines.
	const contours = Array.from({ length: 9 }, (_, k) => {
		const points = [];
		for (let i = 0; i < 64; i++) {
			const a = (i / 64) * Math.PI * 2;
			const wobble = 1 + 0.1 * Math.sin(3 * a + k * 0.5) + 0.05 * Math.sin(5 * a + k * 1.6);
			points.push(`${(300 + Math.cos(a) * (36 + k * 34) * wobble).toFixed(1)} ${(200 + Math.sin(a) * (22 + k * 21) * wobble).toFixed(1)}`);
		}
		return `M${points.join('L')}Z`;
	});

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', so_o?.stage]}>
		{#each steps as step, i (step.id)}
			<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
				{#if has(step.image)}
					<SoImage image={step.image} sizes="(min-width: 1280px) 620px, (min-width: 768px) 50vw, 100vw" class={['tour__picture', so_o?.picture]} />
				{:else}
					<div class={['tour__art', so_o?.picture]} aria-hidden="true">
						<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" focusable="false">
							{#each contours as d}<path class="tour__contour" {d} />{/each}
						</svg>
						<span class="tour__art-number">{i + 1}</span>
					</div>
				{/if}
			</figure>
		{/each}
	</div>
{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(steps)}
			<div class={['tour__layout', so_o?.layout]}>
				{#if variant_layout === 'media-first'}{@render pictures()}{/if}
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps as step (step.id)}
						<li class={['tour__step', open === step.id && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step]}>
							<SoLink
								data-so-text={so_text?.('steps.title', step.id)}
								appearance="plain"
								so_control
								class={['tour__trigger', so_o?.stepTitle]}
								onclick={() => (chosen = step.id)}
								aria-expanded={open === step.id}
								aria-disabled={open === step.id ? 'true' : undefined}
								aria-controls={controls(step)}
							>{step.title}</SoLink>
							{#if has(step.description)}
								<p
									data-so-text={so_text?.('steps.description', step.id)}
									id={detailsId(step)}
									class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, open !== step.id && 'so-state-off']}
								>{@render prose(step.description)}</p>
							{/if}
						</li>
					{/each}
				</ol>
				{#if variant_layout !== 'media-first'}{@render pictures()}{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.tour {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--tour-rule: var(--so-color-border);
		--tour-muted: var(--so-color-muted);
		--tour-accent: var(--so-color-brand);
		--tour-art: color-mix(in srgb, var(--so-color-text) 8%, var(--so-color-background));
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
		--tour-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
		--tour-art: color-mix(in srgb, var(--so-color-text) 8%, var(--so-color-surface-alt));
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tour-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--tour-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--tour-accent: var(--so-color-accent);
		--tour-art: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
	}

	.tour__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--tour-accent);
	}
	.tour__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tour-muted);
	}

	/* The Steps and picture part's split: how many of twelve columns the steps take beside the picture. */
	.tour__layout {
		--tour-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.tour__steps {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: step;
		border-block-end: 1px solid var(--tour-rule);
	}
	.tour__step {
		position: relative;
		display: grid;
		grid-template-columns: 3rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--tour-rule);
		counter-increment: step;
	}
	/* The open step: a heavier rule across its top, in the brand colour. */
	.tour__step--open {
		border-block-start-color: var(--tour-accent);
		box-shadow: inset 0 1px 0 var(--tour-accent);
	}
	.tour__step::before {
		content: counter(step, decimal-leading-zero);
		grid-row: 1;
		padding-block-start: 0.35em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--tour-muted);
	}
	:where(.tour__step--open)::before {
		color: var(--tour-accent);
	}
	:where(.tour__step) :global(.tour__trigger) {
		grid-column: 2;
		display: block;
		min-height: 44px;
		align-content: center;
		text-align: start;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: var(--tour-muted);
	}
	:where(.tour__step) :global(.tour__trigger:where([aria-expanded='true'])) {
		color: inherit;
	}
	.tour__text {
		grid-column: 2;
		max-width: 32em;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--tour-muted);
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger:where(:hover)) {
			color: inherit;
		}
	}

	/* The stage: one 3:2 picture, the open step's. */
	.tour__stage {
		min-width: 0;
	}
	.tour__figure {
		margin: 0;
	}
	:where(.tour__figure) :global(.tour__picture),
	.tour__art {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.tour__art {
		position: relative;
		overflow: clip;
		background: var(--tour-art);
		color: var(--tour-muted);
	}
	.tour__art svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.tour__contour {
		fill: none;
		stroke: color-mix(in srgb, currentColor 30%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	.tour__art-number {
		position: absolute;
		inset-block-end: var(--so-space-md);
		inset-inline-start: var(--so-space-lg);
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: 1;
		font-weight: var(--so-text-stat-weight);
		font-variant-numeric: tabular-nums;
		color: var(--tour-accent);
	}

	@media (min-width: 768px) {
		.tour__layout {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-2xl);
		}
		.tour__steps {
			flex: var(--tour-split) 1 0;
			min-width: 0;
		}
		.tour__stage {
			flex: calc(12 - var(--tour-split)) 1 0;
			min-width: 0;
			position: sticky;
			inset-block-start: var(--so-space-lg);
		}
	}
</style>
