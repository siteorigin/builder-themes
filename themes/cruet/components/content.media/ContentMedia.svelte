<script>
	/**
	 * A story block (where it came from, how it is made, the room it is served in): a 3:2 picture on a paper mat beside a
	 * ruled column of copy with a short italic note, then a dotted list of points and up to two actions. The copy
	 * column hangs from a masthead rule; with Image last the picture takes the end side from desktop up.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		body = [],
		note = '',
		points,
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

{#snippet picture()}
	<figure class={['media__frame', so_o?.frame]}>
		<SoImage {image} eager={so_eager} sizes="100vw" class={['media__image', so_o?.media]} />
	</figure>
{/snippet}

<section
	class={['media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if variant_layout !== 'media-end'}{@render picture()}{/if}
		<div class={['media__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['media__note', so_o?.note]}>{note}</p>{/if}
			{#if has(points)}
				<ul class={['media__points', so_o?.points]}>
					{#each points as point (point.id)}
						<li class="media__point">
							<span class={['media__mark', so_o?.mark, so_oi?.[point.id]?.mark]}><SoIcon name="check" class="media__check" /></span>
							<span data-so-text={so_text?.('points.text', point.id)}>{point.text}</span>
						</li>
					{/each}
				</ul>
			{/if}
			{#if has(actionLabel) || has(linkLabel)}
				<div class={['media__actions', so_o?.actions]}>
					{#if has(actionLabel)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
					{#if has(linkLabel)}
						<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
		{#if variant_layout === 'media-end'}{@render picture()}{/if}
	</div>
</section>

<style>
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.media {
		padding-block: var(--so-space-section);
	}
	/* The Container's split: how many of twelve columns the picture takes beside the copy, on the site grid from desktop up. */
	.media__inner {
		--media-split: 7;
		--media-rule: color-mix(in srgb, currentColor 40%, transparent);
		display: grid;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	@media (min-width: 1024px) {
		.media__inner {
			--media-columns: max(2, var(--so-grid-columns));
			--media-span: round(max(1, min(var(--media-columns) - 1, var(--media-columns) * var(--media-split) / 12)), 1);
			--media-line: calc(var(--media-span) + 1);
			grid-template-columns: repeat(var(--media-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.media__frame {
			grid-row: 1;
			grid-column: 1 / var(--media-line);
		}
		.media__content {
			grid-row: 1;
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__inner {
			--media-line: calc(var(--media-columns) - var(--media-span) + 1);
		}
		:where(.media--layout-media-end) .media__frame {
			grid-column: var(--media-line) / -1;
		}
		:where(.media--layout-media-end) .media__content {
			grid-column: 1 / var(--media-line);
		}
	}
	/* The picture: 3:2 on a paper mat. */
	.media__frame {
		min-inline-size: 0;
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	:where(.media--tone-inverse) .media__frame {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.media__frame) :global(.media__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 3 / 2;
		min-block-size: 0;
		object-fit: cover;
	}
	:where(.media__frame) :global(.so-img--placeholder) {
		display: grid;
		place-items: center;
		border: 0;
		background: color-mix(in srgb, currentColor 7%, transparent);
		color: color-mix(in srgb, currentColor 55%, transparent);
	}

	/* The copy: a masthead rule, then the eyebrow, heading, text, an italic note and the points. */
	.media__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
	}
	.media__content::before {
		content: '';
		align-self: stretch;
		block-size: 5px;
		margin-block-end: var(--so-space-lg);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	.media__eyebrow {
		margin: 0 0 var(--so-space-xs);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.media__heading {
		max-inline-size: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.media__content) > :global(.media__body) {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-md);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.media--tone-default, .media--tone-muted) :global(.media__body) {
		color: var(--so-color-muted);
	}
	/* A short note in the display italic, like a line pencilled on a menu: set off by a dotted rule. */
	.media__note {
		align-self: stretch;
		max-inline-size: 32em;
		margin-block-start: var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px dotted var(--media-rule);
		font-family: var(--so-text-h3-family);
		font-style: italic;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-body-weight);
		color: var(--so-surface-ink, var(--so-color-brand-strong));
	}
	:where(.media--tone-muted, .media--tone-default) .media__note {
		color: var(--so-color-text);
	}
	.media__points {
		align-self: stretch;
		display: grid;
		margin-block-start: var(--so-space-lg);
	}
	.media__point {
		display: flex;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		border-block-start: 1px dotted var(--media-rule);
	}
	.media__point:where(:last-child) {
		border-block-end: 1px dotted var(--media-rule);
	}
	.media__mark {
		display: inline-flex;
		flex: none;
		color: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.media--tone-inverse) .media__mark {
		color: var(--so-color-accent);
	}
	:where(.media__mark) :global(.media__check) {
		inline-size: 1em;
		block-size: 1em;
		transform: translateY(0.15em);
	}
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
		margin-block-start: var(--so-space-xl);
	}
	:where(.media__actions) > :global(.media__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		padding-inline: 0;
	}
</style>
