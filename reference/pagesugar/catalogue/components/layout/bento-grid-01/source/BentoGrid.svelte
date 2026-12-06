<script lang="ts" module>
	import type { Snippet } from 'svelte';

	/** Columns × rows a card covers from 768 px. Below that every card is one column wide. */
	export type BentoSpan = '1x1' | '2x1' | '1x2' | '2x2';

	export interface BentoItem {
		/** Stable key for the card, unique within `items`. */
		id: string;
		title: string;
		description?: string;
		/** Image, illustration or product surface, filling the foot of the card. */
		media?: Snippet;
		/** Defaults to `1x1`. */
		span?: BentoSpan;
		/** Turns the title into the card's one link; its hit area covers the card. */
		href?: string;
		/** Position in the one-column phone layout. Visual only: reading and tab order follow `items`. */
		mobileOrder?: number;
	}
</script>

<script lang="ts">
	interface Props {
		/** The cards, in reading order. */
		items: BentoItem[];
		/** Desktop columns: 3 from 768 px, or 4 from 1024 px (2 in between). */
		columns?: 3 | 4;
		/** Short label above the section title. */
		eyebrow?: string;
		/** Section heading. */
		title?: string;
		/** One or two sentences under the title. */
		description?: string;
		/** Replaces the eyebrow, title and description. Put `headingId` on your heading to name the section. */
		intro?: Snippet<[headingId: string]>;
		/** Replaces the inside of each card; the grid keeps its span and order. */
		card?: Snippet<[item: BentoItem]>;
		/** Heading level of each card title. */
		headingLevel?: 3 | 4;
	}

	let {
		items,
		columns = 3,
		eyebrow,
		title,
		description,
		intro,
		card,
		headingLevel = 3
	}: Props = $props();

	const uid = $props.id();
	const headingId = `${uid}-title`;

	/* Every class is a complete static string, so Tailwind sees it in the source. */
	const GRID = {
		3: 'md:grid-cols-3',
		4: 'md:grid-cols-2 lg:grid-cols-4'
	} as const;

	const SPAN: Record<BentoSpan, string> = {
		'1x1': '',
		'2x1': 'md:col-span-2',
		'1x2': 'md:row-span-2',
		'2x2': 'md:col-span-2 md:row-span-2'
	};

	/*
	 * Phone order: cards with a mobileOrder first, ascending, then the rest in the order given.
	 * Applied as CSS order below 768 px only, so the desktop grid and the DOM keep the given order.
	 */
	const phoneOrder = $derived.by(() => {
		if (!items.some((item) => item.mobileOrder !== undefined)) return undefined;
		const ranked = items
			.map((item, index) => ({ id: item.id, key: item.mobileOrder ?? Infinity, index }))
			.sort((a, b) => a.key - b.key || a.index - b.index);
		return new Map(ranked.map((entry, rank) => [entry.id, rank + 1]));
	});

	/* One card fills the row rather than standing alone in the first column. */
	const spanFor = (item: BentoItem) =>
		items.length === 1 ? 'md:col-span-full' : SPAN[item.span ?? '1x1'];

	/* The lead keeps its larger title and media at every width, so it still leads on phones. */
	const isLead = (item: BentoItem) => item.span === '2x2' || items.length === 1;

	/*
	 * Media fills what the text leaves. Single cells hold theirs at one height on the card's foot,
	 * so the media in a row starts on one line however long each description runs.
	 */
	const mediaFor = (item: BentoItem) =>
		isLead(item)
			? 'min-h-64 flex-1'
			: (item.span ?? '1x1') === '1x1'
				? 'mt-auto h-36 flex-none'
				: 'min-h-36 flex-1';
</script>

<section
	class="bento-grid px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby={intro || title ? headingId : undefined}
>
	<div class="mx-auto max-w-6xl">
		{#if intro}
			<div class="bento-grid__intro mb-12 max-w-2xl text-start sm:mb-16">
				{@render intro(headingId)}
			</div>
		{:else if eyebrow || title || description}
			<div class="mb-12 max-w-2xl text-start sm:mb-16">
				{#if eyebrow}
					<p
						class="text-xs leading-none font-medium tracking-[0.06em] text-balance text-(--_muted) uppercase rtl:tracking-normal rtl:normal-case"
					>
						{eyebrow}
					</p>
				{/if}
				{#if title}
					<h2
						id={headingId}
						class={[
							'text-3xl leading-[1.15] font-semibold tracking-tight text-balance break-words text-(--_ink) sm:text-4xl rtl:tracking-normal',
							eyebrow && 'mt-2'
						]}
					>
						{title}
					</h2>
				{/if}
				{#if description}
					<p
						class={[
							'max-w-xl text-base leading-6 text-pretty text-(--_muted) sm:text-lg sm:leading-7',
							(eyebrow || title) && 'mt-4'
						]}
					>
						{description}
					</p>
				{/if}
			</div>
		{/if}

		{#if items.length}
			<!--
				No dense packing: cards fill the grid in the order given, so what is seen, what is read
				and what is tabbed through stay the same. Rows are auto-sized, so a card grows with its
				text instead of clipping it.
			-->
			<ul role="list" class={['grid grid-cols-1 gap-4', GRID[columns]]}>
				{#each items as item (item.id)}
					<li
						class={[
							'bento-grid__cell min-w-0 max-md:order-(--_order)',
							spanFor(item),
							card
								? 'grid'
								: 'bento-grid__card relative isolate flex flex-col overflow-hidden rounded-(--_radius) bg-(--_surface)',
							!card && item.href && 'bento-grid__card--linked'
						]}
						style:--_order={phoneOrder?.get(item.id)}
					>
						{#if card}
							{@render card(item)}
						{:else}
							<div class="p-6">
								<svelte:element
									this={`h${headingLevel}`}
									class={[
										'leading-[1.3] font-semibold tracking-[-0.015em] text-balance break-words text-(--_ink) rtl:tracking-normal',
										isLead(item) ? 'text-xl' : 'text-lg'
									]}
								>
									{#if item.href}
										<a href={item.href} class="bento-grid__link"
											>{item.title}&#8288;<svg
												class="bento-grid__arrow ms-1 inline-block size-4 align-[-0.125em] text-(--_muted) rtl:-scale-x-100"
												viewBox="0 0 16 16"
												fill="none"
												stroke="currentColor"
												stroke-width="1.75"
												stroke-linecap="round"
												stroke-linejoin="round"
												aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg
											></a
										>
									{:else}
										{item.title}
									{/if}
								</svelte:element>
								{#if item.description}
									<p
										class="mt-2 max-w-[30em] text-base leading-6 text-pretty break-words text-(--_muted)"
									>
										{item.description}
									</p>
								{/if}
							</div>
							{#if item.media}
								<div class={['bento-grid__media relative bg-(--_raised)', mediaFor(item)]}>
									{@render item.media()}
								</div>
							{/if}
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* Public tokens: set --bento-grid-* on this section or any ancestor to retone it. */
	.bento-grid {
		--_accent: var(--bento-grid-accent, #18181b);
		--_ink: var(--bento-grid-ink, #18181b);
		--_muted: var(--bento-grid-muted, #52525b);
		--_hairline: var(--bento-grid-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--bento-grid-surface, #ffffff);
		--_raised: var(--bento-grid-raised, #fafafa);
		--_radius: var(--bento-grid-radius, 16px);

		/* Formulas, read by the card rules below. */
		--_hairline-hover: color-mix(in oklab, var(--_ink) 22%, transparent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * The card surface and its hover, press and focus live together here, because the card reacts
	 * to its title link (a relation between elements), and one state keeps one home.
	 */
	.bento-grid__card {
		box-shadow: 0 0 0 1px var(--_hairline);
		transition-property: box-shadow, transform;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}
	/* Whatever the media snippet renders fills the area: content the grid does not render, so CSS. */
	.bento-grid__media > :global(:where(img, video, picture, svg)) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.bento-grid__media > :global(:where(picture) > img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* Linked cards: the title link's ::after covers the card, media included. One link, one tab stop. */
	.bento-grid__link::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		border-radius: var(--_radius);
	}
	.bento-grid__arrow {
		transition-property: color, transform;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}

	/* Hover exists only where the click lands: the link's area, which is the whole linked card. */
	@media (hover: hover) {
		.bento-grid__card--linked:has(:global(.bento-grid__link:hover)) {
			box-shadow: 0 0 0 1px var(--_hairline-hover);
		}
		.bento-grid__link:hover .bento-grid__arrow {
			color: var(--_ink);
		}
	}
	/* The arrow's nudge is movement, so it exists only when motion is allowed. */
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		/* In right-to-left text the arrow's rtl:-scale-x-100 flips this nudge with it. */
		.bento-grid__link:hover .bento-grid__arrow {
			transform: translateX(2px);
		}
	}

	/* A press settles the card by 1%: on a 760 px lead card a full 2% would move its edge 8 px. */
	.bento-grid__card--linked:has(:global(.bento-grid__link:active)) {
		transform: scale(0.99);
		transition-duration: 80ms;
	}

	/* Fallback ring on the link itself; replaced by a ring round the whole card where :has() works. */
	.bento-grid__link:focus-visible {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
		border-radius: 2px;
	}
	@supports selector(:has(*)) {
		.bento-grid__link:focus-visible {
			outline: none;
		}
		.bento-grid__card--linked:has(:global(.bento-grid__link:focus-visible)) {
			outline: 2px solid var(--_accent);
			outline-offset: 2px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bento-grid__card,
		.bento-grid__arrow {
			transition-property: box-shadow, color;
		}
		.bento-grid__card--linked:has(:global(.bento-grid__link:active)) {
			transform: none;
		}
	}
</style>
