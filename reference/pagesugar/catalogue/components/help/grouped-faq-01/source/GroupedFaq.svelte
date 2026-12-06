<script module lang="ts">
	export interface FaqQuestion {
		question: string;
		/** Plain text answer. Line breaks are preserved, so a blank line starts a new paragraph. */
		answer: string;
		/** Render this answer open, in the server HTML too. */
		open?: boolean;
	}

	export interface FaqGroup {
		/** URL-safe and unique within the section; becomes the group's anchor after the id prefix. */
		id: string;
		title: string;
		description?: string;
		items: FaqQuestion[];
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Topic groups in display order. Groups with no questions are skipped. */
		groups: FaqGroup[];
		/** Section heading. */
		title: string;
		/** Short uppercase label above the title. */
		eyebrow?: string;
		/** One or two sentences under the title. */
		description?: string;
		/** Section heading level; group titles use the next level and questions the one after. */
		headingLevel?: 2 | 3 | 4;
		/** Render the topic index. Defaults to on when three or more groups have questions. */
		showTopicNav?: boolean;
		/** Topic index above the groups, or in a sticky column beside them from lg. */
		topicNavPlacement?: 'top' | 'sidebar';
		/** Accessible name and visible label of the topic index. */
		topicNavLabel?: string;
		/** Prefix for every id and anchor. Defaults to a per-instance id; set it for stable links. */
		idPrefix?: string;
		/** Content after the last group, such as a contact link. */
		footer?: Snippet;
	}

	let {
		groups,
		title,
		eyebrow,
		description,
		headingLevel = 2,
		showTopicNav,
		topicNavPlacement = 'sidebar',
		topicNavLabel = 'FAQ topics',
		idPrefix,
		footer
	}: Props = $props();

	const uid = $props.id();
	const prefix = $derived(idPrefix || uid);
	const sectionHeading = $derived(`h${headingLevel}`);
	const groupHeading = $derived(`h${headingLevel + 1}`);
	const questionHeading = $derived(`h${headingLevel + 2}`);

	/* An empty group would be a heading with nothing under it, so it is not rendered or linked. */
	const visible = $derived(groups.filter((group) => group.items.length > 0));
	const navShown = $derived(visible.length > 0 && (showTopicNav ?? visible.length >= 3));
	const sidebar = $derived(navShown && topicNavPlacement === 'sidebar');
	/* Group anchors are prefix-id; the component's own ids use a double hyphen so a group
	   called "title" or "nav" cannot collide with them. */
	const anchor = (group: FaqGroup) => `${prefix}-${group.id}`;

	/*
	 * In the sticky column, mark the topic being read: the last group whose top has passed
	 * 30% of the viewport, the first group while it is on screen but not yet that high, or at
	 * the foot of the page the last one on screen. Nothing once the section has scrolled past.
	 * Without JavaScript the index still works; it just marks nothing.
	 */
	let current = $state<string | null>(null);

	$effect(() => {
		if (!sidebar) {
			current = null;
			return;
		}
		const ids = visible.map(anchor);
		let frame = 0;

		const update = () => {
			frame = 0;
			const line = window.innerHeight * 0.3;
			const atEnd =
				window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
			let next: string | null = null;
			let bottom = 0;
			for (const [index, id] of ids.entries()) {
				const box = document.getElementById(id)?.getBoundingClientRect();
				if (!box) continue;
				const onScreen = box.top < window.innerHeight;
				if (box.top <= line || (atEnd && onScreen) || (index === 0 && onScreen)) {
					next = id;
					bottom = box.bottom;
				}
			}
			current = next && bottom > 0 ? next : null;
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		/* Opening or closing an answer moves later groups without a scroll event. */
		const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
		for (const id of ids) {
			const group = document.getElementById(id);
			if (group) resize?.observe(group);
		}

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			resize?.disconnect();
			cancelAnimationFrame(frame);
		};
	});
</script>

<section
	class="grouped-faq px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{prefix}--title"
>
	<div class="mx-auto max-w-6xl">
		<div class="max-w-2xl">
			{#if eyebrow}
				<p
					class="mb-2 text-xs leading-none font-medium tracking-[0.06em] text-balance wrap-anywhere text-(--_muted) uppercase rtl:tracking-normal"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={sectionHeading}
				id="{prefix}--title"
				class="text-3xl leading-[1.15] font-semibold tracking-[-0.02em] text-balance wrap-anywhere text-(--_ink) sm:text-4xl rtl:tracking-normal"
			>
				{title}
			</svelte:element>
			{#if description}
				<p
					class="mt-4 max-w-lg text-base leading-[1.6] text-pretty wrap-anywhere text-(--_muted) sm:text-lg"
				>
					{description}
				</p>
			{/if}
		</div>

		{#if visible.length > 0}
			<div
				class={[
					'mt-12 grid grid-cols-[minmax(0,1fr)] gap-12 lg:mt-16',
					sidebar && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] lg:gap-16'
				]}
			>
				{#if navShown}
					<nav
						aria-labelledby="{prefix}--nav"
						class={sidebar ? 'lg:sticky lg:top-(--_scroll-offset) lg:self-start' : undefined}
					>
						<p id="{prefix}--nav" class="text-sm leading-5 font-medium text-(--_muted)">
							{topicNavLabel}
						</p>
						<ul
							class={[
								'mt-2 grid gap-x-5',
								visible.length === 1 ? 'grid-cols-1' : 'grid-cols-2',
								visible.length >= 3 && 'sm:grid-cols-3',
								sidebar ? 'lg:grid-cols-1' : visible.length >= 4 && 'lg:grid-cols-4'
							]}
						>
							{#each visible as group (group.id)}
								{@const id = anchor(group)}
								<li class="flex">
									<a
										href="#{id}"
										aria-current={current === id ? 'location' : undefined}
										class={[
											'grouped-faq__topic group/topic flex w-full items-baseline justify-between gap-5 border-t border-(--_hairline) py-3 text-base leading-6 font-medium text-(--_ink) transition-[color,border-color] duration-150 ease-(--_ease) hover:border-(--_accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) aria-[current=location]:border-(--_accent)',
											sidebar &&
												'lg:border-s lg:border-t-0 lg:ps-4 lg:text-(--_muted) lg:hover:text-(--_ink) lg:aria-[current=location]:text-(--_ink)'
										]}
									>
										<span
											class="grouped-faq__press min-w-0 text-pretty wrap-anywhere transition-[translate] duration-80 ease-(--_ease) group-active/topic:translate-y-px motion-reduce:transition-none motion-reduce:group-active/topic:translate-y-0"
											>{group.title}</span
										>
										<span class="text-sm text-(--_muted) tabular-nums" aria-hidden="true">
											{group.items.length}
										</span>
									</a>
								</li>
							{/each}
						</ul>
					</nav>
				{/if}

				<div>
					{#each visible as group, index (group.id)}
						<div
							id={anchor(group)}
							class={[
								'grid scroll-mt-(--_scroll-offset) grid-cols-[minmax(0,1fr)] border-t border-(--_ink)',
								index > 0 && 'mt-12 lg:mt-16',
								!sidebar && 'lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16'
							]}
						>
							<div class="pt-5">
								<svelte:element
									this={groupHeading}
									class="text-2xl leading-[1.2] font-semibold tracking-[-0.02em] text-balance wrap-anywhere text-(--_ink) rtl:tracking-normal"
								>
									{group.title}
								</svelte:element>
								{#if group.description}
									<p
										class="mt-2 max-w-sm text-base leading-[1.6] text-pretty wrap-anywhere text-(--_muted)"
									>
										{group.description}
									</p>
								{/if}
							</div>

							<div
								class={[
									'mt-5 divide-y divide-(--_hairline) border-y border-(--_hairline)',
									!sidebar && 'lg:mt-0 lg:self-start lg:border-t-0'
								]}
							>
								{#each group.items as item, i (i)}
									<details class="grouped-faq__item group/item" open={item.open || undefined}>
										<summary
											class="grouped-faq__summary group/summary flex cursor-pointer list-none items-start justify-between gap-5 rounded py-5 text-lg leading-[1.3] font-medium tracking-[-0.015em] text-(--_ink) group-open/item:pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) rtl:tracking-normal"
										>
											<svelte:element
												this={questionHeading}
												class="min-w-0 text-pretty wrap-anywhere"
											>
												{item.question}
											</svelte:element>
											<span
												class="grouped-faq__glyph flex h-lh shrink-0 items-center transition-[translate] duration-80 ease-(--_ease) group-active/summary:translate-y-px motion-reduce:transition-none motion-reduce:group-active/summary:translate-y-0"
												aria-hidden="true"
											>
												<svg
													class="grouped-faq__chevron size-5 text-(--_muted)"
													viewBox="0 0 20 20"
													fill="none"
												>
													<path
														d="M5 7.5l5 5 5-5"
														stroke="currentColor"
														stroke-width="1.5"
														stroke-linecap="round"
														stroke-linejoin="round"
													/>
												</svg>
											</span>
										</summary>
										<div class="pe-12 pb-5">
											<p
												class="max-w-lg text-base leading-[1.6] text-pretty wrap-anywhere whitespace-pre-line text-(--_muted) rtl:max-w-md"
											>
												{item.answer}
											</p>
										</div>
									</details>
								{/each}
							</div>
						</div>
					{/each}

					{#if footer}
						<div
							class={[
								'mt-12 max-w-lg text-base leading-[1.6] text-pretty text-(--_muted)',
								!sidebar && 'lg:ms-[calc((100%-4rem)/3+4rem)]'
							]}
						>
							{@render footer()}
						</div>
					{/if}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	/* Public tokens: set --grouped-faq-* on this section or any ancestor to retone it. */
	.grouped-faq {
		--_accent: var(--grouped-faq-accent, #18181b);
		--_on-accent: var(--grouped-faq-on-accent, #ffffff);
		--_ink: var(--grouped-faq-ink, #18181b);
		--_muted: var(--grouped-faq-muted, #52525b);
		--_hairline: var(--grouped-faq-hairline, rgb(0 0 0 / 0.1));
		/* Clears a sticky site header when a topic link jumps to its group. */
		--_scroll-offset: var(--grouped-faq-scroll-offset, 6rem);
		interpolate-size: allow-keywords;
		/* The state-change curve, read by the transition utilities and the chevron below. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Safari still draws its own disclosure triangle unless the marker is removed. */
	.grouped-faq__summary::-webkit-details-marker {
		display: none;
	}

	/*
	 * The answer grows to its height where ::details-content and interpolate-size exist, and
	 * opens at once elsewhere. Closing uses the exit curve at 160 ms; opening the enter curve
	 * at 220 ms.
	 */
	.grouped-faq__item::details-content {
		block-size: 0;
		overflow-y: clip;
		transition:
			block-size 160ms cubic-bezier(0.4, 0, 1, 1),
			content-visibility 160ms cubic-bezier(0.4, 0, 1, 1) allow-discrete;
	}

	.grouped-faq__item[open]::details-content {
		block-size: auto;
		transition:
			block-size 220ms cubic-bezier(0.16, 1, 0.3, 1),
			content-visibility 220ms cubic-bezier(0.16, 1, 0.3, 1) allow-discrete;
	}

	/*
	 * The chevron's states are CSS because each transitions on its own clock: closing uses the
	 * exit curve at 160 ms, opening the enter curve at 220 ms, colour 150 ms either way. Its open
	 * and hover colours live here with those transitions; hover wins over open.
	 */
	.grouped-faq__chevron {
		transition:
			transform 160ms cubic-bezier(0.4, 0, 1, 1),
			color 150ms var(--_ease);
	}

	.grouped-faq__item[open] .grouped-faq__chevron {
		color: var(--_accent);
		transform: rotate(180deg);
		transition:
			transform 220ms cubic-bezier(0.16, 1, 0.3, 1),
			color 150ms var(--_ease);
	}

	@media (hover: hover) {
		.grouped-faq__summary:hover .grouped-faq__chevron {
			color: var(--_ink);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.grouped-faq__item::details-content,
		.grouped-faq__item[open]::details-content {
			transition: none;
		}

		.grouped-faq__chevron,
		.grouped-faq__item[open] .grouped-faq__chevron {
			transition: color 150ms var(--_ease);
		}
	}
</style>
