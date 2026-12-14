<script>
	/** A featured item followed by the other cards in reading order, with or without their pictures. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		featured = {
			title: 'The featured item',
			description: 'A few sentences about the item that leads the grid.',
			image: { src: null, alt: '' },
			linkLabel: '',
			link: null
		},
		items,
		featuredTone = 'default',
		picturePosition = 'after',
		imageShape = 'wide',
		linkStyle = 'text',
		so_editing = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const pictures = $derived(picturePosition !== 'none');
	const hasAction = $derived(has(featured?.linkLabel) && (has(featured?.link) || so_editing));
	const hasWords = $derived(has(featured?.title) || has(featured?.description) || hasAction);
	const showFeature = $derived(hasWords || (pictures && (has(featured?.image) || so_editing)));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!so_editing && !hasIntro && !showFeature && !has(items)}
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, `bento--pictures-${picturePosition}`, `bento--shape-${imageShape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="bento__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if showFeature || has(items)}
			<ul class={['bento__grid', so_o?.grid]}>
				{#if showFeature}
					<li class={['bento__featured', featuredTone === 'brand' && 'bento__featured--tone-brand', so_o?.featured]}>
						{#if hasWords}
							<div class={['bento__body', so_o?.featuredBody]}>
								{#if has(featured?.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('featured.title')} class={['bento__title', so_o?.featuredTitle]}>{featured.title}</svelte:element>
								{/if}
								{#if has(featured?.description)}
									<p data-so-text={so_text?.('featured.description')} class={['bento__text', so_o?.featuredText]}>{@render prose(featured.description)}</p>
								{/if}
								{#if hasAction}
									<SoLink data-so-text={so_text?.('featured.linkLabel')} link={featured.link} appearance={linkStyle} class={['bento__link', so_o?.featuredLink]}>{featured.linkLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if pictures && (has(featured?.image) || so_editing)}
							<div class="bento__frame">
								<SoImage image={featured?.image} eager={so_eager} sizes="(min-width: 1280px) 800px, (min-width: 1024px) 66vw, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
							</div>
						{/if}
					</li>
				{/if}
				{#each items as item (item.id)}
					{#if so_editing || has(item.title) || has(item.description) || (pictures && has(item.image)) || (has(item.linkLabel) && has(item.link))}
						<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if has(item.title) || has(item.description) || (has(item.linkLabel) && (has(item.link) || so_editing))}
								<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.description)}
										<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
									{/if}
									{#if has(item.linkLabel) && (has(item.link) || so_editing)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance={linkStyle} class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if pictures && has(item.image)}
								<div class="bento__frame">
									<SoImage image={item.image} sizes="auto, (min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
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
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
