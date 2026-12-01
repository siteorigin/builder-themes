<script>
	/**
	 * News list: the site's dated articles, newest first, which the Builder fills in from the site's pages. Each card is
	 * an article's title (its link), its date and byline, and its excerpt.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest news',
		headingLevel = 'h2',
		lead = '',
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
	const articles = $derived(items.filter((item) => has(item.pageLink)));
</script>

<section class={['news', 'so-section', `news--tone-${variant_tone}`, `news--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="news__inner">
		{#if hasIntro}
			<div class="news__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="news__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['news__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="news__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if articles.length > 0}
			<ul class={['news__grid', so_o?.grid]}>
				{#each articles as item (item.id)}
					<li class="news__item">
						<article class={['news__card', so_o?.card]}>
							<SoLink link={item.pageLink} appearance="plain" class={['news__title', 'so-stretched-link', so_o?.cardTitle]}>{item.title}</SoLink>
							{#if has(item.dateLabel) || has(item.byline)}
								<p class={['news__meta', so_o?.cardMeta]}>
									{#if has(item.dateLabel)}
										<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
									{/if}
									{#if has(item.byline)}<span>{item.byline}</span>{/if}
								</p>
							{/if}
							{#if has(item.excerpt)}<p class={['news__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
						</article>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.news {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.news:where(.news--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.news:where(.news--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.news__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.news__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.news__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.news--tone-inverse) .news__eyebrow {
		color: var(--so-color-accent);
	}
	.news__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.news__lead {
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
	:where(.news--tone-inverse) .news__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* One column on phones, two on tablets, three from desktop, unless the layout asks for fewer. */
	.news__grid {
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: var(--so-space-xl);
	}
	.news__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	:where(.news__card) :global(.news__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.news__meta {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.news__text {
		color: var(--so-color-muted);
	}
	:where(.news--tone-inverse) .news__meta,
	:where(.news--tone-inverse) .news__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.news__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.news__lead {
			margin-block-start: var(--so-space-md);
		}
		.news__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.news--layout-two-columns) .news__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Last, so it holds at every width. */
	:where(.news--layout-one-column) .news__grid {
		grid-template-columns: repeat(1, minmax(0, 1fr));
	}

	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.news__card) :global(a.news__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}
	/* Wherever a finger can tap, the whole card follows its title's link; under a mouse alone its picture and text stay their own. */
	@media (any-pointer: coarse) {
		.news__card {
			position: relative;
			isolation: isolate;
		}
		:where(.news__card) :global(a.news__title.so-stretched-link)::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
	}
</style>
