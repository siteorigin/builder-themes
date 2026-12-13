<script>
	/**
	 * The opening for finished work: the pictures hang from the top of the page edge to edge, each longer than the last,
	 * the way hair goes from a crop to a braid, with its name and price under it. The words stand in the room the short
	 * ones leave. On a phone the pictures hang the same way, narrower, and the words follow under all of them. Without
	 * pictures it is a plain coloured opening.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How much off?',
		headingLevel = 'h1',
		lead = 'Cuts, colour and styling on Quay Street. Bring a picture or talk it through in the chair.',
		looks,
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'opening',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const shown = $derived((Array.isArray(looks) ? looks : []).filter((look) => has(look?.image)));
	/** How many columns the words take, and so how many of the pictures above them are the short ones. */
	const short = $derived(shown.length < 2 ? 0 : Math.ceil(shown.length / 2));
	/** A picture's length, 0 for the shortest to 1 for the longest: each step down is a little longer than the last. */
	const drop = (i) => (shown.length < 2 ? 1 : (i / (shown.length - 1)) ** 1.35).toFixed(3);
	/** How wide a picture is drawn: the long ones are square files cropped tall, so they are drawn wider than their column. */
	const wide = (i) => `(min-width: 768px) ${Math.round(Math.max(100 / shown.length, i < short ? 0 : 45))}vw, ${Math.round(Math.max(100 / shown.length, i < short ? 0 : 78))}vw`;
	/** A question of a few words is set as large as the room under the short pictures allows. */
	const brief = $derived(has(heading) && heading.length <= 20);
	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
</script>

{#snippet words(look)}
	{#if has(look.title)}<span data-so-text={so_text?.('looks.title', look.id)} class={['looks__title', so_o?.lookTitle]}>{look.title}</span>{/if}
	{#if has(look.detail)}<bdi data-so-text={so_text?.('looks.detail', look.id)} class="looks__detail">{look.detail}</bdi>{/if}
{/snippet}

{#if has(eyebrow) || has(heading) || has(lead) || shown.length || primary || secondary || so_editing}
<section
	class={['looks', 'so-section', `looks--tone-${variant_tone}`, !shown.length && 'looks--plain', shown.length === 1 && 'looks--single', shown.length > 4 && 'looks--many', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style:--looks-count={shown.length || 1} style:--looks-short={short || 1}
>
	<div class="looks__inner">
		{#if has(eyebrow) || has(heading) || has(lead) || primary || secondary}
			<div class={['looks__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="looks__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['looks__heading', brief && 'looks__heading--brief', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['looks__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if primary || secondary}
					<div class={['looks__actions', so_o?.actions]}>
						{#if primary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={so_o?.action}>{primaryLabel}</SoLink>{/if}
						{#if secondary}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={so_o?.secondaryAction}>{secondaryLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if shown.length}
			<!-- list-style: none drops the list in Safari; the role keeps it. -->
			<ul class="looks__list" role="list">
				{#each looks as look (look.id)}
					{@const i = shown.indexOf(look)}
					{#if i >= 0}
						<li class={['looks__look', i >= short && 'looks__look--long', so_o?.look, so_oi?.[look.id]?.look]} style:--looks-at={i + 1} style:--looks-drop={drop(i)}>
							<SoImage image={look.image} eager={so_eager} sizes={wide(i)} class={['looks__picture', so_o?.picture, so_oi?.[look.id]?.picture]} />
							<!-- The link is the words; its area is the picture's too. -->
							{#if has(look.link) && (has(look.title) || has(look.detail))}
								<SoLink link={look.link} appearance="plain" class="looks__link">{@render words(look)}</SoLink>
							{:else}
								{@render words(look)}
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.looks {
		--looks-length-step: 1;
		align-content: center;
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	/* The whole composition, which stands in the middle of a band made taller. */
	.looks__inner {
		display: grid;
	}
	.looks:where(.looks--tone-default) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.looks:where(.looks--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The pictures: no gap and no gutter, so the hair runs from edge to edge; each starts at the very top. */
	.looks__list {
		order: -1;
		display: grid;
		grid-template-columns: repeat(var(--looks-count), minmax(0, 1fr));
		align-items: start;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.looks__look,
	:where(.looks__look) :global(.looks__link) {
		display: grid;
		min-width: 0;
		color: inherit;
	}
	.looks__look {
		position: relative;
	}
	:where(.looks__look) :global(.looks__link) {
		min-block-size: 44px;
		align-content: start;
	}
	:where(.looks__look) :global(.looks__link):where(:focus-visible) {
		outline-offset: -2px;
	}
	:where(.looks__look) :global(.looks__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.looks__look) :global(.looks__picture) {
		display: block;
		width: 100%;
		height: calc(7rem + var(--looks-drop) * 12rem * var(--looks-length-step));
		margin-block-end: var(--so-space-xs);
		object-fit: cover;
		object-position: 50% 25%;
	}
	.looks__title,
	.looks__detail {
		padding-inline: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: 1.35;
		overflow-wrap: anywhere;
	}
	.looks__title {
		font-weight: var(--so-text-button-weight);
	}
	.looks__detail {
		text-align: match-parent;
		font-variant-numeric: tabular-nums;
	}
	@media (hover: hover) {
		.looks__title:where(:global(.looks__link:hover) .looks__title) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The words. */
	.looks__content {
		display: grid;
		container-type: inline-size;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-md);
		padding: var(--so-space-lg) var(--so-container-gutter) var(--so-space-xl);
	}
	.looks__eyebrow {
		color: var(--so-color-opening-label, currentColor);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.looks__eyebrow:where(.looks:not(.looks--tone-opening) .looks__content > .looks__eyebrow) {
		color: inherit;
	}
	.looks__heading {
		max-width: 15em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	.looks__heading:where(.looks__heading--brief) {
		font-size: clamp(var(--so-text-display-size), 14.5cqi, calc(var(--so-text-display-size) * 1.7));
		line-height: 1.02;
	}
	.looks__lead {
		max-width: 27em;
		text-wrap: pretty;
	}
	.looks__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-start: var(--so-space-xs);
	}
	.looks__content:where(.looks--plain .looks__content) {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-block: var(--so-space-section);
	}

	/* Keep a word and a price legible when the owner fills all six places. */
	@media (max-width: 559.98px) {
		.looks__list:where(.looks--many *) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			row-gap: var(--so-space-md);
		}
		:where(.looks--many .looks__look) :global(.looks__picture) {
			height: calc(7rem + var(--looks-drop) * 6rem * var(--looks-length-step));
		}
	}

	/* From a tablet up the long ones pass beside the words, which stand under the short ones. */
	@media (min-width: 768px) {
		.looks__inner:where(.looks:not(.looks--plain) > .looks__inner) {
			grid-template-columns: repeat(var(--looks-count), minmax(0, 1fr));
			grid-template-rows: auto 1fr;
		}
		/* The list shares the tracks so the short pictures still make room for the copy. */
		.looks__list {
			grid-area: 1 / 1 / 3 / -1;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
		}
		.looks__look {
			grid-column: var(--looks-at);
			grid-row: 1;
			align-self: start;
		}
		.looks__look:where(.looks__look--long) {
			grid-row: 1 / span 2;
			padding-block-end: var(--so-space-lg);
		}
		:where(.looks__look) :global(.looks__picture) {
			height: calc((13rem + var(--looks-drop) * 24rem * var(--looks-length-step)) * clamp(0.9, 100vw / 80rem, 1.35));
		}
		.looks__title,
		.looks__detail {
			padding-inline: var(--so-space-md);
		}
		:where(.looks__look:first-child) .looks__title,
		:where(.looks__look:first-child) .looks__detail {
			padding-inline-start: max(var(--so-container-gutter), min((100vw - var(--so-container-content)) / 2, 3.75rem));
		}
		.looks__title {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
		}
		.looks__content:where(.looks:not(.looks--plain) .looks__content) {
			z-index: 1;
			grid-row: 2;
			grid-column: 1 / span var(--looks-short);
			padding-block: var(--so-space-lg) var(--so-space-xl);
			/* In line with the header's words on a wide page, and no further in: the pictures run to the edge. */
			padding-inline: max(var(--so-container-gutter), min((100vw - var(--so-container-content)) / 2, 3.75rem)) var(--so-space-lg);
		}
		/* One portrait gets a column of its own. There are no short pictures to sit above the copy. */
		.looks__inner:where(.looks--single > *):where(:has(.looks__content)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.looks__list:where(.looks--single .looks__content + *) {
			grid-column: 2;
		}
		.looks__look:where(.looks--single .looks__list:only-child > *) {
			justify-self: center;
			width: min(100%, 40rem);
		}
		.looks__content:where(.looks--single *) {
			grid-row: 1 / span 2;
			align-content: center;
		}
	}
</style>
