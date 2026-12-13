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
		lead = 'A sentence that says what this page covers.',
		showBreadcrumbs = false,
		variant_tone = 'muted',
		variant_layout = 'default',
		titleSize = 'regular',
		headingEntrance = 'none',
		showRule = false,
		ruleColor = 'var(--so-color-accent)',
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

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${variant_layout}`, `intro--size-${titleSize}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', so_o?.content]}>
				{#if steps.length || has(eyebrow) || has(heading)}
					<div class={['intro__title', so_o?.title]}>
						{#if steps.length}
							<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
							<nav class={['intro__breadcrumb', so_o?.breadcrumb]} aria-labelledby={nameId}>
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
							<svelte:element this={headingLevel} data-appear={headingEntrance === 'words' ? 'words' : undefined} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}
					<div class={['intro__description', so_o?.description]}>
						<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>
					</div>
				{/if}
			</div>
		{/if}
		{#if showRule && (steps.length || has(eyebrow) || has(heading) || has(lead))}
			<hr class="intro__rule" aria-hidden="true" style:border-color={ruleColor} />
		{/if}
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.intro--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.intro__content) {
		--intro-share: 7;
	}
	@media (min-width: 768px) {
		:where(.intro--layout-split .intro__content:has(> .intro__title + .intro__description)) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.intro__content > .intro__title) {
			grid-column: span var(--intro-share);
			min-width: 0;
		}
		:where(.intro__content > .intro__description) {
			grid-column: span calc(12 - var(--intro-share));
			min-width: 0;
		}
	}
</style>
