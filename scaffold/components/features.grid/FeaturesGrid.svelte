<script>
	/**
	 * Services grid, plain: an eyebrow, a heading and supporting copy, then a list of cards, each with its own picture
	 * or an icon, a title, a description and an optional link. Its layout options (two, three or four columns, or the
	 * heading beside the cards) are modifier classes for the theme to design. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		items = [],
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

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class="features__lead">{lead}</p>{/if}
	{#if has(items)}
		<ul class={['features__grid', so_o?.grid]}>
			{#each items as item (item.id)}
				<li class={['features__card', 'so-surface', so_o?.card, so_oi?.[item.id]?.card]}>
					{#if has(item.image)}
						<SoImage image={item.image} sizes="auto, 100vw" class="features__image" />
					{:else}
						<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
					{/if}
					<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
					{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class="features__text">{item.description}</p>{/if}
					{#if has(item.linkLabel)}
						<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>
