<script>
	/**
	 * A few short sentences, one to a line, as large as the page allows, and beside each what does it or what it means.
	 * The page's title stands quietly above them: the lines are what is read. Set alike, they are things a visitor might
	 * say, each with the document or service that does it. Settling, each is smaller than the one before, so a list of
	 * things to do says how soon each matters by its size, and the last word is that the rest can wait.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'What people ask us to write down',
		headingLevel = 'h1',
		showBreadcrumbs = true,
		items = [],
		showDetails = true,
		note = 'We can start with the question that matters most to you.',
		primaryLabel = '',
		primaryLink = null,
		variant_tone = 'inverse',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself. Nothing on Home.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const lines = $derived((Array.isArray(items) ? items : []).filter((item) => has(item?.text)));
	const present = $derived(steps.length || has(heading) || lines.length || has(note) || primary);
	/** How many steps there are between the first line's size and the last's. */
	const last = $derived(Math.max(1, lines.length - 1));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 1) + (has(heading) ? 1 : 0), 6)}`);
</script>

<section
	class={['lines', 'so-section', !present && 'lines--empty', `lines--tone-${variant_tone}`, `lines--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['lines__inner', so_o?.container]}>
		{#if steps.length}
			<nav class="lines__breadcrumb" aria-labelledby={nameId}>
				<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
				<ol class="lines__crumbs">
					{#each steps as step, i (i)}
						<li class="lines__crumb">
							{#if i < steps.length - 1}
								<a class="lines__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
							{:else}
								<span aria-current="page">{step.name}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['lines__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if lines.length}
			<ul role="list" class={['lines__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if lines.includes(item)}
						<li class={['lines__item', so_o?.item]} style:--lines-at={lines.indexOf(item) / last}>
							<svelte:element this={itemHeading} class={['lines__line', so_o?.line, so_oi?.[item.id]?.line]}>{#if has(item.link) && !has(item.name)}<SoLink link={item.link} appearance="plain" class="lines__link"><span data-so-text={so_text?.('items.text', item.id)}>{item.text}</span></SoLink>{:else}<span data-so-text={so_text?.('items.text', item.id)}>{item.text}</span>{/if}</svelte:element>
							{#if has(item.name) || (showDetails && has(item.detail))}
								<div class="lines__beside">
									{#if has(item.name)}<p class="lines__by"><SoLink link={item.link} appearance="plain" class={['lines__link', 'lines__name', so_o?.name, so_oi?.[item.id]?.name]}><span data-so-text={so_text?.('items.name', item.id)}>{item.name}</span></SoLink></p>{/if}
									{#if showDetails && has(item.detail)}<p data-so-text={so_text?.('items.detail', item.id)} class={['lines__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if has(note) || primary}
			<div class={['lines__foot', so_o?.foot]}>
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['lines__note', so_o?.note]}>{note}</p>{/if}
				{#if primary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['lines__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.lines {
		padding-block: var(--so-space-md) var(--so-space-2xl);
		overflow-wrap: anywhere;
	}
	:where(.lines) {
		--lines-bright: var(--so-color-brand);
		--lines-ring: var(--so-color-focus);
	}
	:where(.lines--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.lines--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.lines--tone-inverse) {
		--lines-bright: var(--so-color-on-inverse);
		--lines-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.lines__inner {
		--lines-copy: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.lines__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 0;
		padding: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		list-style: none;
	}
	.lines__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.lines__crumb + .lines__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
	}
	.lines__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.lines__crumb-link:where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	.lines__heading {
		max-width: 30em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.lines__list {
		--lines-fall: 0.65;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.lines__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.lines__line {
		color: var(--lines-bright);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1.04;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.lines__line:where(.lines--layout-settling .lines__line) {
		font-size: max(var(--so-text-h3-size), calc(var(--so-text-display-size) * 1.14 * (1 - var(--lines-fall) * var(--lines-at))));
	}
	.lines__beside {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-2xs);
	}
	:where(.lines__line) :global(.lines__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}
	:where(.lines__by) :global(.lines__name) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.2;
	}
	:where(.lines__item) :global(.lines__link:where(a)) {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	:where(.lines__item) :global(.lines__link:where(a:focus-visible)) {
		outline: 2px solid var(--lines-ring);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		:where(.lines__item) :global(.lines__link:where(a:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	.lines__detail {
		max-width: 32em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	.lines__foot {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-md) var(--so-grid-gutter);
		padding-block-start: var(--so-space-sm);
	}
	.lines__note {
		max-width: 32em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	@media (max-width: 559.98px) {
		:where(.lines__foot) :global(.lines__action) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		.lines {
			padding-block: var(--so-space-lg) var(--so-space-3xl);
		}
		.lines__list {
			row-gap: var(--so-space-xl);
		}
		:where(.lines__foot) :global(.lines__action) {
			justify-self: start;
		}
	}
	@media (min-width: 1024px) {
		.lines__item:where(:has(.lines__beside)),
		.lines__foot:where(:has(.lines__note):has(:global(.lines__action))) {
			grid-template-columns: calc((100% - 2 * var(--so-grid-gutter)) * var(--lines-copy) / 12) minmax(0, 1fr);
			column-gap: calc(2 * var(--so-grid-gutter));
		}
		.lines__item {
			align-items: baseline;
		}
		.lines__line:where(.lines--layout-settling .lines__line) {
			font-size: max(var(--so-text-h3-size), calc(var(--so-text-display-size) * 1.3 * (1 - var(--lines-fall) * var(--lines-at))));
		}
	}
	.lines:where(.lines--empty) {
		padding-block: 0;
	}
</style>
