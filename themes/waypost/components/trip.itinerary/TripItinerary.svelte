<script>
	/**
	 * An ordered itinerary on a time rail: a time or day at the start of each step, a continuous hairline with a square
	 * node, then the step's title, place, text and an optional inclusion such as "Lunch included". On a wide screen the
	 * heading sits in a rail beside the steps; on a phone each step's time sits above its title. A step needs a title;
	 * everything else is left out when empty.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A day in the valley',
		headingLevel = 'h2',
		lead = 'Walk the river path, stop for lunch at the village market and spend the afternoon at the pottery.',
		items,
		stickyIntro = true,
		timeAbove = false,
		customLine = false,
		lineColour = 'var(--so-color-brand)',
		note = 'Times are indicative and can change with the weather.',
		variant_layout = 'rail',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const steps = $derived((items ?? []).filter((item) => has(item.title)));
	const railTimes = $derived(!timeAbove && steps.some((step) => has(step.time) && fitsRail(step.time)));
	const paired = $derived(variant_layout === 'rail' && hasIntro && steps.length > 0);
	const hasMain = $derived(steps.length > 0 || has(note));
	/**
	 * Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. With
	 * no heading shown, the titles take the heading's own level and head the section themselves, never above Heading 2.
	 */
	const stepHeading = $derived(`h${Math.min(Math.max(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 2), 6)}`);
	/** A bare time or range ("09:30", "٠٩:٣٠–١٠:٣٠") reads left to right in any script, so right-to-left prose cannot reorder it. */
	const CLOCK = /^[\p{N}:.,\s\u00a0\u202f–—-]+$/u;
	/**
	 * What fits the time rail beside the node: a clock time, or a short day such as "Day 2" (two words of eight
	 * characters at most). Anything longer ("Day 1 to 2, by the evening ferry") sits above the title at every width.
	 */
	const fitsRail = (time) => time.trim().length <= 8 && (CLOCK.test(time) || time.trim().split(/\s+/).length <= 2);
</script>

{#if hasIntro || hasMain || so_editing}
	<section
		class={['trip', 'so-section', `trip--tone-${variant_tone}`, `trip--layout-${variant_layout}`, paired && 'trip--paired', stickyIntro && 'trip--sticky', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['trip__wrap', so_o?.wrap]}>
			<div class={['trip__inner', so_o?.container]}>
				{#if hasIntro}
					<div class={['trip__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['trip__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['trip__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['trip__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if hasMain}
					<div class={['trip__main', so_o?.body]}>
						{#if steps.length > 0}
							<ol
								class={['trip__list', railTimes && 'trip__list--timed', so_o?.list]}
								role="list"
								style:--trip-line={customLine ? lineColour : undefined}
							>
								{#each items ?? [] as step (step.id)}
									{#if steps.includes(step)}
										<li class={['trip__step', has(step.time) && !fitsRail(step.time) && 'trip__step--time-above', so_o?.step, so_oi?.[step.id]?.step]}>
											{#if has(step.time)}<p data-so-text={so_text?.('items.time', step.id)} class={['trip__time', so_o?.time, so_oi?.[step.id]?.time]}>{#if CLOCK.test(step.time)}<bdo dir="ltr">{step.time}</bdo>{:else}{step.time}{/if}</p>{/if}
											<span class="trip__rail" aria-hidden="true"><span class={['trip__node', so_o?.node]}></span></span>
											<div class={['trip__content', so_o?.stepContent, so_oi?.[step.id]?.stepContent]}>
												<svelte:element this={stepHeading} data-so-text={so_text?.('items.title', step.id)} class={['trip__title', so_o?.title, so_oi?.[step.id]?.title]}>{step.title}</svelte:element>
												{#if has(step.place)}<p data-so-text={so_text?.('items.place', step.id)} class={['trip__place', so_o?.place, so_oi?.[step.id]?.place]}>{step.place}</p>{/if}
												{#if has(step.text)}<SoRichText data-so-text={so_text?.('items.text', step.id)} value={step.text} class={['trip__text', so_o?.text]} />{/if}
												{#if has(step.included)}<p data-so-text={so_text?.('items.included', step.id)} class={['trip__included', so_o?.included, so_oi?.[step.id]?.included]}>{step.included}</p>{/if}
												{#if has(step.image)}
													<figure class={['trip__figure', so_o?.figure, so_oi?.[step.id]?.figure]}>
														<div class="trip__frame">
															<SoImage image={step.image} sizes="(min-width: 768px) 510px, 100vw" class={['trip__photo', so_o?.photo, so_oi?.[step.id]?.photo]} />
														</div>
														{#if has(step.caption)}<figcaption data-so-text={so_text?.('items.caption', step.id)} class={['trip__caption', so_o?.caption]}>{step.caption}</figcaption>{/if}
													</figure>
												{/if}
												{#if has(step.linkLabel) && (has(step.link) || so_editing)}
													<SoLink link={step.link} appearance="text" data-so-text={so_text?.('items.linkLabel', step.id)} class={['trip__action', so_o?.action, so_oi?.[step.id]?.action]}>{step.linkLabel}</SoLink>
												{/if}
											</div>
										</li>
									{/if}
								{/each}
							</ol>
						{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['trip__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{:else if !hasIntro}
					<!-- In Edit only: a section with nothing in it yet keeps a place to click, so steps can be added. -->
					<p class="trip__empty">Add a heading or steps to show the itinerary.</p>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* In Edit only, a section with nothing in it yet: a quiet place to click. */
	.trip__empty {
		margin: 0;
		grid-column: 1 / -1;
		padding: var(--so-space-xl);
		border: 1px dashed var(--trip-rule);
		color: var(--trip-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	.trip {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--trip-rule: var(--so-color-border);
		--trip-muted: var(--so-color-muted);
		--trip-accent: var(--so-color-brand);
		--trip-node: 1.5rem;
	}
	.trip:where(.trip--tone-muted) {
		background: var(--so-color-surface-alt);
		--trip-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.trip:where(.trip--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--trip-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--trip-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--trip-accent: var(--so-color-accent);
	}

	.trip__wrap {
		container: itinerary / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.trip__inner {
		--trip-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
	.trip__intro {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.trip__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--trip-accent);
	}
	.trip__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.trip__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--trip-muted);
	}

	.trip__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.trip__list {
		--trip-time: 5.5;
		container: stops / inline-size;
		margin: 0;
		padding: 0;
		list-style: none;
	}


	/* A step: the time, the rail's node, then the content. On a phone the time sits above the title, beside the rail. */
	.trip__step {
		display: grid;
		grid-template-columns: var(--trip-node) minmax(0, 1fr);
		grid-template-areas: 'node time' 'node content';
		column-gap: var(--so-space-md);
	}
	.trip__time {
		grid-area: time;
		padding-block-end: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--trip-accent);
	}
	.trip__rail {
		position: relative;
		grid-area: node;
		display: flex;
	}
	.trip__node {
		position: relative;
		align-self: start;
		flex: none;
		inline-size: 0.6rem;
		max-inline-size: 100%;
		block-size: 0.6rem;
		margin-block-start: 0.75rem;
		margin-inline: auto;
		background: var(--trip-accent);
	}
	.trip__rail::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(50% - 0.5px);
		width: 1px;
		background: var(--trip-line, var(--trip-rule));
	}
	/* The rail starts at the first node and ends at the last, and a lone step draws no line. */
	:where(.trip__step:first-child) .trip__rail::before {
		inset-block-start: 1.05rem;
	}
	:where(.trip__step:last-child) .trip__rail::before {
		inset-block-end: auto;
		height: 1.05rem;
	}
	:where(.trip__step:first-child:last-child) .trip__rail::before {
		display: none;
	}

	.trip__content {
		grid-area: content;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-end: var(--so-space-xl);
	}
	:where(.trip__step:last-child) .trip__content {
		padding-block-end: 0;
	}
	.trip__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.trip__place,
	.trip__included,
	.trip__caption,
	.trip__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.trip__place,
	.trip__caption {
		color: var(--trip-muted);
	}
	:where(.trip__content) :global(.trip__text) {
		max-width: min(100%, 60ch);
		color: var(--trip-muted);
	}
	:where(.trip--tone-default, .trip--tone-muted) :where(.trip__content) :global(.trip__text) {
		color: var(--so-color-text);
	}
	.trip__included {
		padding: var(--so-space-xs);
		border: 1px solid var(--trip-rule);
	}
	.trip__note {
		max-width: min(100%, 60ch);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--trip-rule);
		color: var(--trip-muted);
	}

	:where(.trip--layout-compact) .trip__content {
		gap: var(--so-space-xs);
		padding-block-end: var(--so-space-md);
	}
	:where(.trip--layout-compact) .trip__title {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-family: var(--so-text-body-family);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	.trip__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		max-width: 32rem;
		margin: var(--so-space-xs) 0 0;
	}
	.trip__frame {
		overflow: clip;
	}
	:where(.trip__frame) :global(.trip__photo) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.trip__content) :global(.trip__action) {
		min-block-size: 44px;
	}

	@container stops (min-width: 32rem) {
		:where(.trip__list--timed) .trip__step {
			grid-template-columns: min(30%, calc(var(--trip-time) * 1rem)) var(--trip-node) minmax(0, 1fr);
			grid-template-areas: 'time node content';
		}
		:where(.trip__list--timed) .trip__time {
			padding-block-end: 0;
		}
		/* A time too long for the rail leaves its column empty and sits above the title, as on a phone, so the rail
		   and every step's content stay in line. */
		:where(.trip__list--timed) .trip__step:where(.trip__step--time-above) {
			grid-template-areas: '. node time' '. node content';
		}
		:where(.trip__step--time-above) .trip__time {
			padding-block-end: var(--so-space-xs);
		}
	}
	@container itinerary (min-width: 58rem) {
		:where(.trip--paired) .trip__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--trip-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.trip--paired.trip--sticky) .trip__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-xl));
		}
	}
</style>
