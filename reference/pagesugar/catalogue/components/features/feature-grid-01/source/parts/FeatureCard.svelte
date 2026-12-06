<!--
	One feature: media, title, description and link, in that order. It renders four sibling rows
	and no wrapper, so the grid's list item can line them up across a row with subgrid. It is an
	internal renderer: positioning, padding, the hover tone and the focus ring come from
	FeatureGrid.svelte.
-->
<script lang="ts">
	import { splitLabel } from '../label';
	import type { Feature, FeatureCardVariant } from '../types';

	interface Props {
		feature: Feature;
		/** Heading level for the card title. */
		headingLevel?: 3 | 4;
		/** Bordered and filled cards run images to their edges; plain cards round them. */
		variant?: FeatureCardVariant;
	}

	let { feature, headingLevel = 3, variant = 'bordered' }: Props = $props();

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);
	const bleed = $derived(variant !== 'plain');
	const linkLabel = $derived(splitLabel(feature.link?.label ?? ''));
</script>

<div class="min-w-0">
	{#if feature.image}
		<img
			src={feature.image.src}
			alt={feature.image.alt}
			width={feature.image.width}
			height={feature.image.height}
			loading="lazy"
			decoding="async"
			class={[
				'block aspect-[16/10] max-w-none bg-(--_surface) object-cover',
				bleed
					? 'feature-grid__bleed -ms-6 -mt-6 mb-6 w-[calc(100%+3rem)] sm:-ms-8 sm:-mt-8 sm:mb-8 sm:w-[calc(100%+4rem)]'
					: 'mb-6 w-full rounded-xl'
			]}
		/>
	{/if}
	{#if (feature.icon && !feature.image) || feature.badge}
		<!-- The marks line: the icon at the start and the badge at the end, so titles of any length start on one line. -->
		<div class="feature-grid__marks mb-4 flex min-h-6 items-center justify-between gap-4">
			{#if feature.icon && !feature.image}
				<!-- The icon labels the card at illustration size, in the accent and without a tile behind it. -->
				<span class="flex size-6 shrink-0 text-(--_accent) *:size-6" aria-hidden="true">
					{@render feature.icon()}
				</span>
			{/if}
			{#if feature.badge}
				<p
					class="inline-flex min-h-6 max-w-full items-center rounded-full px-2 text-xs leading-4 font-medium [overflow-wrap:anywhere] text-(--_ink) ring-1 ring-(--_hairline) ring-inset"
				>
					{feature.badge}
				</p>
			{/if}
		</div>
	{/if}
</div>

<svelte:element
	this={heading}
	id="{uid}-title"
	class="min-w-0 text-lg leading-[1.3] font-semibold tracking-[-0.015em] text-balance break-words text-(--_ink) rtl:tracking-normal"
>
	{feature.title}
</svelte:element>

<p class="mt-2 max-w-[52ch] min-w-0 text-base leading-6 text-pretty break-words text-(--_muted)">
	{feature.description}
</p>

<!-- The link row sits on the cell floor, so wrapped and single-line links in one row end on the same line. -->
<div class="min-w-0 self-end">
	{#if feature.link}
		<!-- The link's box stretches over the whole card, so the card is the target and the link keeps its own name. -->
		<a
			href={feature.link.href}
			id="{uid}-link"
			aria-labelledby="{uid}-link {uid}-title"
			class="feature-grid__link mt-6 inline-flex max-w-full text-sm leading-5 font-medium break-words text-(--_ink) after:absolute after:inset-0 focus-visible:outline-none"
		>
			<!-- The arrow runs inline, held to the last word, so a wrapped label never leaves it alone on a line. -->
			<span class="min-w-0 [overflow-wrap:anywhere]"
				>{linkLabel.head}<span class={linkLabel.grouped ? 'whitespace-nowrap' : undefined}
					>{linkLabel.tail}<svg
						class="feature-grid__arrow ms-2 inline-block size-4 align-[-0.1875rem] rtl:-scale-x-100"
						viewBox="0 0 16 16"
						fill="none"
						aria-hidden="true"
						><path
							d="M3 8h9.5M8.5 4l4 4-4 4"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
						/></svg
					></span
				></span
			>
		</a>
	{/if}
</div>
