<script>
	/**
	 * Page introduction, plain: an inner page's title with an eyebrow and a line of copy, and with Breadcrumbs on, the
	 * trail from Home to the page above them. It keeps the contract and carries no design: redesign it in the theme's
	 * own language.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'A title for this page',
		headingLevel = 'h1',
		lead = 'A sentence on what this page covers and who it is for.',
		showBreadcrumbs = false,
		variant_tone = 'muted',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead));
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', so_o?.content]}>
				{#if steps.length}
					<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
					<nav class="intro__breadcrumb" aria-labelledby={nameId}>
						<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
						<ol class="intro__crumbs">
							{#each steps as step, i (i)}
								<li class="intro__crumb">
									{#if i < steps.length - 1}
										<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
									{:else}
										<span aria-current="page">{step.name}</span>
									{/if}
								</li>
							{/each}
						</ol>
					</nav>
				{/if}
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's page introduction: short and practical. A breadcrumb, a marked eyebrow, the page title at the start edge
	 * and a plain explanation beside or under it. Never a full-screen repeat of the hero.
	 */
	:where(.intro--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.intro--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.intro--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	/* The opening sign's ground: every page starts under the same board. */
	:where(.intro--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.intro { align-content: center; padding-block: var(--so-space-2xl) var(--so-space-xl); }
	:where(.intro--tone-muted, .intro--tone-inverse, .intro--tone-brand) { padding-block-end: var(--so-space-2xl); }
	.intro__inner { max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter)); margin-inline: auto; padding-inline: var(--so-container-gutter); }
	.intro__content { display: grid; gap: var(--so-space-sm); max-width: 60rem; }
	.intro__breadcrumb { font-size: var(--so-text-small-size); color: var(--so-color-muted); }
	:where(.intro--tone-inverse, .intro--tone-brand) .intro__breadcrumb { color: color-mix(in srgb, currentColor 88%, transparent); }
	.intro__crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--so-space-xs); margin-block: calc((1lh - 2.75rem) / 2); }
	/* Every crumb, the current page's too, holds the links' 2.75rem row, so a trail that wraps keeps even rows and the
	   trimmed margin above and below never pulls the eyebrow into the last one. */
	.intro__crumb { display: flex; align-items: center; min-height: 2.75rem; }
	.intro__crumb:where(:not(:first-child))::before { content: '/'; margin-inline-end: var(--so-space-xs); opacity: 0.6; }
	/* On a phone the trail stops at the page above: the current page is the heading right under it, so its crumb is
	   kept for screen readers alone and the trail stays one row. */
	@media (max-width: 599.98px) {
		.intro__crumb:where(:last-child:not(:first-child)) { position: absolute; width: 1px; height: 1px; min-height: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
	}
	.intro__crumb-link { display: inline-flex; align-items: center; min-width: 44px; min-height: 2.75rem; color: inherit; }
	.intro__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.intro__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.intro__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.intro__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.intro--tone-inverse, .intro--tone-brand) .intro__lead { color: color-mix(in srgb, currentColor 88%, transparent); }
	@media (min-width: 1024px) {
		.intro { padding-block: var(--so-space-2xl); }
		/* The title runs the width of the sign and what the page is about sits beside its foot. */
		.intro__content { row-gap: var(--so-space-md); }
	}
</style>
