<script>
	/** Picture and story. The first two layouts share the site grid and split handle.
	 * A wide picture can run across the whole grid above or below a shorter line of text. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		body = [],
		points,
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = null,
		linkLabel = '',
		link = null,
		caption = '',
		pictureFormat = 'default',
		pictureFrame = 'default',
		mobileOrder = 'default',
		marker = 'check',
		actionStyle = 'primary',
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

	const pictured = $derived(has(image) || so_editing);
	const button = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const more = $derived(has(linkLabel) && (has(link) || so_editing));
	const worded = $derived(has(heading) && (has(body) || has(points) || button || more));
	const stacked = $derived(variant_layout === 'stack' || variant_layout === 'stack-end');
	const first = $derived(stacked ? variant_layout === 'stack' : mobileOrder === 'first' || (mobileOrder === 'default' && variant_layout === 'default'));
</script>

<section
	class={[
		'media', 'so-section', `media--tone-${variant_tone}`, `media--layout-${variant_layout}`,
		`media--shape-${pictureFormat}`, `media--frame-${pictureFrame}`, `media--mark-${marker}`,
		first && 'media--first', stacked && 'media--stacked', !pictured && 'media--words',
		!pictured && worded && 'media--split', !so_editing && 'media--site', so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['media__inner', so_o?.container]}>
		{#if so_editing || has(eyebrow) || has(heading) || has(body) || has(points) || button || more}
			<div class={['media__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="media__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['media__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['media__body', so_o?.body]} />{/if}
				{#if has(points)}
					<ul class={['media__points', so_o?.points]}>
						{#each points as item, i (item.id)}
							{#if has(item.text)}
								<li class="media__point">
									{#if marker !== 'none'}
										<span aria-hidden="true" class={['media__mark', so_o?.mark, so_oi?.[item.id]?.mark]}>
											{#if marker === 'check'}<SoIcon name="check" />{:else if marker === 'number'}{i + 1}{:else}–{/if}
										</span>
									{/if}
									<span class={['media__point-text', so_o?.pointText, so_oi?.[item.id]?.pointText]} data-so-text={so_text?.('points.text', item.id)}>{item.text}</span>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if button || more}
					<div class={['media__actions', so_o?.actions]}>
						{#if button}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['media__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
						{#if more}
							<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['media__link', so_o?.link]}>{linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if pictured}
			<figure class={['media__frame', so_o?.frame]}>
				<div class="media__crop">
					<SoImage {image} eager={so_eager} sizes={stacked ? '100vw' : '(min-width: 1280px) 800px, (min-width: 1024px) 65vw, 100vw'} class={['media__image', so_o?.media]} />
				</div>
				{#if has(caption)}
					<figcaption data-so-text={so_text?.('caption')} class={['media__caption', so_o?.caption]}>{caption}</figcaption>
				{/if}
			</figure>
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
	:where(.media--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.media--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.media--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Container's split: how many of twelve columns the picture takes beside the copy. Plainly: side by side from
	 * tablet up on twelve tracks, each across its share; stacked below.
	 */
	:where(.media__inner) {
		--media-split: 7;
	}
	@media (min-width: 768px) {
		:where(.media__inner) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.media__inner > .media__frame) {
			grid-column: span var(--media-split);
			min-width: 0;
		}
		:where(.media__inner > .media__content) {
			grid-column: span calc(12 - var(--media-split));
			min-width: 0;
		}
	}
</style>
