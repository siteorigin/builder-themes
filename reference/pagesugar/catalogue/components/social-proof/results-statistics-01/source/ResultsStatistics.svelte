<script module lang="ts">
	export interface ResultStat {
		/** The figure exactly as it should read, already formatted: "12,400", "99.95%", "1.2 million". */
		value: string;
		/** A unit set smaller after the figure, e.g. "ms", "days", "hours". Keep "%" in the value. */
		unit?: string;
		/** What the figure measures, e.g. "Teams planning in Halcyon". Read before the value by screen readers. */
		label: string;
		/** When and how it was measured, e.g. "Paid workspaces, 30 June 2026". */
		context?: string;
		/** The `id` of the note that explains this figure. Unknown ids render no marker. */
		noteId?: string;
	}

	export interface ResultNote {
		/** Referenced from `ResultStat.noteId`. Notes are numbered in the order given. */
		id: string;
		/** The methodology or source, in a sentence or two. */
		text: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Figures the business can substantiate, in reading order. An empty list renders nothing. */
		stats: ResultStat[];
		/** Methodology and source notes, listed under the figures and linked from their markers. */
		notes?: ResultNote[];
		/** Short label above the title. */
		eyebrow?: string;
		/** Section heading; the section is labelled by it. */
		title?: string;
		/** Accessible name for the section when there is no visible title. */
		label?: string;
		/** One or two sentences under the title, held to a readable measure. */
		description?: string;
		/** Extra content under the description, such as a link to the full report. */
		intro?: Snippet;
		/** `row` runs the figures across, `grid` sets them two by two, `split` puts the heading beside them. */
		layout?: 'row' | 'grid' | 'split';
		/** `plain` has no background, `panel` sets the section on a raised surface, `inverted` is a dark band. */
		tone?: 'plain' | 'panel' | 'inverted';
		/** Level of the section heading. */
		headingLevel?: 2 | 3;
		/** Accessible name of a footnote marker, followed by its number: "Note 1". */
		noteLabel?: string;
		/** Accessible name of a back link, followed by the figure's label: "Back to Uptime in 2025". */
		backLabel?: string;
		/** Accessible name of the list of notes. */
		notesLabel?: string;
	}

	let {
		stats,
		notes = [],
		eyebrow,
		title,
		label,
		description,
		intro,
		layout = 'row',
		tone = 'plain',
		headingLevel = 2,
		noteLabel = 'Note',
		backLabel = 'Back to',
		notesLabel = 'Notes'
	}: Props = $props();

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);
	const hasHeader = $derived(Boolean(eyebrow || title || description || intro));
	/*
	 * Split needs something to put beside the figures; without header content it lays out as a
	 * row. One figure under a heading would strand a short column across the band, so it takes
	 * the split rail whatever the layout.
	 */
	const shape = $derived(
		!hasHeader ? (layout === 'split' ? 'row' : layout) : stats.length === 1 ? 'split' : layout
	);
	const split = $derived(shape === 'split');

	/*
	 * Note numbers follow the notes array. The first note with a given non-empty id owns it: later
	 * duplicates still render but take no markers, so every marker and back link has one partner.
	 */
	const numberOf = $derived(
		new Map(
			notes.flatMap((note, index) =>
				note.id && notes.findIndex((other) => other.id === note.id) === index
					? [[note.id, index + 1] as const]
					: []
			)
		)
	);
	const citedBy = $derived(
		notes.map((note, index) =>
			note.id && numberOf.get(note.id) === index + 1
				? stats.flatMap((stat, statIndex) => (stat.noteId === note.id ? [statIndex] : []))
				: []
		)
	);
	/*
	 * Row: four figures run across from lg and pair up below it; three run across from lg; longer
	 * lists wrap in threes unless they divide into fours. Grid and split always pair. One figure
	 * takes the full width. The notes use the same columns, so each note starts on a figure's edge.
	 */
	const count = $derived(stats.length);
	/*
	 * Figure size follows the width each figure gets: one alone is set largest, three or fewer a
	 * row (or two a row in the grid) step up on wide screens, and four across stay at 48 px.
	 * Container queries are avoided here because containment would stop each figure's rows joining
	 * the shared subgrid.
	 *
	 * Figures are proportional on purpose. Set tabular at 48 to 72 px, Inter's "1" sits in a full
	 * digit cell and opens a visible gap ("1 1 min", "1 2,400"); these figures sit side by side,
	 * never in a column, so there is nothing for tabular widths to line up.
	 */
	const size = $derived(
		count === 1
			? 'text-6xl sm:text-7xl'
			: shape === 'grid' || (shape === 'row' && count <= 3)
				? 'text-5xl lg:text-6xl'
				: 'text-5xl'
	);
	const columns = $derived(
		count === 1
			? ''
			: shape !== 'row' || count === 2
				? 'sm:grid-cols-2'
				: count === 3
					? 'sm:grid-cols-2 lg:grid-cols-3'
					: count % 4 === 0
						? 'sm:grid-cols-2 lg:grid-cols-4'
						: 'sm:grid-cols-2 lg:grid-cols-3'
	);
</script>

{#if count > 0}
	<section
		class={[
			'results-statistics px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32',
			tone === 'inverted' && 'bg-(--_surface)'
		]}
		data-tone={tone}
		aria-labelledby={title ? `${uid}-title` : undefined}
		aria-label={title ? undefined : label}
	>
		<div class="mx-auto max-w-6xl">
			<div
				class={[
					tone === 'panel' && 'rounded-2xl bg-(--_surface) p-6 ring-1 ring-(--_hairline) sm:p-12',
					split && 'lg:grid lg:grid-cols-12 lg:gap-x-6'
				]}
			>
				{#if hasHeader}
					<div class={['max-w-2xl text-start', split && 'lg:col-span-4']}>
						{#if eyebrow}
							<p
								class="results-statistics__eyebrow text-xs leading-none font-medium tracking-[0.06em] text-balance break-words text-(--_muted) uppercase"
							>
								{eyebrow}
							</p>
						{/if}
						{#if title}
							<svelte:element
								this={heading}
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
						{#if intro}
							<div class={(eyebrow || title || description) && 'mt-6'}>
								{@render intro()}
							</div>
						{/if}
					</div>
				{/if}

				<div class={[hasHeader && 'mt-12', split && 'lg:col-span-7 lg:col-start-6 lg:mt-0']}>
					<!--
						Each figure is a label (dt) followed by its value and context (dd), so a screen reader
						hears what is measured before the number. The value is moved above the label visually
						only, and the three rows share a subgrid so labels line up across the band.
					-->
					<dl class={['grid gap-x-6 gap-y-12', columns]}>
						{#each stats as stat, index (index)}
							{@const number = numberOf.get(stat.noteId ?? '')}
							<div
								class="row-span-3 grid min-w-0 grid-cols-1 grid-rows-subgrid gap-y-0 border-t border-(--_hairline) pt-6"
							>
								<dt
									class="mt-4 max-w-md text-base leading-6 font-medium text-pretty break-words text-(--_ink)"
								>
									{stat.label}
								</dt>
								<dd
									class={[
										'order-first leading-[1.05] font-semibold tracking-[-0.03em] break-words text-(--_accent) rtl:tracking-normal',
										size
									]}
								>
									<!-- Isolated so a Latin figure and its unit keep their order inside right-to-left text. -->
									<bdi dir="auto"
										>{stat.value}{stat.unit ? ' ' : ''}{#if stat.unit}<span
												class="results-statistics__unit text-[0.5em] font-medium tracking-[-0.01em] whitespace-nowrap"
												>{stat.unit}</span
											>{/if}</bdi
									>{#if number}&#8288;<sup
											class="results-statistics__marker relative top-[0.3rem] ms-2 align-top text-xs leading-none tracking-normal"
											><a
												class="relative inline-flex h-5 min-w-5 scroll-my-24 items-center justify-center rounded-full px-1 font-medium text-(--_accent) tabular-nums no-underline shadow-(--_marker-ring) transition-[color,background-color,box-shadow] duration-150 ease-(--_ease) target:bg-(--_accent) target:text-(--_on-accent) target:shadow-(--_marker-ring-filled) hover:bg-(--_accent) hover:text-(--_on-accent) hover:shadow-(--_marker-ring-filled) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)"
												id="{uid}-ref-{index}"
												href="#{uid}-note-{number}"
												aria-label="{noteLabel} {number}">{number}</a
											></sup
										>{/if}
								</dd>
								{#if stat.context}
									<dd class="max-w-md text-sm leading-5 text-pretty break-words text-(--_muted)">
										{stat.context}
									</dd>
								{/if}
							</div>
						{/each}
					</dl>

					{#if notes.length > 0}
						<ol
							class={['results-statistics__notes mt-12 grid gap-x-6 gap-y-2', !split && columns]}
							role="list"
							aria-label={notesLabel}
						>
							{#each notes as note, index (index)}
								<li
									id="{uid}-note-{index + 1}"
									class="results-statistics__note flex max-w-[30em] min-w-0 scroll-my-24 gap-2 rounded-sm text-[0.8125rem] leading-5 text-(--_muted) transition-shadow duration-150 ease-(--_ease) target:bg-(--_note-tint) target:shadow-(--_note-halo)"
								>
									<span
										class="w-4 shrink-0 font-medium text-(--_ink) tabular-nums"
										aria-hidden="true">{index + 1}</span
									>
									<span class="min-w-0 text-pretty break-words">
										{note.text}&#8288;<span class="whitespace-nowrap"
											>{#each citedBy[index] as statIndex (statIndex)}<a
													class="results-statistics__back relative ms-1 inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-full px-0.5 align-[-0.3125rem] font-medium text-(--_muted) tabular-nums no-underline transition-[color,background-color,box-shadow] duration-150 ease-(--_ease) hover:bg-(--_back-fill) hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)"
													href="#{uid}-ref-{statIndex}"
													aria-label="{backLabel} {stats[statIndex].label}"
													><svg
														class="size-4 shrink-0 rtl:-scale-x-100"
														viewBox="0 0 16 16"
														fill="none"
														aria-hidden="true"
														><path
															d="M6 3.5 2.5 7 6 10.5M3 7h6.5a4 4 0 0 1 4 4v1.5"
															stroke="currentColor"
															stroke-width="1.75"
															stroke-linecap="round"
															stroke-linejoin="round"
														/></svg
													>{#if citedBy[index].length > 1}<span aria-hidden="true"
															>{stats[statIndex].value}{stats[statIndex].unit
																? ` ${stats[statIndex].unit}`
																: ''}</span
														>{/if}</a
												>{/each}</span
										>
									</span>
								</li>
							{/each}
						</ol>
					{/if}
				</div>
			</div>
		</div>
	</section>
{/if}

<style>
	/* Public tokens: set --results-statistics-* on this section or any ancestor to retone it. */
	.results-statistics {
		--_accent: var(--results-statistics-accent, #18181b);
		--_on-accent: var(--results-statistics-on-accent, #ffffff);
		--_ink: var(--results-statistics-ink, #18181b);
		--_muted: var(--results-statistics-muted, #52525b);
		--_hairline: var(--results-statistics-hairline, rgb(0 0 0 / 0.1));
		--_surface: var(--results-statistics-surface, #fafafa);

		/*
		 * Formulas, read by utilities in the markup. They resolve here, so the inverted band's
		 * tokens tint them too.
		 */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_marker-ring: inset 0 0 0 1px color-mix(in oklab, var(--_ink) 24%, transparent);
		--_marker-ring-filled: inset 0 0 0 1px var(--_accent);
		--_back-fill: color-mix(in oklab, var(--_ink) 8%, transparent);
		--_note-tint: color-mix(in oklab, var(--_accent) 8%, transparent);
		--_note-halo: 0 0 0 0.25rem var(--_note-tint);
	}

	/*
	 * The inverted band reads its own variables, so a page retoned for the light section does not
	 * leak into the dark one, and a palette can pick an accent that clears contrast on each.
	 */
	.results-statistics[data-tone='inverted'] {
		--_accent: var(--results-statistics-inverted-accent, #fafafa);
		--_on-accent: var(--results-statistics-inverted-on-accent, #18181b);
		--_ink: var(--results-statistics-inverted-ink, #fafafa);
		--_muted: var(--results-statistics-inverted-muted, #a1a1aa);
		--_hairline: var(--results-statistics-inverted-hairline, rgb(255 255 255 / 0.12));
		--_surface: var(--results-statistics-inverted-surface, #09090b);
	}

	/*
	 * Footnote markers and back links show a 20 px disc; the ::after extends each hit area to
	 * 44 px without moving anything.
	 */
	.results-statistics__marker a::after,
	.results-statistics__back::after {
		content: '';
		position: absolute;
		inset: -0.75rem;
	}

	/*
	 * A note cited by several figures names each destination by its figure; neighbouring back
	 * links sit 24 px apart so their 44 px hit areas never overlap.
	 */
	.results-statistics__back + .results-statistics__back {
		margin-inline-start: 1.5rem;
	}

	/* Japanese and Chinese have no spaces to break at: wrap at phrase boundaries instead. */
	.results-statistics:is(:lang(ja), :lang(zh)) {
		word-break: auto-phrase;
		line-break: strict;
	}

	/*
	 * Arabic and CJK scripts set small at 12 px and have no capitals to carry an eyebrow; use 14.
	 * Arabic and Hebrew are never letter-spaced, so the tracking resets under right-to-left.
	 */
	.results-statistics__eyebrow:is(:dir(rtl), :lang(ja), :lang(zh), :lang(ko)) {
		font-size: 0.875rem;
		line-height: 1.25rem;
		text-transform: none;
	}
	.results-statistics__eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
