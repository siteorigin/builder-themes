<script>
	/** The first visible item leads. Promote a story by reordering the list. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From the oak board',
		headingLevel = 'h2',
		lead = 'One length of oak, two pieces for the house.',
		items = [],
		wholeCard = true,
		variant_finish = 'shelf',
		variant_shape = 'wide',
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

	const linked = (item) => has(item.linkLabel) && has(item.link);
	const copy = (item) => has(item.title) || has(item.description) || linked(item);
	const visible = (item) => has(item.image) || copy(item);
	const entries = $derived(items.filter(visible));
	const count = $derived(entries.length);
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived('h' + (has(heading) ? Math.min(level + 1, 6) : level));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`,
		`bento--finish-${variant_finish}`, `bento--shape-${variant_shape}`, so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['bento__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['bento__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['bento__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul class={['bento__grid', count > 2 && count !== 4 && 'bento__grid--stack', count === 2 && 'bento__grid--pair', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if visible(item)}
						{@const leadItem = item === entries[0]}
						{@const tail = count - entries.indexOf(item)}
						<li
							class={[
								'bento__card', leadItem && 'bento__featured', linked(item) && wholeCard && 'bento__card--linked',
								(count === 7 && tail <= 4 || (count === 5 || count === 8) && tail <= 2) && 'bento__card--half',
								leadItem ? so_o?.featured : so_o?.card, leadItem ? so_oi?.[item.id]?.featured : so_oi?.[item.id]?.card
							]}
						>
							{#if has(item.image)}
								<div class="bento__frame">
									<SoImage
										image={item.image} eager={so_eager}
										sizes={leadItem ? 'auto, (min-width: 900px) 67vw, 100vw' : 'auto, (min-width: 900px) 36vw, (min-width: 580px) 50vw, 100vw'}
										class={[
											'bento__picture', leadItem ? so_o?.featuredImage : so_o?.cardImage,
											leadItem ? so_oi?.[item.id]?.featuredImage : so_oi?.[item.id]?.cardImage
										]}
									/>
								</div>
							{/if}
							{#if copy(item)}
								<div class={['bento__body', leadItem ? so_o?.featuredBody : so_o?.cardBody, leadItem ? so_oi?.[item.id]?.featuredBody : so_oi?.[item.id]?.cardBody]}>
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.description)}
										<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
									{/if}
									{#if linked(item)}
										<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['bento__link', so_o?.action, so_oi?.[item.id]?.action]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.bento {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.bento:where(.bento--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.bento:where(.bento--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .bento:where(:not(:has(.bento__inner > *))) {
		display: none;
	}
	.bento__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: window-grid / inline-size;
	}
	.bento__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.bento--tone-inverse) .bento__eyebrow {
		color: var(--so-color-accent);
	}
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bento__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.bento--tone-inverse) .bento__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
	}
	.bento__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:where(.bento--finish-panel) .bento__card {
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		background: var(--so-color-surface);
	}
	:where(.bento--finish-panel.bento--tone-inverse) .bento__card {
		background: var(--so-color-inverse);
	}
	:where(.bento--finish-shelf) .bento__card:where(:not(:has(.bento__frame))) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	.bento__frame {
		overflow: hidden;
	}
	:where(.bento__frame) :global(.bento__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.bento--shape-square .bento__card:not(.bento__featured)) :global(.bento__picture) {
		aspect-ratio: 1;
	}
	:where(.bento--shape-portrait .bento__card:not(.bento__featured)) :global(.bento__picture) {
		aspect-ratio: 4 / 5;
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: start;
		row-gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
	}
	:where(.bento--finish-panel) .bento__body {
		padding: var(--so-space-lg);
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.bento__featured) .bento__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bento__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		max-width: 36rem;
		color: var(--so-color-muted);
	}
	:where(.bento--tone-inverse) .bento__text {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	:where(.bento--tone-inverse) :global(.bento__link) {
		color: var(--so-color-on-inverse);
	}
	.bento__card--linked {
		position: relative;
		isolation: isolate;
	}
	:global(:where(html:not([data-so-editing]))) :where(.bento__card--linked) :global(.bento__link)::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset: 0;
	}
	:where(.bento__card--linked) :global(.bento__link:where(:focus-visible)) {
		outline: none;
	}
	.bento__card--linked:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	@media (hover: hover) {
		:where(.bento__card--linked:hover) .bento__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
			text-decoration-thickness: 1px;
		}
	}

	@container window-grid (36rem <= width < 54rem) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured,
		.bento__card:where(:nth-child(even):last-child) {
			grid-column: 1 / -1;
		}
		:where(.bento__featured) :global(.bento__picture) {
			aspect-ratio: 16 / 9;
		}
	}
	/* Six tracks give a wide lead and a stack of two, then full rows of pairs or threes for any list length. */
	@container window-grid (min-width: 54rem) {
		:where(.bento__grid--stack) .bento__featured:where(:not(:has(.bento__frame))) {
			justify-content: center;
		}
		.bento__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.bento__card {
			grid-column: span 2;
		}
		.bento__card--half {
			grid-column: span 3;
		}
		.bento__featured {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		:where(.bento__featured) :global(.bento__picture) {
			aspect-ratio: 5 / 2;
		}
		:where(.bento__grid--stack, .bento__grid--pair) .bento__featured {
			grid-column: 1 / span 4;
		}
		:where(.bento--layout-featured-end :is(.bento__grid--stack, .bento__grid--pair)) .bento__featured {
			grid-column: 3 / -1;
		}
		:where(.bento__grid--stack) .bento__featured {
			grid-row: 1 / span 2;
		}
		:where(:is(.bento__grid--stack, .bento__grid--pair) .bento__featured) .bento__frame {
			position: relative;
			flex: 1;
			min-height: 15rem;
		}
		:where(:is(.bento__grid--stack, .bento__grid--pair) .bento__featured) :global(.bento__picture) {
			position: absolute;
			inset: 0;
			height: 100%;
			aspect-ratio: auto;
		}
	}
</style>
