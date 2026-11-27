<script>
	/**
	 * Page list: cards linking to pages of this site, in the order the author chose. The Builder fills each card's
	 * title, description and picture from its page unless the card has its own. Cards that name a category get a row of
	 * pills above them that shows one category at a time.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Selected work',
		headingLevel = 'h2',
		lead = '',
		items = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A card shows once it links somewhere and has a title.
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter: its pills show once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? cards.length : cards.filter((item) => filterKey(item.group) === active).length);
	// The pills wait for the page's script, so a click before it runs is never lost.
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
</script>

<section class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, so_o?.root, className]} id={so_id}>
	<div class="page-list__inner">
		{#if hasIntro}
			<div class="page-list__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="page-list__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class="page-list__lead">{lead}</p>{/if}
			</div>
		{/if}
		{#if cards.length > 0}
			{#if filtering}
				<div class="so-filter page-list__filter" role="group" aria-label={text().filterLabel}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			<ul class={['page-list__grid', so_o?.grid]}>
				{#each cards as item (item.id)}
					<li class={['page-list__item', active !== null && filterKey(item.group) !== active && 'so-state-off']}>
						<div class={['page-list__card', so_o?.card]}>
							{#if has(item.image)}
								<SoImage image={item.image} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['page-list__image', so_o?.cardImage]} />
							{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle]}>{item.title}</SoLink>
							{#if has(item.description)}<p class={['page-list__text', so_o?.cardText]}>{item.description}</p>{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.page-list {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.page-list:where(.page-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.page-list__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.page-list__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow {
		color: var(--so-color-accent);
	}
	.page-list__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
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
	:where(.page-list--tone-inverse) .page-list__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* The pills say nothing the cards do not, so print leaves them out. */
	@media print {
		.page-list__filter {
			display: none;
		}
	}

	/* One column on phones, two on tablets, three (or two) from desktop. */
	.page-list__grid {
		display: grid;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		gap: var(--so-space-xl);
	}
	.page-list__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	:where(.page-list__card) :global(.page-list__image) {
		margin-block-end: var(--so-space-xs);
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.page-list__card) :global(.page-list__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.page-list__text {
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) {
		.page-list__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.page-list__lead {
			margin-block-start: var(--so-space-md);
		}
		.page-list__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.page-list--layout-two-columns) .page-list__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
