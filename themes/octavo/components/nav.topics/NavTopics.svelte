<script>
	/**
	 * Topic navigation: a labelled row of plain text links that wraps onto as many lines as it needs, never a swipe
	 * rail. A small sans kicker (the label) starts the row, the topics follow, and an optional "all stories" link ends
	 * it in the brand ink. The strip hangs under the masthead, ruled below, on the page's own ground; where the
	 * band under it opens with a rule of its own, the strip's hairline can be left off so the join is one line.
	 *
	 * The strong move: topics are text, not buttons. Each is a 44px-tall target with no box around it; the topic the
	 * visitor is on carries a heavier weight and a 2px underline, and aria-current, so the selected state never rests
	 * on colour alone.
	 *
	 * The selected topic is the link that points at the page being shown: its path (and its query, when it has one)
	 * equals the page's, with the site's base path allowed for. Only one is selected: of two links to the same page,
	 * the one naming its query. A link to a hash, to another site or to nowhere is never selected.
	 */
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		label = 'Browse by topic',
		showMobileLabel = false,
		links = [],
		allLabel = '',
		allLink = null,
		variant_tone = 'default',
		variant_rule = 'hairline',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const labelId = `so-topics:${uid}`;

	// The page's path as the address bar spells it, without a trailing slash (except the root itself). A link is resolved
	// and then read against the page's own address, since resolve() gives a relative path while a page is prerendered.
	const trim = (path) => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path);
	const here = $derived(trim(page.url.pathname));
	/** A site path as the address bar spells it: resolved, then read against the page's own address. */
	const absolute = (path) => trim(new URL(resolve(path), page.url).pathname);
	/*
	 * The page's query, read in the browser only: a prerendered page has none, and reading it while prerendering throws,
	 * so a link that names a query (an entry link with ?mode=...) would stop the export.
	 */
	let search = $state('');
	$effect(() => {
		search = page.url.search;
	});

	/** Whether a link goes to the page being shown: a site page, the same path, the same query where it names one. */
	function leadsHere(link) {
		const href = link?.href;
		if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//') || href.includes('#')) return false;
		// Split at the first ? only, so a ? inside the query's own value stays part of it.
		const at = href.indexOf('?');
		const path = at < 0 ? href : href.slice(0, at);
		const query = at < 0 ? '' : href.slice(at);
		return absolute(path) === here && (!query || query === search);
	}

	const hasTopics = $derived(Array.isArray(links) && links.some((item) => has(item?.label)));
	const allShown = $derived(has(allLabel) && !!allLink?.href);
	/** The row of the strip that is selected, by its place (the all link last): the first that leads here, preferring one naming the query. */
	const currentAt = $derived.by(() => {
		const rows = [...(links ?? []).map((item) => has(item?.label) ? item.link : null), allShown ? allLink : null].map((link, at) => ({ link, at })).filter(({ link }) => link && leadsHere(link));
		return (rows.find(({ link }) => link.href.includes('?')) ?? rows[0])?.at ?? -1;
	});
</script>

<section class={['topics', 'so-section', `topics--tone-${variant_tone}`, variant_rule === 'none' && 'topics--unruled', so_o?.root, className]} id={so_id}>
	{#if hasTopics || allShown}
		<nav class={['topics__inner', so_o?.container]} aria-labelledby={has(label) ? labelId : undefined} aria-label={has(label) ? undefined : 'Topics'}>
			{#if has(label)}<p id={labelId} data-so-text={so_text?.('label')} class={['topics__label', !showMobileLabel && 'topics__label--desktop', so_o?.label]}>{label}</p>{/if}
			<ul class={['topics__list', so_o?.list]}>
				{#each links as item, at (item.id)}
					{#if has(item?.label)}
						{@const current = at === currentAt}
						<li class="topics__item">
							<SoLink
								data-so-text={so_text?.('links.label', item.id)}
								link={item.link}
								appearance="plain"
								aria-current={current ? 'page' : undefined}
								lang={item.lang}
								dir={item.dir}
								data-siteorigin-event={item.link?.event}
								class={['topics__link', so_o?.link, so_oi?.[item.id]?.link, current && 'topics__link--current']}>{item.label}</SoLink
							>
						</li>
					{/if}
				{/each}
				{#if allShown}
					<li class="topics__item topics__item--all">
						<SoLink
							data-so-text={so_text?.('allLabel')}
							link={allLink}
							appearance="plain"
							aria-current={currentAt === links.length ? 'page' : undefined}
							data-siteorigin-event={allLink.event}
							class={['topics__link', 'topics__link--all', so_o?.link, currentAt === links.length && 'topics__link--current']}>{allLabel}</SoLink
						>
					</li>
				{/if}
			</ul>
		</nav>
	{/if}
</section>

<style>
	/* Each tone paints its ground from the core tokens; the default is the page itself, so the strip is only ruled. */
	.topics {
		align-content: center;
		container-type: inline-size;
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--topics-rule: var(--so-color-border);
		--topics-mark: var(--so-color-brand);
	}
	.topics:where(.topics--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.topics:where(.topics--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--topics-rule: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		--topics-mark: var(--so-color-accent);
	}

	/* The row: the kicker and the topics share lines and wrap together. */
	.topics__inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
		border-block-end: 1px solid var(--topics-rule);
	}
	/* On a ground of its own the band is the rule, and above a band that opens with one the hairline would double it. */
	:where(.topics--tone-muted, .topics--tone-inverse, .topics--unruled) .topics__inner {
		border-block-end-color: transparent;
	}

	.topics__label {
		flex: 0 1 auto;
		max-inline-size: 16rem;
		overflow-wrap: anywhere;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: inherit;
	}
	:where(.topics--tone-inverse) .topics__label {
		color: var(--so-color-accent);
	}
	.topics__list {
		display: flex;
		flex: 1 1 24rem;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-lg);
		min-width: 0;
	}
	.topics__item {
		min-width: 0;
	}
	/*
	 * The end of the row: the way to everything, held at the row's end edge, so it never starts a wrapped line with a
	 * divider before nothing, and a long list of topics wraps under the seam with nothing indented.
	 */
	.topics__item--all:where(:not(:only-child)) {
		margin-inline-start: auto;
		padding-inline-start: var(--so-space-lg);
	}

	/* The links are the runtime's elements, so they are reached through :global() from the item that holds them. */
	:where(.topics__item) :global(.topics__link) {
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		min-block-size: 44px;
		min-inline-size: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.35em;
		overflow-wrap: anywhere;
	}
	:where(.topics__item) :global(.topics__link--all) {
		color: var(--so-color-brand);
	}
	:where(.topics--tone-inverse .topics__item) :global(.topics__link--all) {
		color: var(--so-color-accent);
	}
	@media (hover: hover) {
		:where(.topics__item) :global(.topics__link:where(a:hover)) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
		}
	}
	/* The topic being read: heavier, underlined and in the brand colour; any one of the three would show it. */
	:where(.topics__item) :global(.topics__link--current) {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--topics-mark);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-decoration-color: currentColor;
	}

	/* From a tablet up: the label, then the topics straight after it, on one line closed up under the masthead. */
	@container (min-width: 36rem) {
		.topics__inner {
			align-items: baseline;
		}
		.topics__label {
			/* Allow an edited label to wrap without reducing the topics to a letter at a time. */
			max-inline-size: min(38%, 36ch);
			padding-block: var(--so-space-xs);
		}
		.topics__list {
			flex: 1 1 0;
			align-items: baseline;
		}
	}

	/*
	 * Narrower than the grid the kicker takes its own line and the topics wrap under it, as the masthead's routes do
	 * there; on a phone the all-stories link follows the last topic.
	 */
	@container (max-width: 35.99rem) {
		.topics__label {
			flex-basis: 100%;
			padding-block-start: var(--so-space-sm);
		}
		.topics__list {
			flex-basis: 100%;
		}
	}
	@media (max-width: 767.98px) {
		/* By default the label still names the navigation when the links take the entire line. */
		.topics__label:where(.topics__label--desktop) {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			padding: 0;
			white-space: nowrap;
		}
		.topics__inner {
			column-gap: var(--so-space-md);
		}
		.topics__list {
			column-gap: var(--so-space-md);
		}
		.topics__item--all {
			margin-inline-start: 0;
			padding-inline-start: 0;
		}
	}
</style>
