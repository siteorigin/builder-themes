<script>
	/**
	 * Article header: the top of a dated news item, its title, date, byline and excerpt taken from the page's own article
	 * settings (the `article` feed holds the current page), so they always match the News lists.
	 */
	import { has, isDate } from '../runtime/util.js';

	let {
		eyebrow = '',
		article = [],
		variant_tone = 'muted',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const page = $derived(article[0]);
</script>

<section class={['article', 'so-section', `article--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="article__inner">
		<div class="article__content">
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['article__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if page}
				{#if has(page.title)}<h1 class={['article__heading', so_o?.heading]}>{page.title}</h1>{/if}
				{#if has(page.dateLabel) || has(page.byline)}
					<p class={['article__meta', so_o?.meta]}>
						{#if has(page.dateLabel)}
							<span>{#if isDate(page.date)}<time datetime={page.date}>{page.dateLabel}</time>{:else}{page.dateLabel}{/if}</span>
						{/if}
						{#if has(page.byline)}<span>{page.byline}</span>{/if}
					</p>
				{/if}
				{#if has(page.excerpt)}<p class={['article__lead', so_o?.lead]}>{page.excerpt}</p>{/if}
			{/if}
		</div>
	</div>
</section>

<style>
	.article {
		padding-block: clamp(3.5rem, 2.5rem + 4vw, 6rem);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.article:where(.article--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.article:where(.article--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.article__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.article__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: 780px;
	}

	.article__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.article--tone-inverse) .article__eyebrow {
		color: var(--so-color-accent);
	}

	.article__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	/* The date and byline on one line, wrapping apart where the line runs out. */
	.article__meta {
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

	.article__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	:where(.article--tone-inverse) .article__meta,
	:where(.article--tone-inverse) .article__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
</style>
