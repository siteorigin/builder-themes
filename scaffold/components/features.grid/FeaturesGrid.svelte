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
		visual = 'default',
		imageShape = 'default',
		linkStyle = 'text',
		so_editing = false,
		so_eager = false,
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const pictures = $derived(visual === 'default' || visual === 'marks' || visual === 'pictures');
	const icons = $derived(visual === 'default' || visual === 'icons');
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, `features--shape-${imageShape}`, `features--visual-${visual}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				<div class={['features__intro-split', so_o?.introSplit]}>
					{#if has(eyebrow) || has(heading)}
						<div class={['features__intro-title', so_o?.introHeading]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead)}
						<div class={['features__intro-copy', so_o?.introCopy]}>
							<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>
						</div>
					{/if}
				</div>
			</div>
		{/if}
		{#if has(items)}
			<ul class={['features__grid', so_o?.grid]}>
				{#each items as item, i (item.id)}
					{#if so_editing || has(item.title) || has(item.description) || (pictures && has(item.image)) || (has(item.linkLabel) && has(item.link))}
						<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if pictures && has(item.image)}
								<div class={['features__frame', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]}>
									<SoImage
										image={item.image}
										eager={so_eager && i === 0}
										sizes={visual === 'marks' ? 'auto, 10rem' : 'auto, (min-width: 768px) 50vw, 100vw'}
										class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
									/>
								</div>
							{:else if icons && has(item.icon)}
								<div class="features__mark">
									<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
								</div>
							{/if}
							{#if has(item.title)}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
							{/if}
							{#if has(item.description)}
								<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
							{/if}
							{#if has(item.linkLabel) && (has(item.link) || so_editing)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance={linkStyle} class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
							{/if}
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
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
	:where(.features--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Container's split, in the sticky-split layout: how many of twelve columns the heading takes beside the
	 * cards. Plainly: side by side from tablet up on twelve tracks, each across its share; stacked below.
	 */
	:where(.features__inner) {
		--features-split: 5;
	}
	:where(.features__intro-split) {
		--features-intro-split: 7;
	}
	@media (min-width: 768px) {
		:where(.features--layout-sticky-split .features__inner) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split .features__inner > .features__intro) {
			grid-column: span var(--features-split);
			min-width: 0;
		}
		:where(.features--layout-sticky-split .features__inner > .features__grid) {
			grid-column: span calc(12 - var(--features-split));
			min-width: 0;
		}
		:where(.features:not(.features--layout-sticky-split) .features__intro-split) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.features:not(.features--layout-sticky-split) .features__intro-split > .features__intro-title) {
			grid-column: span var(--features-intro-split);
			min-width: 0;
		}
		:where(.features:not(.features--layout-sticky-split) .features__intro-split > .features__intro-copy) {
			grid-column: span calc(12 - var(--features-intro-split));
			min-width: 0;
		}
	}
</style>
