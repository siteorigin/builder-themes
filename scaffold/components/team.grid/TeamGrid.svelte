<script>
	/**
	 * Team, plain: an eyebrow, a heading and supporting copy, then a list of people, each an optional portrait, a name
	 * (a link to their profile when they have one), a role and a short bio. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		people,
		portraitShape = 'portrait',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, `team--shape-${portraitShape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['team__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['team__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="team__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(people)}
			<ul class={['team__grid', so_o?.grid]}>
				{#each people as item (item.id)}
					{#if has(item.name) || has(item.portrait) || has(item.role) || has(item.bio)}
						<li class={['team__member', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if has(item.portrait)}
								<SoImage image={item.portrait} sizes="auto, 100vw" class={['team__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
							{/if}
							{#if has(item.name)}
								<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[item.id]?.name]}>
									{#if has(item.link)}
										<SoLink data-so-text={so_text?.('people.name', item.id)} link={item.link} appearance="plain" class="team__link">{item.name}</SoLink>
									{:else}
										<span data-so-text={so_text?.('people.name', item.id)}>{item.name}</span>
									{/if}
								</svelte:element>
							{/if}
							{#if has(item.role)}<p data-so-text={so_text?.('people.role', item.id)} class={['team__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</p>{/if}
							{#if has(item.bio)}<p data-so-text={so_text?.('people.bio', item.id)} class={['team__bio', so_o?.bio, so_oi?.[item.id]?.bio]}>{item.bio}</p>{/if}
						</li>
					{/if}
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
	:where(.team--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.team--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
