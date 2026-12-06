<script module lang="ts">
	/** One plan column, in display order. */
	export interface ComparisonPlan {
		/** Key used in every row's `values`. */
		id: string;
		/** Plan name shown at the top of the column. */
		label: string;
		/** Display-only price string, e.g. "$12" or "Custom". Never parsed or charged. */
		price?: string;
		/** Shown under the price, e.g. "per seat per month". */
		period?: string;
		/** An ordinary link to your signup, checkout or contact page. */
		cta?: { label: string; href: string };
		/** Hold this column in the highlight band, name it with `highlightLabel` and fill its link. */
		highlighted?: boolean;
	}

	/**
	 * One cell: `true` included, `false` not included, `{ limited }` included with a limit,
	 * `{ excluded }` not included with a reason or what the plan offers instead, or a string shown
	 * as written ("10 GB"). A plan with no value renders "Not listed".
	 */
	export type ComparisonValue =
		| boolean
		| string
		| { limited: string; excluded?: never }
		| { excluded: string; limited?: never };

	export interface ComparisonRow {
		feature: string;
		/** One short line under the feature name. Not a tooltip. */
		description?: string;
		/** Keyed by plan id; the column order always follows `plans`. */
		values: Record<string, ComparisonValue | null | undefined>;
	}

	export interface ComparisonGroup {
		/** Group heading. Hidden when there is only one group. */
		label: string;
		rows: ComparisonRow[];
	}

	/** Text equivalents for the marks, read by screen readers and shown where there is no mark. */
	export interface ComparisonLabels {
		included: string;
		excluded: string;
		limited: string;
		notListed: string;
		scrollHint: string;
	}
</script>

<script lang="ts">
	interface Props {
		plans: ComparisonPlan[];
		groups: ComparisonGroup[];
		title: string;
		description?: string;
		/** Short label set small and uppercase above the title, e.g. "Compare plans". */
		eyebrow?: string;
		headingLevel?: 2 | 3 | 4 | 5;
		/** Replace any of the mark labels, e.g. { included: 'Covered' }. */
		labels?: Partial<ComparisonLabels>;
		/** Keep the plan row in view while the page scrolls (from the lg breakpoint). */
		stickyHeader?: boolean;
		/** Text shown above the highlighted plan's name. */
		highlightLabel?: string;
		/** Table caption for assistive technology; defaults to the title. Visually hidden. */
		caption?: string;
		/** Notes set small under the table, in order. */
		footnotes?: string[];
	}

	let {
		plans,
		groups,
		title,
		description,
		eyebrow,
		headingLevel = 2,
		labels = {},
		stickyHeader = true,
		highlightLabel = 'Recommended',
		caption,
		footnotes = []
	}: Props = $props();

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);

	/* Each label falls back on its own, so { included: undefined } never leaves a mark without text. */
	const text = $derived<ComparisonLabels>({
		included: labels.included ?? 'Included',
		excluded: labels.excluded ?? 'Not included',
		limited: labels.limited ?? 'Limited',
		notListed: labels.notListed ?? 'Not listed',
		scrollHint: labels.scrollHint ?? 'Scroll sideways to compare every plan'
	});

	const visibleGroups = $derived(groups.filter((group) => group.rows.length > 0));
	const showGroupLabels = $derived(visibleGroups.length > 1);
	const highlighted = $derived(plans.find((plan) => plan.highlighted));
	const anyHighlighted = $derived(highlighted !== undefined);
	const hasTable = $derived(plans.length > 0 && visibleGroups.length > 0);

	const lastGroup = $derived(visibleGroups.length - 1);

	/** Normalise a cell so the template reads one kind at a time. */
	function cell(row: ComparisonRow, plan: ComparisonPlan) {
		const value = Object.hasOwn(row.values, plan.id) ? row.values[plan.id] : undefined;
		if (value === true) return { kind: 'included' } as const;
		if (value === false) return { kind: 'excluded', note: null } as const;
		if (typeof value === 'string') return { kind: 'text', value } as const;
		if (value && typeof value === 'object') {
			// A limit wins over a stray excluded key, so a limited cell never loses its note.
			if (typeof value.limited === 'string')
				return { kind: 'limited', value: value.limited } as const;
			if (Object.hasOwn(value, 'excluded'))
				return { kind: 'excluded', note: value.excluded || null } as const;
		}
		return { kind: 'missing' } as const;
	}

	/*
	 * The strong move: the highlighted plan is one continuous raised column, from its header to its
	 * last row, instead of a badge on one cell. Every cell in that column carries the band; the first
	 * and last close it with the panel radius.
	 */
	function band(plan: ComparisonPlan, edge: 'top' | 'middle' | 'bottom') {
		if (!plan.highlighted) return '';
		return edge === 'top'
			? 'pricing-comparison-table__band pricing-comparison-table__band--top'
			: edge === 'bottom'
				? 'pricing-comparison-table__band pricing-comparison-table__band--bottom'
				: 'pricing-comparison-table__band';
	}
</script>

<section
	class="pricing-comparison-table px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
	aria-labelledby="{uid}-title"
>
	<div class="mx-auto max-w-6xl">
		<div class="max-w-2xl text-start">
			{#if eyebrow}
				<p
					class="mb-2 text-xs/none font-semibold tracking-[0.06em] text-balance text-(--_muted) uppercase rtl:tracking-normal"
				>
					{eyebrow}
				</p>
			{/if}
			<svelte:element
				this={heading}
				id="{uid}-title"
				class="text-3xl/tight font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) sm:text-4xl/tight rtl:tracking-normal"
			>
				{title}
			</svelte:element>
			{#if description}
				<p class="mt-4 max-w-xl text-base/relaxed text-pretty text-(--_muted) sm:text-lg/relaxed">
					{description}
				</p>
			{/if}
		</div>

		{#if hasTable}
			<!--
				Shown only while the table actually overflows (see .pricing-comparison-table__hint), above
				it so it is read first. On a phone the highlighted column may start off screen, so the
				lead-in names it.
			-->
			<div class="pricing-comparison-table__hint mt-12 text-xs/5 lg:hidden" aria-hidden="true">
				{#if highlighted}
					<p class="font-medium break-words text-(--_ink)">
						{`${highlightLabel}: ${highlighted.label}`}
					</p>
				{/if}
				<p class="flex items-center gap-2 text-(--_muted)">
					{text.scrollHint}
					<svg class="h-5 w-4 shrink-0 rtl:-scale-x-100" viewBox="0 0 16 16" fill="none">
						<path
							d="M3.5 8h9m-3.5-3.5L12.5 8 9 11.5"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</p>
			</div>
			<!-- A scrollable region must be reachable by keyboard (WCAG 2.1.1), so tabindex stays. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<!-- Below lg the table scrolls inside this region; from lg it fits the container and the plan row can stick to the page. -->
			<div
				class="pricing-comparison-table__scroller relative mt-2 overflow-x-auto overscroll-x-contain rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--_accent) lg:mt-12 lg:overflow-visible"
				role="region"
				aria-labelledby="{uid}-caption"
				tabindex="0"
				style="--_plans: {plans.length}"
			>
				<table
					class="w-full min-w-[calc(8.5rem_+_var(--_plans)_*_9rem)] table-fixed border-separate border-spacing-0 text-start sm:min-w-[calc(12rem_+_var(--_plans)_*_10rem)] lg:min-w-0"
				>
					<caption id="{uid}-caption" class="sr-only">{caption ?? title}</caption>
					<colgroup>
						<col class="w-34 sm:w-48 lg:w-[30%]" />
						{#each plans as plan (plan.id)}
							<col />
						{/each}
					</colgroup>
					<!--
						The plan header is four rows (highlight label, name, price, link) so each part shares one
						line across columns however long a label or period runs. Only the name row sticks: a
						compact bar that keeps the columns named while the page scrolls.
					-->
					<thead>
						{#if anyHighlighted}
							<tr>
								<td class="pricing-comparison-table__corner bg-(--_surface)"></td>
								{#each plans as plan (plan.id)}
									<td class={['px-4 pt-6 align-bottom', band(plan, 'top')]}>
										{#if plan.highlighted}
											<p
												class="text-xs/5 font-semibold tracking-[0.02em] text-balance text-(--_accent) rtl:tracking-normal"
												aria-hidden="true"
											>
												{highlightLabel}
											</p>
										{/if}
									</td>
								{/each}
							</tr>
						{/if}
						<tr>
							<td
								class={[
									'pricing-comparison-table__corner bg-(--_surface)',
									stickyHeader && 'lg:sticky lg:top-(--_sticky-top) lg:z-10'
								]}
							></td>
							{#each plans as plan, index (plan.id)}
								<th
									scope="col"
									class={[
										'bg-(--_surface) px-4 pb-2 text-start align-bottom font-normal',
										anyHighlighted ? 'pt-2' : 'pt-6',
										stickyHeader && 'lg:sticky lg:top-(--_sticky-top) lg:z-10',
										band(plan, anyHighlighted ? 'middle' : 'top')
									]}
								>
									<span
										id="{uid}-plan-{index}"
										class="block text-base/6 font-semibold tracking-[-0.011em] break-words text-(--_ink) rtl:tracking-normal"
									>
										{plan.label}
									</span>
									{#if plan.highlighted}
										<span class="sr-only">{`, ${highlightLabel}`}</span>
									{/if}
								</th>
							{/each}
						</tr>
						<tr>
							<td class="pricing-comparison-table__corner bg-(--_surface)"></td>
							{#each plans as plan (plan.id)}
								<td class={['px-4 pt-2 align-top', band(plan, 'middle')]}>
									{#if plan.price}
										<p
											class="text-3xl/none font-semibold tracking-[-0.02em] whitespace-nowrap text-(--_ink) tabular-nums rtl:tracking-normal"
										>
											{plan.price}
										</p>
									{/if}
									{#if plan.period}
										<p
											class={[
												'text-sm/5 text-pretty break-words text-(--_muted)',
												plan.price && 'mt-2'
											]}
										>
											{plan.period}
										</p>
									{/if}
								</td>
							{/each}
						</tr>
						<tr>
							<td
								class="pricing-comparison-table__corner border-b border-(--_hairline) bg-(--_surface)"
							></td>
							{#each plans as plan, index (plan.id)}
								<td
									class={[
										'border-b border-(--_hairline) px-4 pt-6 pb-6 align-top',
										band(plan, 'middle')
									]}
								>
									{#if plan.cta}
										<a
											href={plan.cta.href}
											aria-describedby="{uid}-plan-{index}"
											class={[
												'pricing-comparison-table__cta flex min-h-11 w-full items-center justify-center rounded-lg px-2 py-2 text-center text-sm/5 font-medium break-words focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) lg:max-w-60',
												'transition-[color,background-color,box-shadow,translate] duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:translate-y-px active:duration-80 motion-reduce:transition-[color,background-color,box-shadow] motion-reduce:active:translate-y-0',
												plan.highlighted
													? 'pricing-comparison-table__cta--primary bg-(--_accent) text-(--_on-accent) hover:bg-(--_primary-hover)'
													: 'pricing-comparison-table__cta--secondary bg-(--_surface) text-(--_ink) ring-1 ring-(--_control-border) ring-inset hover:bg-(--_secondary-hover)'
											]}
										>
											{plan.cta.label}
										</a>
									{/if}
								</td>
							{/each}
						</tr>
					</thead>
					{#each visibleGroups as group, groupIndex (groupIndex)}
						<tbody>
							{#if showGroupLabels}
								<tr>
									<th
										scope="rowgroup"
										class={[
											'pricing-comparison-table__sticky-col ps-0 pe-4 pb-4 text-start align-bottom text-sm/5 font-semibold break-words text-(--_ink)',
											groupIndex === 0 ? 'pt-6' : 'pt-12'
										]}
									>
										{group.label}
									</th>
									{#each plans as plan (plan.id)}
										<td class={band(plan, 'middle')}></td>
									{/each}
								</tr>
							{/if}
							{#each group.rows as row, rowIndex (rowIndex)}
								{@const last = groupIndex === lastGroup && rowIndex === group.rows.length - 1}
								{@const ruled = showGroupLabels || groupIndex > 0 || rowIndex > 0}
								<tr>
									<th
										scope="row"
										class={[
											'pricing-comparison-table__sticky-col py-4 ps-0 pe-4 text-start align-top font-normal',
											ruled && 'border-t border-(--_hairline)'
										]}
									>
										<span class="block text-sm/5 text-pretty break-words text-(--_ink)">
											{row.feature}
										</span>
										{#if row.description}
											<span class="mt-1 block text-sm/5 text-pretty break-words text-(--_muted)">
												{row.description}
											</span>
										{/if}
									</th>
									{#each plans as plan (plan.id)}
										{@const value = cell(row, plan)}
										<td
											class={[
												'px-4 py-4 text-start align-top text-sm/5 break-words',
												ruled && 'border-t border-(--_hairline)',
												band(plan, last ? 'bottom' : 'middle')
											]}
										>
											{#if value.kind === 'included'}
												<!-- Marks use a box that starts at the glyph, so they sit on the text edge in either direction. -->
												<svg
													class="pricing-comparison-table__mark h-5 w-3 text-(--_accent)"
													viewBox="0.5 0 12 16"
													fill="none"
													aria-hidden="true"
												>
													<path
														d="M1.5 8.5l3 3 6-7"
														stroke="currentColor"
														stroke-width="1.75"
														stroke-linecap="round"
														stroke-linejoin="round"
													/>
												</svg>
												<span class="sr-only">{text.included}</span>
											{:else if value.kind === 'excluded'}
												<!-- The dash says no; a note says why, or what the plan has instead, in the muted tone. -->
												<span class="flex gap-2">
													<svg
														class="pricing-comparison-table__mark h-5 w-2 shrink-0 text-(--_muted)"
														viewBox="0.5 0 8 16"
														fill="none"
														aria-hidden="true"
													>
														<path
															d="M1.5 8h6"
															stroke="currentColor"
															stroke-width="1.5"
															stroke-linecap="round"
														/>
													</svg>
													{#if value.note}
														<span class="min-w-0 text-pretty text-(--_muted)">
															<span class="sr-only">{`${text.excluded}: `}</span>{value.note}
														</span>
													{:else}
														<span class="sr-only">{text.excluded}</span>
													{/if}
												</span>
											{:else if value.kind === 'limited'}
												<span class="flex gap-2">
													<!-- Half-filled ring: included, with the limit written beside it. -->
													<svg
														class="pricing-comparison-table__mark h-5 w-3 shrink-0 text-(--_accent)"
														viewBox="0.5 0 12 16"
														fill="none"
														aria-hidden="true"
													>
														<circle
															cx="6.25"
															cy="8"
															r="4.75"
															stroke="currentColor"
															stroke-width="1.5"
														/>
														<path d="M6.25 3.25a4.75 4.75 0 0 1 0 9.5z" fill="currentColor" />
													</svg>
													<span class="min-w-0 text-pretty text-(--_ink)">
														<span class="sr-only">{`${text.limited}: `}</span>{value.value}
													</span>
												</span>
											{:else if value.kind === 'text'}
												<span class="text-pretty text-(--_ink) tabular-nums">{value.value}</span>
											{:else}
												<span class="text-(--_muted)">{text.notListed}</span>
											{/if}
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					{/each}
				</table>
			</div>
		{/if}

		{#if hasTable && footnotes.length === 1}
			<p class="mt-6 max-w-[30em] text-sm/5 text-pretty text-(--_muted)">{footnotes[0]}</p>
		{:else if hasTable && footnotes.length > 1}
			<ol class="mt-6 max-w-[30em] list-decimal ps-4 text-sm/5 text-pretty text-(--_muted)">
				{#each footnotes as note, index (index)}
					<li class="ps-1">{note}</li>
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	/* Public tokens: set --pricing-comparison-table-* on this section or any ancestor to retone it. */
	.pricing-comparison-table {
		--_accent: var(--pricing-comparison-table-accent, #18181b);
		--_on-accent: var(--pricing-comparison-table-on-accent, #ffffff);
		--_ink: var(--pricing-comparison-table-ink, #18181b);
		--_muted: var(--pricing-comparison-table-muted, #52525b);
		--_hairline: var(--pricing-comparison-table-hairline, #e4e4e7);
		--_control-border: var(--pricing-comparison-table-control-border, #d4d4d8);
		--_surface: var(--pricing-comparison-table-surface, #ffffff);
		--_band: var(--pricing-comparison-table-band, #fafafa);
		--_sticky-top: var(--pricing-comparison-table-sticky-top, 0px);
		timeline-scope: --pct-scroll;

		/* Formulas, read by the links' hover utilities: one step of tone, never a fade. */
		--_primary-hover: color-mix(in oklab, var(--_accent) 86%, var(--_on-accent));
		--_secondary-hover: color-mix(in oklab, var(--_ink) 5%, var(--_surface));
	}

	/*
	 * The highlight band: a raised fill with a hairline down both sides, closed at top and bottom.
	 * CSS because the layered edges differ per cell and the fill replaces the header cells' surface.
	 */
	.pricing-comparison-table__band {
		background-color: var(--_band);
		box-shadow:
			inset 1px 0 0 var(--_hairline),
			inset -1px 0 0 var(--_hairline);
	}
	.pricing-comparison-table__band--top {
		border-start-start-radius: 0.75rem;
		border-start-end-radius: 0.75rem;
		box-shadow:
			inset 1px 0 0 var(--_hairline),
			inset -1px 0 0 var(--_hairline),
			inset 0 1px 0 var(--_hairline);
	}
	.pricing-comparison-table__band--bottom {
		border-end-start-radius: 0.75rem;
		border-end-end-radius: 0.75rem;
		box-shadow:
			inset 1px 0 0 var(--_hairline),
			inset -1px 0 0 var(--_hairline),
			inset 0 -1px 0 var(--_hairline);
	}

	/*
	 * Below lg the feature column stays put while the plans scroll under it. Its edge hairline
	 * appears only once something has scrolled beneath it, where scroll-driven animation exists.
	 */
	/* Inline-size containment and position: relative keep the wide table, and the visually hidden labels inside it, from widening the page. */
	.pricing-comparison-table__scroller {
		contain: inline-size;
		scroll-timeline: --pct-scroll inline;
	}
	@media (width < 64rem) {
		.pricing-comparison-table__sticky-col,
		.pricing-comparison-table__corner {
			position: sticky;
			inset-inline-start: 0;
			z-index: 1;
			background-color: var(--_surface);
		}
		.pricing-comparison-table__corner {
			z-index: 2;
		}
	}
	/* Without scroll-driven animation the edge is always drawn, so the held column still reads as held. */
	@supports not (animation-timeline: scroll()) {
		@media (width < 64rem) {
			.pricing-comparison-table__sticky-col,
			.pricing-comparison-table__corner {
				box-shadow: inset -1px 0 0 var(--_hairline);
			}
			.pricing-comparison-table__sticky-col:dir(rtl),
			.pricing-comparison-table__corner:dir(rtl) {
				box-shadow: inset 1px 0 0 var(--_hairline);
			}
		}
	}
	@supports (animation-timeline: scroll()) {
		@media (width < 64rem) {
			.pricing-comparison-table__sticky-col,
			.pricing-comparison-table__corner {
				animation: edge linear both;
				animation-timeline: --pct-scroll;
				animation-range: 0 1rem;
			}
			.pricing-comparison-table__sticky-col:dir(rtl),
			.pricing-comparison-table__corner:dir(rtl) {
				animation-name: edge-rtl;
			}
			/* The hint shows only while the table actually scrolls, and fades as the end arrives. */
			.pricing-comparison-table__hint {
				opacity: 0;
				animation: hint linear both;
				animation-timeline: --pct-scroll;
			}
		}
	}
	@keyframes edge {
		from {
			box-shadow: inset -1px 0 0 transparent;
		}
		to {
			box-shadow: inset -1px 0 0 var(--_hairline);
		}
	}
	@keyframes edge-rtl {
		from {
			box-shadow: inset 1px 0 0 transparent;
		}
		to {
			box-shadow: inset 1px 0 0 var(--_hairline);
		}
	}
	@keyframes hint {
		0%,
		85% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}
</style>
