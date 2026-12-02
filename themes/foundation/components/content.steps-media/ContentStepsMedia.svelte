<script>
	/**
	 * Steps with pictures: a column of steps beside a picture that stays in view. Choosing a step opens its description
	 * and shows its own picture; one step is open at a time, the first until the visitor chooses another.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'From first call to finished project',
		headingLevel = 'h2',
		lead = 'Three clear stages, each with a picture of what it looks like in practice.',
		steps = [],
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	/** The step the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(steps, chosen, 0));

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="tour__inner">
		{#if hasIntro}
			<div class="tour__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="tour__lead">{lead}</p>{/if}
			</div>
		{/if}
		<div class="tour__layout">
			<ol class="tour__steps">
				{#each steps as step (step.id)}
					<li class={['tour__step', 'so-surface', so_o?.step, so_oi?.[step.id]?.step]}>
						<SoLink data-so-text={so_text?.('steps.title', step.id)}
							appearance="plain"
							so_control
							class={['tour__trigger', so_o?.stepTitle]}
							onclick={() => (chosen = step.id)}
							aria-expanded={open === step.id}
							aria-controls={`${detailsId(step)} ${pictureId(step)}`}>{step.title}</SoLink
						>
						<div class={['tour__details', open !== step.id && 'so-state-off']} id={detailsId(step)}>
							<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
						</div>
					</li>
				{/each}
			</ol>
			<div class="tour__stage">
				{#each steps as step (step.id)}
					<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
						<SoImage
							image={step.image}
							sizes="(min-width: 1024px) 600px, (min-width: 768px) 50vw, 100vw"
							class={['tour__picture', so_o?.picture]}
						/>
					</figure>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	.tour {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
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
		max-width: 760px;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__eyebrow {
		color: var(--so-color-accent);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.tour__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}

	.tour__steps {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	/* Each step a light card, its title the button that opens it. */
	.tour__step {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		padding-inline: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
	}
	:where(.tour__step) :global(.tour__trigger) {
		--so-btn-fg: var(--so-color-text);
		justify-content: start;
		width: 100%;
		padding-block: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-align: start;
		color: var(--so-color-text);
	}
	.tour__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
	}

	:where(.tour__figure) :global(.tour__picture) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
	}

	/* From tablet the picture sits beside the steps and stays in view while they scroll past. */
	@media (min-width: 768px) {
		.tour__layout {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
			gap: var(--so-space-2xl);
		}
		.tour__stage {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
			align-self: start;
		}
		:where(.tour--layout-media-first) .tour__steps {
			order: 2;
		}
	}
	@media (min-width: 1024px) {
		.tour__lead {
			margin-block-start: var(--so-space-md);
		}
		.tour__layout {
			gap: var(--so-space-3xl);
		}
	}

	/* Printed, the steps and the pictures follow one another in their own order. */
	@media print {
		.tour__layout {
			grid-template-columns: minmax(0, 1fr);
		}
		.tour__stage {
			position: static;
		}
		:where(.tour--layout-media-first) .tour__steps {
			order: 0;
		}
	}
</style>
