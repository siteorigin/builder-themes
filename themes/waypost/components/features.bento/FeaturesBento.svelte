<script>
	// A wide spread above a ruled grid. Without a photograph the lead becomes a title and a short reading column.
	import SoAction from '../runtime/Action.svelte';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Around the house and garden',
		headingLevel = 'h2',
		lead = 'The house is small enough to know by the second morning, and open to guests all day.',
		featureTitle = 'The walled garden',
		featureText = 'Gravel paths, clipped hedges and a bench that catches the last of the sun. The gate to the river path is in the far corner.',
		featureImage = null,
		featureLabel = '',
		featureLink = null,
		showWhole = false,
		enlarge = false,
		items,
		variant_tone = 'default',
		variant_layout = 'default',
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

	const uid = $props.id();
	const featuredLink = $derived(has(featureLabel) && (has(featureLink) || so_editing));
	const hasFeaturedCopy = $derived(has(featureTitle) || has(featureText) || featuredLink);
	const hasFeaturedSplit = $derived(hasFeaturedCopy && has(featureImage));
	const hasFeature = $derived(hasFeaturedCopy || has(featureImage));
	const linked = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const copy = (item) => has(item.title) || has(item.description) || linked(item);
	const total = $derived((items ?? []).filter((item) => has(item.image) || copy(item)).length);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${Math.min(has(heading) ? level + 1 : level, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || hasFeature || total || so_editing}
	<section
		class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, showWhole && 'bento--whole', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['bento__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['bento__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if hasFeature || total}
				<ul
					class={['bento__grid', so_o?.grid]} role="list"
					style:--bento-count={Math.max(1, total)}
					style:--bento-columns={total === 4 || total === 8 ? 2 : 3}
					style:--bento-wide={total > 6 ? 4 : total === 4 ? 2 : 3}
				>
					{#if hasFeature}
						<li class={['bento__featured', hasFeaturedSplit && 'bento__featured--split', so_o?.featured]}>
							{#if has(featureImage)}
								<div class={[
									'bento__frame',
									hasFeaturedSplit && (variant_layout === 'featured-end' ? so_o?.endPicture : so_o?.featuredPicture)
								]}>
									<SoAction mode={enlarge ? 'image' : 'none'} image={featureImage} group={[uid, 'places']}>
										<div class="bento__crop">
											<SoImage image={featureImage} eager={so_eager} sizes={hasFeaturedSplit ? '(min-width: 768px) 65vw, 100vw' : '100vw'} class={['bento__featured-image', so_o?.featuredImage]} />
										</div>
									</SoAction>
								</div>
							{/if}
							{#if hasFeaturedCopy}
								<div class={[
									'bento__body',
									!has(featureImage) && has(featureTitle) && (has(featureText) || featuredLink) && 'bento__body--spread',
									hasFeaturedSplit && (variant_layout === 'featured-end' ? so_o?.endCopy : so_o?.featuredCopy),
									so_o?.featuredBody
								]}>
									{#if has(featureTitle)}<svelte:element this={itemHeading} data-so-text={so_text?.('featureTitle')} class={['bento__title', so_o?.featureTitle]}>{featureTitle}</svelte:element>{/if}
									{#if has(featureText)}<p data-so-text={so_text?.('featureText')} class={['bento__text', so_o?.featureText]}>{@render prose(featureText)}</p>{/if}
									{#if featuredLink}
										<SoLink link={featureLink} appearance="text" data-so-text={so_text?.('featureLabel')} class="bento__link">{featureLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
					{#each items as item (item.id)}
						{#if copy(item) || has(item.image)}
							<li class={[
								'bento__card', total === 1 && has(item.image) && copy(item) && 'bento__card--alone',
								so_o?.card, so_oi?.[item.id]?.card
							]}>
								{#if has(item.image)}
									<SoAction mode={enlarge ? 'image' : 'none'} image={item.image} group={[uid, 'places']}>
										<div class="bento__crop">
											<SoImage image={item.image} sizes="auto, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
										</div>
									</SoAction>
								{/if}
								{#if copy(item)}
									<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
										{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
										{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
										{#if linked(item)}
											<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/*
	 * Waypost's bento: a ruled mosaic. The featured item leads as a wide split (copy beside a 3:2 picture), the others
	 * follow as hairline-topped cells, each picture above its text at the same ratio. No boxes, no shadow.
	 */
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--bento-rule: var(--so-color-border);
		--bento-muted: var(--so-color-muted);
		--bento-accent: var(--so-color-brand);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--bento-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
		--bento-muted: var(--so-color-muted);
		--bento-accent: var(--so-color-brand);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--bento-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--bento-accent: var(--so-color-accent);
	}

	.bento {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
	}
	.bento__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.bento__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--bento-accent);
	}
	.bento__heading {
		max-width: 18ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bento__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--bento-muted);
	}

	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.bento__featured {
		grid-column: 1 / -1;
		--bento-split: 5;
		--bento-end-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--bento-rule);
	}
	.bento__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--bento-rule);
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.bento__text {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--bento-muted);
	}
	:where(.bento__body) :global(.bento__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-inline-size: 100%;
	}
	.bento__frame {
		min-inline-size: 0;
	}
	.bento__crop {
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	:where(.bento__crop) :global(.bento__featured-image),
	:where(.bento__crop) :global(.bento__card-image) {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.bento--whole) :global(.bento__featured-image),
	:where(.bento--whole) :global(.bento__card-image) {
		object-fit: contain;
	}

	@container (min-width: 36rem) {
		.bento__grid {
			grid-template-columns: repeat(min(2, var(--bento-count)), minmax(0, 1fr));
		}
		.bento__card--alone {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			gap: var(--so-grid-gutter);
			align-items: start;
		}
		.bento__featured--split,
		.bento__body--spread {
			display: grid;
			grid-template-columns:
				minmax(0, calc((100% - var(--so-grid-gutter)) * var(--bento-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.bento__body--spread) .bento__title {
			grid-row: 1 / span 2;
		}
		:where(.bento__body--spread) :global(.bento__link) {
			justify-self: start;
		}
		:where(.bento__featured--split) .bento__frame {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.bento__featured--split) .bento__body {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.bento--layout-featured-end) .bento__featured--split {
			grid-template-columns:
				minmax(0, calc((100% - var(--so-grid-gutter)) * (12 - var(--bento-end-split)) / 12))
				minmax(0, 1fr);
		}
		:where(.bento--layout-featured-end .bento__featured--split) .bento__body {
			grid-column: 2;
		}
		:where(.bento--layout-featured-end .bento__featured--split) .bento__frame {
			grid-column: 1;
		}
	}
	@container (min-width: 56rem) {
		.bento__grid {
			grid-template-columns: repeat(min(var(--bento-columns), var(--bento-count)), minmax(0, 1fr));
		}
	}
	@container (min-width: 70rem) {
		.bento__grid {
			grid-template-columns: repeat(min(var(--bento-wide), var(--bento-count)), minmax(0, 1fr));
		}
	}
</style>
