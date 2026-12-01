<script>
	/**
	 * Post list: the newest entries of a collection as rows of text, ruled off one from the next. The Builder fills
	 * `items` from the collection, category, tag and count chosen; the component only draws them.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Recent posts',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 5,
		items = [],
		variant_tone = 'default',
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

<section class={['post-list', 'so-section', `post-list--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="post-list__inner">
		{#if hasIntro}
			<div class="post-list__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="post-list__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['post-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="post-list__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length > 0}
			<ul class={['post-list__list', so_o?.list]}>
				{#each entries as item (item.id)}
					<li class="post-list__item">
						<article class={['post-list__row', so_o?.row]}>
							{#if has(item.category)}<p class={['post-list__category', so_o?.rowCategory]}>{item.category}</p>{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['post-list__title', so_o?.rowTitle]}>{item.title}</SoLink>
							{#if has(item.dateLabel) || has(item.byline)}
								<p class={['post-list__meta', so_o?.rowMeta]}>
									{#if has(item.dateLabel)}
										<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
									{/if}
									{#if has(item.byline)}<span>{item.byline}</span>{/if}
								</p>
							{/if}
							{#if has(item.excerpt)}<p class={['post-list__text', so_o?.rowText]}>{item.excerpt}</p>{/if}
						</article>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.post-list {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.post-list:where(.post-list--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.post-list:where(.post-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.post-list__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.post-list__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.post-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.post-list__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.post-list__lead {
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

	/* Rows at a reading width, each ruled off below. */
	.post-list__list {
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-reading);
	}
	.post-list__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: var(--so-border-default);
	}
	.post-list__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.post-list__row) :global(.post-list__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.post-list__meta {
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
	.post-list__text {
		color: var(--so-color-muted);
	}

	:where(.post-list--tone-inverse) .post-list__eyebrow,
	:where(.post-list--tone-inverse) .post-list__category {
		color: var(--so-color-accent);
	}
	:where(.post-list--tone-inverse) .post-list__lead,
	:where(.post-list--tone-inverse) .post-list__meta,
	:where(.post-list--tone-inverse) .post-list__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 1024px) {
		.post-list__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.post-list__row) :global(a.post-list__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}
</style>
