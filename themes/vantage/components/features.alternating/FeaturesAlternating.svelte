<script>
	/** Place pictures in reading order, alternating or on one side of the site's grid. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		variant_layout = 'default',
		pictureFrame = 'default',
		pictureFirst = false,
		linkStyle = 'text',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	function alignment(side) {
		if (variant_layout === 'default') return side || 'auto';
		return variant_layout === 'alternate' ? 'auto' : variant_layout;
	}

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`,
		`alternating--layout-${variant_layout}`, `alternating--mount-${pictureFrame}`, pictureFirst && 'alternating--picture-first',
		headingLevel === 'h1' && 'alternating--opening', !so_editing && 'alternating--site', so_o?.root, className
	]}
	hidden={!so_editing && !hasIntro && !has(items)}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="alternating__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{#if so_editing || has(item.image) || has(item.title) || has(item.eyebrow) || has(item.text) || (has(item.linkLabel) && has(item.link))}
						<li class={[
							'alternating__row',
							`alternating__row--frame-${alignment(item.side)}`,
							so_o?.row, so_oi?.[item.id]?.row
						]}>
							{#if has(item.title) || has(item.eyebrow) || has(item.text) || (has(item.linkLabel) && (has(item.link) || so_editing))}
								<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.eyebrow)}
										<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowEyebrow, so_oi?.[item.id]?.rowEyebrow]}>{item.eyebrow}</p>
									{/if}
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.text)}
										<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>
									{/if}
									{#if has(item.linkLabel) && (has(item.link) || so_editing)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance={linkStyle} class={['alternating__link', so_o?.rowLink, so_oi?.[item.id]?.rowLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(item.image) || so_editing}
								<figure class={['alternating__frame', so_o?.rowFrame, so_oi?.[item.id]?.rowFrame]}>
									<div class="alternating__crop">
										<SoImage image={item.image} sizes="auto, (min-width: 1024px) 700px, 100vw" fallbackAlt=""
											class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
									</div>
									{#if has(item.caption)}
										<figcaption class={['alternating__caption', so_o?.rowCaption, so_oi?.[item.id]?.rowCaption]} data-so-text={so_text?.('items.caption', item.id)}>{item.caption}</figcaption>
									{/if}
								</figure>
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
	:where(.alternating--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Rows' split: how many of twelve columns each row's copy takes beside its picture. Plainly: side by side from
	 * tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.alternating__rows) {
		--alternating-split: 5;
	}
	@media (min-width: 768px) {
		:where(.alternating__row) {
			display: flex;
		}
		:where(.alternating__row > .alternating__copy) {
			flex: var(--alternating-split) 1 0;
			min-width: 0;
		}
		:where(.alternating__row > .alternating__frame) {
			flex: calc(12 - var(--alternating-split)) 1 0;
			min-width: 0;
		}
	}
</style>
