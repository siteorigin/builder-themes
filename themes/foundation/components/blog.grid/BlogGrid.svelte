<script>
	/**
	 * Post grid: the newest entries of a collection as cards. The Builder fills `items` from the collection, category,
	 * tag and count chosen; the component only draws them.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest articles',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 3,
		items = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived(items.filter((item) => has(item.pageLink)));
</script>

<section class={['post-grid', 'so-section', `post-grid--tone-${variant_tone}`, `post-grid--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="post-grid__inner">
		{#if hasIntro}
			<div class="post-grid__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="post-grid__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['post-grid__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="post-grid__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			<ul class={['post-grid__grid', so_o?.grid]}>
				{#each entries as item (item.id)}
					<li class="post-grid__item">
						<article class={['post-grid__card', so_o?.card]}>
							{#if has(item.image)}
								<SoImage image={item.image} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['post-grid__image', so_o?.cardImage]} />
							{/if}
							{#if has(item.category)}<p class={['post-grid__category', so_o?.cardCategory]}>{item.category}</p>{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['post-grid__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink>
							{#if has(item.dateLabel) || has(item.byline)}
								<p class={['post-grid__meta', so_o?.cardMeta]}>
									{#if has(item.dateLabel)}
										<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
									{/if}
									{#if has(item.byline)}<span>{item.byline}</span>{/if}
								</p>
							{/if}
							{#if has(item.excerpt)}<p class={['post-grid__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
						</article>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.post-grid {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.post-grid:where(.post-grid--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.post-grid:where(.post-grid--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.post-grid__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.post-grid__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.post-grid__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.post-grid__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.post-grid__lead {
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

	/* One column on phones, two on tablets, three (or the layout's two or four) from desktop. */
	.post-grid__grid {
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: var(--so-space-xl);
	}
	.post-grid__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding: var(--so-space-md);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
	}
	:where(.post-grid__card) :global(.post-grid__image) {
		width: 100%;
		margin-block-end: var(--so-space-xs);
		aspect-ratio: 3/2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.post-grid__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.post-grid__card) :global(.post-grid__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.post-grid__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.post-grid__text {
		color: var(--so-color-muted);
	}

	:where(.post-grid--tone-inverse) .post-grid__eyebrow,
	:where(.post-grid--tone-inverse) .post-grid__category {
		color: var(--so-color-accent);
	}
	:where(.post-grid--tone-inverse) .post-grid__lead,
	:where(.post-grid--tone-inverse) .post-grid__meta,
	:where(.post-grid--tone-inverse) .post-grid__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.post-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.post-grid__lead {
			margin-block-start: var(--so-space-md);
		}
		.post-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.post-grid--layout-two-columns) .post-grid__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.post-grid--layout-four-columns) .post-grid__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.post-grid__card) :global(a.post-grid__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}
	/* Wherever a finger can tap, the whole card follows its title's link; under a mouse alone its picture and text stay their own. */
	@media (any-pointer: coarse) {
		.post-grid__card {
			position: relative;
			isolation: isolate;
		}
		:where(.post-grid__card) :global(a.post-grid__title.so-stretched-link)::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
	}
</style>
