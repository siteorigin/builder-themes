<script>
	/**
	 * Contact details, plain: an eyebrow, a heading, supporting copy and an optional action, then the ways to get in
	 * touch, each with its icon, a label and its value, the value a link where it has one (an email address, a phone
	 * number, a map). It keeps the contract and carries no design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Contact details',
		headingLevel = 'h2',
		lead = 'A sentence on the best way to reach you and how soon you reply.',
		items,
		actionLabel = '',
		actionLink = null,
		iconPlacement = 'side',
		showRules = true,
		actionStyle = 'primary',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={[
		'contact', 'so-section',
		`contact--tone-${variant_tone}`,
		`contact--layout-${variant_layout}`,
		`contact--icons-${iconPlacement}`,
		showRules && 'contact--ruled',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || has(actionLabel)}
			<div class={['contact__content', so_o?.content]}>
				{#if has(eyebrow) || has(heading) || has(lead)}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="contact__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['contact__list', so_o?.list]}>
				{#each items as item (item.id)}
					<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
						{#if iconPlacement !== 'hidden' && has(item.icon)}<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>{/if}
						<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
						<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</SoLink>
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
	:where(.contact--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.contact__inner) {
		--contact-split: 6;
	}
	@media (min-width: 768px) {
		:where(.contact--layout-default .contact__inner, .contact--layout-details-first .contact__inner) {
			display: flex;
		}
		:where(.contact--layout-details-first .contact__content) {
			order: 1;
		}
		:where(.contact__inner > .contact__content) {
			flex: var(--contact-split) 1 0;
			min-width: 0;
		}
		:where(.contact__inner > .contact__list) {
			flex: calc(12 - var(--contact-split)) 1 0;
			min-width: 0;
		}
	}
</style>
