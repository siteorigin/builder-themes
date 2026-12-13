<script>
	/**
	 * Everything somebody has to keep track of, one thing after another across the whole screen in a quiet tone, and
	 * then the sentence that gathers it, in the bright one. Type alone: there is no picture, and nothing stands beside
	 * anything else until the last line, where the supporting text and the actions share the foot. The things are a
	 * list, read out as one. With none given, the sentence stands by itself.
	 *
	 * On an inner page the same list can open each subject: the things it looks after are marked bright and the rest
	 * stay quiet, over the page's title.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Private wealth management',
		items,
		heading = 'One office for all of it.',
		headingLevel = 'h1',
		lead = 'One principal looks after your investments, pensions and family plans together.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		showBreadcrumbs = false,
		variant_tone = 'inverse',
		variant_layout = 'default',
		so_text,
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
	/** Some things marked: the rest step back for them. */
	const holdings = $derived((items ?? []).filter((item) => has(item?.text)));
	const marked = $derived(holdings.some((item) => item.bright === true));
	/** How long the words run, so an opening screen can fit them: the list on two lines, the sentence as large as its longest word allows. */
	const thingsLength = $derived(holdings.reduce((sum, item) => sum + item.text.length + 1, 0) || 1);
	const headingLength = $derived((heading ?? '').length || 1);
	const longestWord = $derived(Math.max(1, ...(heading ?? '').split(/\s+/).map((word) => word.length)));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
</script>

<section class={['whole', 'so-section', `whole--tone-${variant_tone}`, `whole--layout-${variant_layout}`, marked && 'whole--marked', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['whole__inner', so_o?.container]} style:--whole-things={thingsLength} style:--whole-heading={headingLength} style:--whole-word={longestWord}>
		{#if steps.length}
			<nav class="whole__breadcrumb" aria-labelledby={nameId}>
				<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
				<ol class="whole__crumbs">
					{#each steps as step, i (i)}
						<li class="whole__crumb">
							{#if i < steps.length - 1}
								<a class="whole__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
							{:else}
								<span aria-current="page">{step.name}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['whole__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if holdings.length}
			<ul role="list" class={['whole__things', so_o?.list]}>
				{#each items as item (item.id)}
					{#if has(item.text)}
						<li class={['whole__thing', item.bright === true && 'whole__thing--bright']}><span data-so-text={so_text?.('items.text', item.id)}>{item.text}</span>{' '}</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['whole__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if has(lead) || hasActions}
			<div class={['whole__foot', so_o?.foot]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['whole__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['whole__actions', so_o?.actions]}>
						{#if has(primaryLabel)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['whole__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
						{#if has(secondaryLabel)}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['whole__more', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.whole {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		padding-block: var(--so-space-xl) var(--so-space-lg);
		overflow-wrap: anywhere;
	}
	/* Two tones of one colour: the things, and the sentence that gathers them. */
	:where(.whole) {
		--whole-bright: var(--so-color-brand);
		--whole-quiet: color-mix(in srgb, var(--so-color-brand) 84%, var(--so-color-background));
	}
	:where(.whole--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.whole--tone-inverse) {
		--whole-bright: var(--so-color-accent);
		--whole-quiet: color-mix(in srgb, var(--so-color-accent) 84%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Even the quiet items can be body size on a phone. Weight and colour together mark the selected ones. */
	:where(.whole--marked.whole--tone-default) {
		--whole-quiet: color-mix(in srgb, var(--so-color-brand) 76%, var(--so-color-background));
	}
	:where(.whole--marked.whole--tone-inverse) {
		--whole-quiet: color-mix(in srgb, var(--so-color-accent) 76%, var(--so-color-inverse));
	}
	.whole__inner {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.whole__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 0;
		padding: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		list-style: none;
	}
	.whole__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.whole__crumb + .whole__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
	}
	.whole__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.whole__crumb-link:where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	.whole__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.whole__things {
		margin: 0;
		padding: 0;
		color: var(--whole-quiet);
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-body-size), calc(370cqi / var(--whole-things)), calc(var(--so-text-display-size) * 1.06));
		font-weight: var(--so-text-display-weight);
		line-height: 1.2;
		text-wrap: balance;
		letter-spacing: var(--so-text-display-tracking);
		list-style: none;
	}
	.whole__thing {
		display: inline;
	}
	.whole__thing--bright {
		color: var(--whole-bright);
		font-weight: var(--so-text-button-weight);
	}
	.whole__heading {
		color: var(--whole-bright);
		font-family: var(--so-text-display-family);
		/* Long titles wrap at a readable size. A single compound must never shrink the page title to small print. */
		font-size: max(var(--so-text-h3-size), min(17cqi, calc(425cqi / var(--whole-heading)), calc(222cqi / var(--whole-word))));
		font-weight: var(--so-text-display-weight);
		line-height: max(0.94em, calc(var(--so-text-h3-size) * var(--so-text-h3-line-height)));
		letter-spacing: var(--so-text-display-tracking);
	}
	.whole__heading:where(:dir(rtl), :lang(ja), :lang(zh), :lang(ko)) {
		line-height: 1.3;
	}
	.whole__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	.whole__lead {
		max-width: 28em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.whole__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		min-width: 0;
		max-width: 100%;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	/* The editor previews a label awaiting its link. The published page gets neither the button nor its gap. */
	.whole__actions:where(:not(:has(> *))),
	.whole__foot:where(:not(:has(p, a, button, span))) {
		display: none;
	}
	@media (max-width: 559.98px) {
		:where(.whole__actions) :global(.whole__action) {
			width: 100%;
		}
		.whole__actions {
			flex: 1 1 100%;
		}
	}
	@media (min-width: 768px) {
		.whole {
			padding-block-end: var(--so-space-2xl);
			min-height: min(76svh, 43rem);
		}
		.whole:where(.whole--layout-page) {
			min-height: 0;
		}
		.whole__things {
			line-height: 1.12;
		}
		.whole__heading {
			padding-block-end: 0.08em;
		}
		/* An inner page: the same list a size down, and a title rather than a sentence. */
		.whole__things:where(.whole--layout-page .whole__things) {
			font-size: calc(var(--so-text-display-size) * 0.8);
		}
		.whole__heading:where(.whole--layout-page .whole__heading) {
			font-size: calc(var(--so-text-display-size) * 1.5);
		}
	}
</style>
