<script>
	/**
	 * Pricing, plain: an eyebrow, a heading and supporting copy, then a list of plans, each with its name, a badge, a
	 * description, its price (with the words before and after it), what it includes and an action. The plan with a badge
	 * is the recommended one: it takes a modifier class and the primary button. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		plans,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['pricing__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="pricing__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(plans)}
			<ul class={['pricing__plans', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					<li class={['pricing__plan', featured && 'pricing__plan--featured', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="pricing__name">{plan.name}</svelte:element>
						{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
						{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="pricing__description">{@render prose(plan.description)}</p>{/if}
						<p class="pricing__price-row">
							{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
							<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}>{plan.price}</span>
							{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
							{#if has(plan.priceNote)}<span data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</span>{/if}
						</p>
						{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
						{#if has(plan.actionLabel)}
							<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={plan.actionLink} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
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
	:where(.pricing--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pricing--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
