<script>
	/** A numbered tour, a wall held up on steel props or the same view of a building at successive stages. */
	import { onMount } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'On the job',
		heading = 'What happens when we arrive',
		headingLevel = 'h2',
		lead = 'Every visit follows the same short routine.',
		steps,
		openAt = 1,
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

	const uid = $props.id();

	// Static pages use plain headings. The descriptions and pictures print together.
	let live = $state(false);
	onMount(() => { live = true; });
	const written = (step) => has(step.title) || has(step.description);
	const populated = (step) => written(step) || has(step.image?.src);
	const shown = $derived((steps ?? []).filter((step) => so_editing || populated(step)));
	const expandable = $derived(shown.filter((step) => has(step.description) || has(step.image?.src) || so_editing));
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const open = $derived(activeItem(expandable, chosen, Math.max(0, Math.round(openAt) - 1)));
	const props = $derived(variant_layout === 'props');
	const built = $derived(variant_layout === 'built');
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	/** On props, a step with no picture stands between two steel props; a step with one is the part that is finished. */
	const held = $derived(shown.filter((step) => !step.image?.src).length);

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const name = (step) => has(step.title) ? step.title : has(step.image?.alt) ? step.image.alt : 'Step ' + (shown.indexOf(step) + 1);
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), (so_editing || step.image?.src) && pictureId(step)].filter(Boolean).join(' ') || undefined;
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if has(shown) || so_editing}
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
		{#if has(shown) && props}
			<div class={['tour__layout', so_o?.layout]} style:--tour-held={held || 1} style:--tour-finished={shown.length - held || 1}>
				<span class="tour__beam" aria-hidden="true"></span>
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps as step (step.id)}
						{#if populated(step) || so_editing}
							<li class={['tour__step', step.image?.src ? 'tour__step--finished' : 'tour__step--held', so_o?.step, so_oi?.[step.id]?.step]}>
								{#if step.image?.src}
									<figure class="tour__stage"><SoImage image={step.image} sizes="(min-width: 1024px) 50vw, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} /></figure>
								{:else}
									<span class="tour__prop" aria-hidden="true"></span>
								{/if}
								<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['tour__name', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{name(step)}</svelte:element>
								{#if has(step.description)}<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>{/if}
							</li>
						{/if}
					{/each}
				</ol>
			</div>
		{:else if has(shown) && built}
			<div class={['tour__layout', so_o?.layout]}>
				<!-- In the editor the pictures lie one after another, so each can be reached. -->
				<ol class={['tour__steps', !so_editing && 'tour__steps--over', so_o?.list]}>
					{#each steps as step (step.id)}
						{#if populated(step) || so_editing}
							<li class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]}>
								{#if so_editing || step.image?.src}
									<figure class={['tour__stage', so_o?.stepFrame, so_oi?.[step.id]?.stepFrame]}><SoImage image={step.image} sizes="(min-width: 768px) 100vw, 150vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} /></figure>
								{/if}
								<div class="tour__plate">
									<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['tour__name', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{name(step)}</svelte:element>
									{#if has(step.description)}<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>{/if}
								</div>
							</li>
						{/if}
					{/each}
				</ol>
			</div>
		{:else if has(shown)}
			<div class={['tour__layout', so_o?.layout]}>
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps as step (step.id)}
						{#if populated(step) || so_editing}
							<li class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]}>
								{#if live && expandable.length > 1 && controls(step)}
									<SoLink
										data-so-text={so_text?.('steps.title', step.id)}
										appearance="plain"
										so_control
										class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
										onclick={() => (chosen = step.id)}
										aria-expanded={open === step.id}
										aria-disabled={open === step.id ? 'true' : undefined}
										aria-controls={controls(step)}
									>{name(step)}</SoLink>
								{:else}
									<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['tour__trigger', 'tour__label', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{name(step)}</svelte:element>
								{/if}
								{#if has(step.description)}
									<p
										data-so-text={so_text?.('steps.description', step.id)}
										id={detailsId(step)}
										class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, open !== step.id && 'so-state-off']}
									>{@render prose(step.description)}</p>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
				{#if so_editing || shown.some((step) => step.image?.src)}
					<div class={['tour__stage', so_o?.stage]}>
						{#each steps as step (step.id)}
							{#if so_editing || step.image?.src}
								<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
									<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
									<figcaption class="tour__caption so-state-off">{name(step)}</figcaption>
								</figure>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's steps with pictures: a ruled, numbered list where the chosen step is marked by a brand rule above it and
	 * opens its copy, with its picture beside the list from 768 px. Closed steps and pictures leave the page only while
	 * scripts run.
	 */
	:where(.tour--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.tour--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.tour--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); --tour-rule: color-mix(in srgb, currentColor 24%, transparent); --tour-quiet: color-mix(in srgb, currentColor 80%, transparent); }

	.tour { align-content: center; padding-block: var(--so-space-section); overflow-wrap: anywhere; container: tour / inline-size; }
	.tour__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		min-width: 0;
	}
	.tour__intro { display: grid; align-content: start; gap: var(--so-space-sm); max-width: 46rem; min-width: 0; }
	.tour__eyebrow {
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
	.tour__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.tour__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.tour__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tour-quiet, var(--so-color-muted));
	}

	.tour__layout {
		--tour-frame: 52; --tour-split: 6; display: grid; row-gap: var(--so-space-xl); min-width: 0; }
	.tour__steps { display: grid; align-content: start; margin: 0; padding: 0; list-style: none; counter-reset: tour; border-block-end: 1px solid var(--tour-rule, var(--so-color-border)); }
	.tour__step {
		position: relative;
		display: grid;
		grid-template-columns: 3.25rem minmax(0, 1fr);
		align-items: start;
		min-width: 0;
		border-block-start: 1px solid var(--tour-rule, var(--so-color-border));
		counter-increment: tour;
	}
	.tour__step::before {
		content: counter(tour, decimal-leading-zero);
		content: counter(tour, decimal-leading-zero) / '';
		grid-column: 1;
		grid-row: 1;
		padding-block-start: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.tour__step) :global(.tour__trigger) {
		grid-column: 2;
		display: block;
		width: 100%;
		min-height: 44px;
		padding: var(--so-space-md) 0 var(--so-space-xs);
		border: 0;
		background: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-align: start;
		text-decoration: none;
		color: var(--tour-quiet, var(--so-color-muted));
		cursor: pointer;
	}
	:where(.tour__step) :global(.tour__trigger):where([aria-expanded='true']) { color: inherit; }
	:where(.tour__step) :global(.tour__trigger)::before {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block-start: -1px;
		height: 3px;
		background: var(--so-surface-ink, var(--so-color-brand));
		opacity: 0;
	}
	:where(.tour__step) :global(.tour__trigger):where([aria-expanded='true'])::before { opacity: 1; }
	.tour__text { grid-column: 2; max-width: 32em; margin: 0; padding-block-end: var(--so-space-md); font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); color: var(--tour-quiet, var(--so-color-muted)); }
	.tour__stage { display: grid; min-width: 0; }
	:where(.tour--layout-media-first) .tour__stage { order: -1; }
	:where(:global(:root:not(.so-js))) .tour__stage:where(:has(.tour__figure)) { position: static; gap: var(--so-space-md); }
	.tour__figure { margin: 0; min-width: 0; overflow: hidden; border-radius: var(--so-radius-lg); background: var(--so-color-surface-alt); }
	:where(.tour__figure) :global(.tour__picture) { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
	:where(.tour__figure) :global(img.tour__picture) { display: block; }

	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.tour__step) :global(.tour__trigger)::before { transition: opacity 150ms ease; }
		:where(.tour__step) :global(.tour__trigger) { transition: color 150ms ease; }
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger):where(:hover) { color: inherit; }
	}
	@container tour (min-width: 768px) {
		.tour__layout { display: flex; align-items: flex-start; column-gap: var(--so-space-2xl); }
		.tour__steps { flex: var(--tour-split) 1 0; min-width: 0; }
		.tour__stage { flex: calc(12 - var(--tour-split)) 1 0; min-width: 0; position: sticky; inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md)); }
	}

	/*
	 * On props: a brick wall carries the heading, a steel beam crosses it, and under the beam the wall is knocked through.
	 * Adjustable steel props hold the beam over each step of the work, and the step with a picture is the finished room,
	 * with no prop in it. The props grow with the words beside them. On a phone one prop runs down all the steps to the
	 * room.
	 */
	:where(.tour--layout-props) {
		--prop-course: 1.5rem;
		--prop-joint: color-mix(in srgb, currentColor 7%, transparent);
		--prop-steel: var(--so-color-accent);
		--prop-dark: color-mix(in srgb, var(--prop-steel) 64%, black);
		--prop-light: color-mix(in srgb, var(--prop-steel) 78%, white);
		--prop-open: var(--so-color-background);
		--prop-open-ink: var(--so-color-text);
		--prop-open-quiet: var(--so-color-muted);
	}
	.tour:where(.tour--layout-props) {
		padding-block: var(--so-space-xl) 0;
		background-image:
			linear-gradient(var(--prop-joint) 2px, transparent 0),
			conic-gradient(from 270deg at 2px var(--prop-course), var(--prop-joint) 90deg, transparent 0),
			conic-gradient(from 270deg at 2px var(--prop-course), var(--prop-joint) 90deg, transparent 0);
		background-size: 100% var(--prop-course), 4.5rem calc(2 * var(--prop-course)), 4.5rem calc(2 * var(--prop-course));
		background-position: 0 0, 0 0, 2.25rem var(--prop-course);
	}
	:where(.tour--layout-props:not(.tour--tone-inverse)) { --prop-open: var(--so-color-inverse); --prop-open-ink: var(--so-color-on-inverse); --prop-open-quiet: color-mix(in srgb, currentColor 82%, transparent); }
	:where(.tour--layout-props) .tour__inner { gap: var(--so-space-lg); }
	:where(.tour--layout-props) .tour__intro { max-width: none; }
	:where(.tour--layout-props) .tour__heading:where(h1) { font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); }
	.tour__layout:where(.tour--layout-props *) { position: relative; display: grid; row-gap: 0; }
	/* The beam: an I section, its flanges catching the light, bearing on the wall at both ends. */
	.tour__beam {
		position: relative;
		z-index: 2;
		height: 2.5rem;
		margin-inline: calc(-0.5 * var(--so-container-gutter));
		--beam: color-mix(in srgb, var(--so-color-inverse) 62%, var(--so-color-on-inverse));
		background: linear-gradient(
			color-mix(in srgb, var(--beam) 62%, white) 0 2px, var(--beam) 2px 0.5rem,
			color-mix(in srgb, var(--beam) 48%, black) 0.5rem 0.75rem, color-mix(in srgb, var(--beam) 74%, black) 0.75rem 2rem,
			color-mix(in srgb, var(--beam) 70%, white) 2rem calc(2rem + 2px), var(--beam) calc(2rem + 2px) 100%
		);
		box-shadow: 0 0.35rem 0.6rem color-mix(in srgb, black 34%, transparent);
	}
	.tour__steps:where(.tour--layout-props *) { border: 0; background: var(--prop-open); color: var(--prop-open-ink); --tour-quiet: var(--prop-open-quiet); }
	.tour__step:where(.tour--layout-props *) { display: flex; flex-direction: column; align-items: stretch; border: 0; }
	.tour__step:where(.tour--layout-props *)::before { content: none; }
	.tour__step:where(.tour__step--held) { padding-block: var(--so-space-lg) var(--so-space-md); padding-inline: 4.5rem var(--so-space-md); }
	.tour__name {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 1.25);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.1;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		overflow-wrap: break-word;
	}
	:where(.tour__name) + .tour__text { margin-block-start: var(--so-space-xs); padding: 0; }
	.tour__stage:where(.tour__step--finished *) { margin: 0; flex: 1 1 auto; position: relative; inset: auto; }
	:where(.tour__step--finished .tour__stage) :global(.tour__picture) { display: block; width: 100%; height: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
	:where(.tour__step--finished) .tour__name { padding-inline: var(--so-space-md); margin-block-start: var(--so-space-md); }
	:where(.tour__step--finished) .tour__text { padding-inline: var(--so-space-md); padding-block-end: var(--so-space-lg); }
	/* A prop: an inner tube with pin holes sliding in an outer tube, a collar with its handle, and a plate at each end. */
	.tour__prop { position: absolute; inset-block: 0; inset-inline-start: 1.25rem; width: 2rem; --tube: linear-gradient(90deg, var(--prop-dark), var(--prop-light) 34%, var(--prop-steel) 58%, var(--prop-dark)); background: var(--tube) 50% 0 / 0.95rem 100% no-repeat; }
	:where(.tour__step--held:first-child) .tour__prop { background: linear-gradient(var(--prop-light) 2px, var(--prop-steel) 0) 50% 0 / 100% 0.5rem no-repeat, radial-gradient(circle, var(--prop-open) 0 0.13rem, transparent 0.16rem) 50% 0.75rem / 0.95rem 1.1rem repeat-y, var(--tube) 50% 0 / 0.75rem 100% no-repeat; }
	:where(.tour__step--held:first-child) .tour__prop::before {
		content: '';
		position: absolute;
		inset-block-end: 0;
		inset-inline: -0.15rem;
		height: 1.1rem;
		border-radius: 0.2rem;
		background: linear-gradient(90deg, var(--prop-dark), var(--prop-light) 34%, var(--prop-steel) 58%, var(--prop-dark));
	}
	:where(.tour__step--held:is(:last-child, :has(+ .tour__step--finished))) .tour__prop::after {
		content: '';
		position: absolute;
		inset-block-end: 0;
		inset-inline: -0.35rem;
		height: 0.6rem;
		background: linear-gradient(var(--prop-light) 2px, var(--prop-steel) 0);
	}
	@container tour (min-width: 640px) {
		:where(.tour__step--finished .tour__stage) :global(.tour__picture) { aspect-ratio: 2 / 1; }
	}
	@container tour (min-width: 1024px) {
		/* The bases stand on the sill. Keep space for a finished room only if we have its photograph. */
		.tour__steps:where(.tour--layout-props *) {
			display: flex;
			flex-wrap: wrap;
			flex: none;
			align-content: stretch;
			align-items: stretch;
			min-height: 14rem;
			border-block-end: 0.5rem solid color-mix(in srgb, currentColor 22%, var(--prop-open));
		}
		.tour__steps:where(.tour--layout-props *:has(> .tour__step--finished)) { min-height: 27rem; }
		.tour__step:where(.tour__step--held) { flex: calc(var(--tour-split) / var(--tour-held)) 1 0; min-width: min(100%, 14rem); container: bay / inline-size; padding-inline: 3.9rem var(--so-space-xs); padding-block: var(--so-space-xl); }
		.tour__step:where(.tour__step--finished) { flex: calc((12 - var(--tour-split)) / var(--tour-finished)) 1 0; min-width: min(100%, 16rem); }
		:where(.tour__step--finished .tour__stage) :global(.tour__picture) { aspect-ratio: auto; position: absolute; inset: 0; }
		.tour__stage:where(.tour__step--finished *) { min-height: 15rem; }
		:where(.tour__steps:has(> :nth-child(5))) .tour__step { flex: 1 1 16rem; }
		:where(.tour__steps:has(> :nth-child(5))) .tour__step--held { min-height: 16rem; }
		:where(.tour--layout-props .tour__steps:has(> :nth-child(5))) .tour__name { font-size: var(--so-text-h3-size); }
		:where(.tour--layout-props .tour__step--held) .tour__prop {
			inset-inline-start: 1rem;
			background:
				linear-gradient(var(--prop-light) 2px, var(--prop-steel) 0) 50% 0 / 100% 0.5rem no-repeat,
				linear-gradient(var(--prop-light) 2px, var(--prop-steel) 0) 50% 100% / 100% 0.6rem no-repeat,
				radial-gradient(circle, var(--prop-open) 0 0.13rem, transparent 0.16rem) 50% 0.75rem / 0.95rem 1.1rem no-repeat,
				var(--tube) 50% 100% / 1.1rem 56% no-repeat,
				radial-gradient(circle, var(--prop-open) 0 0.13rem, transparent 0.16rem) 50% 0.75rem / 0.95rem 1.1rem repeat-y,
				var(--tube) 50% 0 / 0.75rem 100% no-repeat;
		}
		:where(.tour--layout-props .tour__step--held) .tour__prop::before { content: ''; position: absolute; inset-inline: 0.2rem; inset-block: calc(44% - 0.6rem) auto; height: 1.2rem; border-radius: 0.2rem; background: linear-gradient(90deg, var(--prop-dark), var(--prop-light) 34%, var(--prop-steel) 58%, var(--prop-dark)); }
		:where(.tour--layout-props .tour__step--held) .tour__prop::after { content: ''; position: absolute; inset-inline: -0.35rem; inset-block: calc(44% - 0.12rem) auto; height: 0.3rem; border-radius: 0.2rem; background: var(--prop-dark); }
	}
	@container bay (max-width: 11.5rem) {
		.tour__name { font-size: min(var(--so-text-h3-size), 13cqi); }
	}
	/*
	 * Built: one view, photographed at each stage. The pictures run from edge to edge and every one stops under the
	 * header, so the next slides up over it in the same place and the work grows as the page is scrolled. Each stage
	 * is named on a plate, in the sky from a tablet up and under the picture on a phone.
	 */
	.tour:where(.tour--layout-built) { padding-block: var(--so-space-xl) 0; }
	.tour__inner:where(.tour--layout-built *) { max-width: none; padding-inline: 0; gap: var(--so-space-lg); }
	.tour__intro:where(.tour--layout-built *) { box-sizing: border-box; width: 100%; max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); margin-inline: auto; padding-inline: var(--so-container-gutter); }
	:where(.tour--layout-built) .tour__heading:where(h1) { font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); }
	.tour__layout:where(.tour--layout-built *) { display: block; }
	.tour__steps:where(.tour--layout-built *) { display: grid; gap: 0; border: 0; }
	.tour__step:where(.tour--layout-built *) { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr; gap: 0; margin: 0; padding: 0; border: 0; background: var(--so-color-accent); color: var(--so-color-on-accent, var(--so-color-text)); }
	.tour__step:where(.tour--layout-built *)::before { content: none; }
	.tour__stage:where(.tour--layout-built *) { position: relative; inset: auto; grid-column: 1; width: 100%; height: min(100cqi, 55svh); max-height: calc(100svh - var(--so-header-offset, 4.5rem)); margin: 0; overflow: hidden; }
	:where(.tour--layout-built .tour__stage) :global(:is(picture, img, .so-img--placeholder)) { position: absolute; inset: 0; display: block; width: 100%; height: 100%; max-width: none; aspect-ratio: auto; object-fit: cover; object-position: 63% 60%; border-radius: 0; }
	.tour__plate { grid-column: 1; display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: var(--so-space-2xs); padding: var(--so-space-md) var(--so-container-gutter) var(--so-space-lg); }
	.tour__name:where(.tour--layout-built *) { grid-area: auto; font-size: calc(1.25 * var(--so-text-h3-size)); }
	.tour__text:where(.tour--layout-built *) { grid-area: auto; margin: 0; padding: 0; color: inherit; }
	/* A missing shot becomes a ruled line that scrolls with the page. */
	.tour__step:where(.tour--layout-built :not(:has(.tour__stage))) { border-block-start: 1px solid var(--tour-rule, var(--so-color-border)); }
	/* A screen too short for a picture and its plate together leaves them to scroll by, as reduced motion does. */
	@media screen and (prefers-reduced-motion: no-preference) and (min-height: 40rem) {
		.tour__step:where(.tour--layout-built .tour__steps--over:not(:has(> .tour__step > .tour__plate:only-child)) > *) { position: sticky; inset-block-start: var(--so-header-offset, 4.5rem); }
	}
	@container tour (min-width: 48rem) {
		.tour__step:where(.tour--layout-built *) { grid-template-rows: auto; }
		.tour__stage:where(.tour--layout-built *) { grid-area: 1 / 1; height: min(1cqi * var(--tour-frame), 100svh - var(--so-header-offset, 4.5rem)); }
		:where(.tour--layout-built .tour__stage) :global(:is(picture, img, .so-img--placeholder)) { object-position: 50% 62%; }
		.tour__plate { z-index: 1; grid-area: 1 / 1; align-self: start; justify-self: end; box-sizing: border-box; width: min(24rem, 34cqi); margin-block: var(--so-space-lg); margin-inline: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2); padding: var(--so-space-md); background: var(--so-color-accent); }
	}
	.tour__plate:where(:only-child) { width: 100%; max-width: var(--so-container-content); margin-inline: auto; background: none; color: inherit; }
	.tour__label:where(.tour__step *) { cursor: auto; color: inherit; }
	.tour__caption { padding: var(--so-space-sm); color: var(--so-color-text); font-weight: var(--so-text-h3-weight); }
	@media not print {
		/* Give a step with no picture the full width while its neighbours are closed. */
		:where(:global(.so-js)) .tour__stage:where(:has(.tour__figure):not(:has(.tour__figure:not(.so-state-off)))) { display: none; }
	}
	@media print {
		.tour__stage { position: static; gap: var(--so-space-md); }
		.tour__figure, .tour__step { break-inside: avoid; }
	}
	@media (forced-colors: active) { .tour__eyebrow::before { background: Highlight; } :where(.tour__step) :global(.tour__trigger)::before { background: Highlight; } }
</style>
