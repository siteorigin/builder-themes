<script lang="ts">
	import FeatureCard from './parts/FeatureCard.svelte';
	import { splitLabel } from './label';
	import type { Feature, FeatureCardVariant, FeatureGridColumns, FeatureLink } from './types';

	interface Props {
		/** Features in display order. An empty list renders the introduction and no grid. */
		features: Feature[];
		/** Short label set small and uppercase above the title. */
		eyebrow?: string;
		/** Section heading; it also names the section. */
		title?: string;
		/** One or two sentences under the title. */
		description?: string;
		/** Columns from 1024 px up. Phones show one column and tablets two. */
		columns?: FeatureGridColumns;
		/** Card surface: cells of one ruled panel, a rule above each card, or a raised fill. */
		cardVariant?: FeatureCardVariant;
		/** Level of the section heading; card titles use the next level down. */
		headingLevel?: 2 | 3;
		/** A secondary link under the grid, such as the full feature list. */
		action?: FeatureLink;
	}

	let {
		features,
		eyebrow,
		title,
		description,
		columns = 3,
		cardVariant = 'bordered',
		headingLevel = 2,
		action
	}: Props = $props();

	const uid = $props.id();
	const sectionHeading = $derived(`h${headingLevel}`);
	const cardHeading = $derived((headingLevel + 1) as 3 | 4);

	/*
	 * Never more columns than cards, so two features fill the row instead of leaving an empty
	 * cell beside them. The classes are written out in full so Tailwind can find them.
	 */
	const count = $derived(Math.min(columns, Math.max(features.length, 1)));
	const columnClass = $derived(
		count === 1
			? 'grid-cols-1'
			: count === 2
				? 'grid-cols-1 sm:grid-cols-2'
				: count === 3
					? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
					: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
	);

	/*
	 * A last card left alone on its row spans the row and takes the rail layout, so no row ends
	 * with an empty half. A lone feature takes the rail at every width from 640 px.
	 * Image cards are the exception below: a cell-sized image beside an empty two thirds reads worse.
	 */
	const lastClass = $derived.by(() => {
		const n = features.length;
		if (n === 1) return 'feature-grid__card--rail-sm feature-grid__card--rail-lg';
		// An image card keeps its column: its media is sized for a cell, not a row.
		if (features[n - 1].image) return '';
		const spanSm = count >= 2 && n % 2 === 1;
		if (count === 2)
			return spanSm ? 'sm:col-span-2 feature-grid__card--rail-sm feature-grid__card--rail-lg' : '';
		const spanLg = n % count === 1;
		return [
			spanSm && 'sm:col-span-2 feature-grid__card--rail-sm',
			spanLg
				? count === 3
					? 'lg:col-span-3 feature-grid__card--rail-lg'
					: 'lg:col-span-4 feature-grid__card--rail-lg'
				: spanSm && 'lg:col-span-1'
		]
			.filter(Boolean)
			.join(' ');
	});

	const actionLabel = $derived(splitLabel(action?.label ?? ''));

	// Bordered and filled cards are cells of one panel: each cell draws its end and bottom rules, and the
	// list runs one pixel past the panel so the outer ones are clipped.
	const panel = $derived(cardVariant !== 'plain');

	/*
	 * Plain cards are spaced by a margin under each card, not a row gap: a subgrid shares its
	 * parent's row gap out across its own rows, which would open space above cards with no media.
	 */
	const listClass = $derived(panel ? '-me-px -mb-px' : 'gap-x-8 -mb-8 sm:-mb-12');
	const itemClass = $derived(
		panel
			? 'border-e border-b border-(--_hairline) p-6 sm:p-8'
			: 'mb-8 border-t border-(--_hairline) pt-6 sm:mb-12 sm:pt-8'
	);
</script>

<section
	class="feature-grid px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby={title ? `${uid}-title` : undefined}
>
	<div class="mx-auto max-w-6xl">
		{#if eyebrow || title || description}
			<div class="max-w-2xl text-start">
				{#if eyebrow}
					<!-- Arabic and Hebrew are never letter-spaced and have no capitals, so the eyebrow steps up a size instead. -->
					<p
						class="text-xs leading-none font-medium tracking-[0.06em] text-balance text-(--_muted) uppercase rtl:text-sm rtl:tracking-normal"
					>
						{eyebrow}
					</p>
				{/if}
				{#if title}
					<svelte:element
						this={sectionHeading}
						id="{uid}-title"
						class={[
							'text-3xl leading-[1.15] font-semibold tracking-tight text-balance break-words text-(--_ink) sm:text-4xl rtl:tracking-normal',
							eyebrow && 'mt-2'
						]}
					>
						{title}
					</svelte:element>
				{/if}
				{#if description}
					<p
						class={[
							'max-w-xl text-base leading-6 text-pretty break-words text-(--_muted) sm:text-lg sm:leading-7',
							(eyebrow || title) && 'mt-4'
						]}
					>
						{description}
					</p>
				{/if}
			</div>
		{/if}

		{#if features.length > 0}
			<div
				class={[
					(eyebrow || title || description) && 'mt-12 sm:mt-16',
					panel && 'overflow-hidden rounded-2xl',
					cardVariant === 'bordered' && 'ring-1 ring-(--_hairline) ring-inset',
					cardVariant === 'filled' && 'bg-(--_surface)'
				]}
			>
				<!-- Four subgrid rows per card (media, title, description, link) keep every row of cards on shared lines. -->
				<ul role="list" class={['grid', columnClass, listClass]}>
					{#each features as feature, index (index)}
						<li
							class={[
								'feature-grid__card relative row-span-4 grid min-w-0 grid-rows-subgrid content-start gap-y-0 text-start',
								cardVariant === 'filled' && 'feature-grid__card--filled',
								index === features.length - 1 && lastClass,
								itemClass
							]}
						>
							<FeatureCard {feature} headingLevel={cardHeading} variant={cardVariant} />
						</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if action}
			<a
				href={action.href}
				class="feature-grid__action mt-12 inline-flex min-h-11 max-w-full items-center rounded-lg px-4 py-2 text-sm leading-5 font-medium break-words text-(--_ink) ring-1 ring-(--_control-border) ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) sm:mt-16"
			>
				<span class="min-w-0 [overflow-wrap:anywhere]"
					>{actionLabel.head}<span class={actionLabel.grouped ? 'whitespace-nowrap' : undefined}
						>{actionLabel.tail}<svg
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
</section>

<style>
	/* Public tokens: set --feature-grid-* on this section or any ancestor to retone it. */
	.feature-grid {
		--_accent: var(--feature-grid-accent, #18181b);
		--_on-accent: var(--feature-grid-on-accent, #ffffff);
		--_ink: var(--feature-grid-ink, #18181b);
		--_muted: var(--feature-grid-muted, #52525b);
		--_hairline: var(--feature-grid-hairline, rgb(0 0 0 / 0.08));
		--_control-border: var(--feature-grid-control-border, rgb(24 24 27 / 0.5));
		--_surface: var(--feature-grid-surface, #f4f4f5);
	}

	/*
	 * A linked card is one target: the link's box covers the card, the card takes the hover
	 * tone and the focus ring, and the arrow steps along the reading direction.
	 */
	.feature-grid__card,
	.feature-grid__action {
		transition-property: background-color, transform;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}
	.feature-grid :global(.feature-grid__arrow) {
		transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.feature-grid__card:has(:global(.feature-grid__link:hover)) {
			background-color: color-mix(in oklab, var(--_ink) 3%, transparent);
		}
		.feature-grid__card--filled:has(:global(.feature-grid__link:hover)) {
			background-color: color-mix(in oklab, var(--_surface) 94%, var(--_ink));
		}
		/* The arrow's right-to-left flip is a separate scale, so this nudge follows the reading direction. */
		.feature-grid__card:has(:global(.feature-grid__link:hover)) :global(.feature-grid__arrow),
		.feature-grid__action:hover :global(.feature-grid__arrow) {
			transform: translateX(2px);
		}
		.feature-grid__action:hover {
			background-color: color-mix(in oklab, var(--_ink) 4%, transparent);
		}
	}
	/* The ring sits 8px inside the cell with an 8px radius, clear of the panel's rounded corners. */
	.feature-grid__card :global(.feature-grid__link:focus-visible)::after {
		inset: 0.5rem;
		border-radius: 0.5rem;
		outline: 2px solid var(--_accent);
	}
	.feature-grid__action:active {
		transform: translateY(1px);
		transition-duration: 80ms;
	}

	/*
	 * The rail: a card with a whole row to itself sets its mark and title in the first third and
	 * the description and link beside them, starting level with the title.
	 */
	@media (min-width: 40rem) and (max-width: 63.999rem) {
		.feature-grid__card--rail-sm {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			grid-template-rows: auto auto 1fr;
			column-gap: 2rem;
		}
		.feature-grid__card--rail-sm > :global(:nth-child(1)) {
			grid-area: 1 / 1;
		}
		.feature-grid__card--rail-sm > :global(:nth-child(2)) {
			grid-area: 2 / 1;
		}
		.feature-grid__card--rail-sm > :global(:nth-child(3)) {
			grid-area: 2 / 2;
			margin-top: 0;
		}
		.feature-grid__card--rail-sm > :global(:nth-child(4)) {
			grid-area: 3 / 2;
		}
		.feature-grid__card--rail-sm :global(.feature-grid__marks) {
			justify-content: flex-start;
		}
	}
	@media (min-width: 64rem) {
		.feature-grid__card--rail-lg {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			grid-template-rows: auto auto 1fr;
			column-gap: 2rem;
		}
		.feature-grid__card--rail-lg > :global(:nth-child(1)) {
			grid-area: 1 / 1;
		}
		.feature-grid__card--rail-lg > :global(:nth-child(2)) {
			grid-area: 2 / 1;
		}
		.feature-grid__card--rail-lg > :global(:nth-child(3)) {
			grid-area: 2 / 2;
			margin-top: 0;
		}
		.feature-grid__card--rail-lg > :global(:nth-child(4)) {
			grid-area: 3 / 2;
		}
		.feature-grid__card--rail-lg :global(.feature-grid__marks) {
			justify-content: flex-start;
		}
	}

	/* Japanese breaks between phrases, never inside a word; Korean breaks at spaces. */
	.feature-grid:lang(ja) :global(:is(h2, h3, h4, p)) {
		word-break: auto-phrase;
	}
	.feature-grid:lang(ko) :global(:is(h2, h3, h4)) {
		word-break: keep-all;
		overflow-wrap: anywhere;
	}

	@media (prefers-reduced-motion: reduce) {
		.feature-grid :global(.feature-grid__arrow) {
			transition: none;
		}
		.feature-grid__action:active {
			transform: none;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: reduce) {
		.feature-grid__card:has(:global(.feature-grid__link:hover)) :global(.feature-grid__arrow),
		.feature-grid__action:hover :global(.feature-grid__arrow) {
			transform: none;
		}
	}
</style>
