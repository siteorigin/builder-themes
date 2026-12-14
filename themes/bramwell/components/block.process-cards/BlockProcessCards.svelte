<script>
	/**
	 * Process cards, Bramwell: the steps of one process in order, each a square picture with the instruction under it
	 * in large type and the step's name small beneath, the whole card one link to that step's page. Four go across a
	 * wide screen (three when there are three, six or nine) and two across a phone. The step whose page this is
	 * (`current`, the slug an entry layout binds to its own entry) stays in its place in the sequence, but as the
	 * current step: no link back to the page already open, `aria-current="step"`, and a label over its picture.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		items = [],
		current = '',
		currentLabel = 'You are here',
		titleLevel = 'h3',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// A cleared card leaves no gap in the sequence; the editing canvas keeps it to be filled in.
	const steps = $derived(Array.isArray(items) ? items.filter((item) => so_editing || has(item.title) || has(item.instruction) || has(item.image)) : []);
	const count = $derived(steps.length);
	/** Four across, or three when the steps come in threes, so the last row is never left with one alone. */
	const across = $derived(count % 4 === 0 ? 4 : count % 3 === 0 ? 3 : Math.min(count, 4));
	/** The step this page is for: only an exact, non-empty match, so a card on any other page stays a link. */
	const isHere = (item) => has(current) && typeof item.slug === 'string' && item.slug === current;
	/** A card goes somewhere when its link has a destination and the card has a name: its words, or its picture's alt text. */
	const named = (item) => has(item.title) || has(item.instruction) || (has(item.image) && has(item.image?.alt));
	const goes = (link) => typeof link?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(link.href);
</script>

{#if count}
<!-- role="list" keeps the list and its count for screen readers that drop it when the markers are hidden. -->
<ol
	role="list"
	class={['process', so_o?.root, className]}
	style:--process-across={across}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#each items as item (item.id)}
		{#if steps.includes(item)}
			{@const here = isHere(item)}
			{@const linked = !here && goes(item.link) && named(item)}
			<li class={['process__step', here && 'process__step--current', linked && 'process__step--linked', so_o?.step, so_oi?.[item.id]?.step]} aria-current={here ? 'step' : undefined}>
				<SoLink link={linked ? item.link : null} card="div" class="process__card">
					{#if has(item.image) || (here && has(currentLabel))}
						<!-- The current step's label lies on its picture's lower edge, so its words start level with the others'. -->
						<div class={['process__frame', has(item.image) && 'process__frame--picture']}>
							{#if has(item.image)}
								<SoImage image={item.image} sizes="auto, (min-width: 1024px) 25vw, 50vw" class={['process__picture', so_o?.picture, so_oi?.[item.id]?.picture]} />
							{/if}
							{#if here && has(currentLabel)}
								<p class={['process__here', so_o?.here]}>{currentLabel}</p>
							{/if}
						</div>
					{/if}
					{#if has(item.instruction)}
						<p data-so-text={so_text?.('items.instruction', item.id)} class={['process__instruction', so_o?.instruction, so_oi?.[item.id]?.instruction]}>{item.instruction}</p>
					{/if}
					{#if has(item.title)}
						<svelte:element this={titleLevel} data-so-text={so_text?.('items.title', item.id)} class={['process__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
					{/if}
				</SoLink>
			</li>
		{/if}
	{/each}
</ol>
{/if}

<style>
	.process {
		--process-columns: min(2, var(--process-across));
		display: grid;
		grid-template-columns: repeat(var(--process-columns), minmax(0, 1fr));
		gap: var(--so-space-lg) 4px;
		container: process / inline-size;
		width: 100%;
		min-width: 0;
		padding: 0;
		margin: 0;
		list-style: none;
		color: inherit;
	}
	@media (min-width: 768px) {
		.process {
			--process-columns: var(--process-across);
			row-gap: var(--so-space-xl);
		}
	}

	.process__step {
		display: flex;
		min-width: 0;
	}
	/* The card is the runtime link's element (an anchor, or a plain block for the current step). */
	:where(.process__step) :global(.process__card) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		color: inherit;
		text-decoration-line: none;
	}
	/* The focus ring is drawn inside the card, where a neighbour or the window's edge does not cut it off. */
	:where(.process__step) :global(.process__card:where(:focus-visible)) {
		outline-offset: -6px;
	}
	:where(.process__step) :global(.process__picture) {
		display: block;
		width: 100%;
		aspect-ratio: 1 / 1;
		object-fit: cover;
	}

	.process__instruction {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: balance;
	}
	@container process (min-width: 40rem) {
		.process__instruction {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
			text-transform: var(--so-text-h3-transform, none);
		}
	}

	/*
	 * The name of a step that links is underlined: always where nothing hovers (phones, tablets, a wide touch screen), and
	 * on a wide screen with a pointer under that pointer or with keyboard focus.
	 */
	.process__title {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.16em;
	}
	:where(.process__step--linked) .process__title {
		text-decoration-line: underline;
	}
	@media (min-width: 1024px) and (hover: hover) {
		:where(.process__step--linked:not(:hover, :has(:global(:focus-visible)))) .process__title {
			text-decoration-line: none;
		}
	}
	/* The current step is where the reader already is: its name reads in full ink and goes nowhere. */
	:where(.process__step--current) .process__title {
		color: inherit;
		font-weight: var(--so-text-h3-weight);
	}

	.process__frame {
		position: relative;
		display: flex;
		flex-direction: column;
	}
	/* The current step: a ruled label on the ground's ink, the stripe of the accent along its top. */
	.process__here {
		align-self: start;
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-sm);
		border-block-start: 4px solid var(--so-color-accent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.process__frame--picture) .process__here {
		position: absolute;
		inset-block-end: 0;
		inset-inline-start: 0;
		max-width: 100%;
	}
</style>
