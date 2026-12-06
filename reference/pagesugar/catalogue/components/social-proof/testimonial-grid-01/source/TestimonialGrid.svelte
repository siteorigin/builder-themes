<script module lang="ts">
	export interface TestimonialAuthor {
		/** The person quoted, as they agreed to be named. */
		name: string;
		/** Job title or relationship, e.g. "Head of Delivery" or "Patient since 2019". */
		role?: string;
		/** Organisation or place, e.g. "Northfield Labs" or "Brunswick". */
		company?: string;
		/** A portrait you have permission to use. Without one, the author's initials stand in. */
		avatar?: { src: string };
	}

	export interface Testimonial {
		/** Unique within the list; used as the list key, so two quotes may not share one. */
		id: string;
		/** The quotation, without quotation marks. A blank line starts a new paragraph. */
		quote: string;
		author: TestimonialAuthor;
		/** Where and when the quote was given, e.g. "Customer interview, May 2026". */
		source?: string;
		/** Set the quote large across two columns. Only the first featured quote is featured. */
		featured?: boolean;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Quotes you have permission to publish, in reading order. An empty list renders nothing. */
		testimonials: Testimonial[];
		/** Short label above the title. */
		eyebrow?: string;
		/** Section heading; the section is labelled by it. */
		title?: string;
		/** Accessible name for the section when there is no visible title, e.g. "Customer quotes". */
		label?: string;
		/** One or two sentences under the title, held to a readable measure. */
		description?: string;
		/** `rows` keeps reading order across each row; `masonry` packs uneven quotes into columns. */
		layout?: 'rows' | 'masonry';
		/** Columns on wide screens. Every layout is a single column on phones. */
		columns?: 2 | 3;
		/** Level of the section heading. */
		headingLevel?: 2 | 3;
		/** A link or action under the grid, such as a link to every review. */
		footer?: Snippet;
	}

	let {
		testimonials,
		eyebrow,
		title,
		label,
		description,
		layout = 'rows',
		columns = 3,
		headingLevel = 2,
		footer
	}: Props = $props();

	const uid = $props.id();
	const heading = $derived(`h${headingLevel}`);

	/*
	 * The first featured quote leads, so it can span two columns without leaving a hole in the row
	 * above it; every other quote keeps its given order. Later featured flags are ignored.
	 */
	const featuredIndex = $derived(testimonials.findIndex((item) => item.featured));
	const ordered = $derived(
		featuredIndex > 0
			? [
					testimonials[featuredIndex],
					...testimonials.slice(0, featuredIndex),
					...testimonials.slice(featuredIndex + 1)
				]
			: testimonials
	);
	const hasFeatured = $derived(featuredIndex >= 0 && testimonials.length > 1);

	/*
	 * Rows: a featured quote takes two cells. Three columns fall back to two when the cells would
	 * leave a third column empty (two cells) or one quote alone on the last row where two columns
	 * would come out even (4, 10, 16 … cells).
	 */
	const cells = $derived(testimonials.length + (hasFeatured ? 1 : 0));
	const wide = $derived(
		testimonials.length === 1
			? 1
			: columns === 3 && cells !== 2 && !(cells % 3 === 1 && cells % 2 === 0)
				? 3
				: 2
	);

	/*
	 * Masonry: the featured quote spans every column, so the columns are sized by the quotes
	 * below it. One quote left keeps a readable measure instead of a stranded narrow column.
	 */
	const flowing = $derived(testimonials.length - (hasFeatured ? 1 : 0));

	/*
	 * One quote beside a heading reads as a rail: the heading block takes two fifths of the frame
	 * and the quote the rest at a short measure, instead of one narrow column under the title.
	 */
	const hasHeader = $derived(Boolean(eyebrow || title || description));
	const rail = $derived(testimonials.length === 1 && hasHeader);

	const listClass = $derived(
		rail
			? 'grid lg:col-span-3 lg:mt-0'
			: layout === 'masonry'
				? flowing <= 1
					? 'max-w-3xl'
					: columns === 3 && flowing >= 3
						? 'gap-x-8 sm:columns-2 lg:columns-3'
						: 'gap-x-8 sm:columns-2'
				: wide === 1
					? 'grid max-w-2xl'
					: wide === 3
						? 'grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3'
						: 'grid gap-x-8 gap-y-8 sm:grid-cols-2'
	);

	/*
	 * Two initials for alphabetic names. Scripts without case, where two letters would join into
	 * a word (Arabic, Hebrew) or where one character already names the family (CJK), take one.
	 */
	const singleInitial =
		/[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

	function initials(name: string): string {
		const words = name.trim().split(/\s+/).filter(Boolean);
		if (words.length === 0) return '';
		const first = Array.from(words[0])[0] ?? '';
		if (singleInitial.test(first) || words.length === 1) return first;
		return first + (Array.from(words[words.length - 1])[0] ?? '');
	}

	function paragraphs(quote: string): string[] {
		return quote
			.split(/\n\s*\n/)
			.map((part) => part.trim())
			.filter(Boolean);
	}
</script>

{#if testimonials.length > 0}
	<section
		class="testimonial-grid px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32"
		aria-labelledby={title ? `${uid}-title` : undefined}
		aria-label={title ? undefined : label}
	>
		<div class={['mx-auto max-w-6xl', rail && 'lg:grid lg:grid-cols-5 lg:gap-x-8']}>
			{#if hasHeader}
				<div class={['max-w-2xl text-start', rail && 'lg:col-span-2']}>
					{#if eyebrow}
						<p
							class="testimonial-grid__eyebrow text-xs leading-none font-medium tracking-[0.06em] text-balance break-words text-(--_muted) uppercase"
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
				</div>
			{/if}

			<ul class={['testimonial-grid__list', hasHeader && 'mt-12 sm:mt-16', listClass]} role="list">
				{#each ordered as item, index (item.id)}
					{@const featured = hasFeatured && index === 0}
					<li
						class={[
							'min-w-0 border-t border-(--_hairline) pt-6',
							layout === 'rows'
								? 'row-span-2 grid grid-rows-subgrid gap-y-6'
								: 'mb-8 break-inside-avoid last:mb-0',
							featured && layout === 'rows' && 'sm:col-span-2',
							featured && layout === 'masonry' && 'testimonial-grid__span'
						]}
					>
						<figure
							class={['grid min-w-0 gap-y-6', layout === 'rows' && 'row-span-2 grid-rows-subgrid']}
						>
							<blockquote
								class={[
									'testimonial-grid__quote min-w-0 text-pretty break-words text-(--_ink)',
									featured
										? 'max-w-3xl space-y-4 text-2xl leading-[1.3] tracking-[-0.02em] sm:text-3xl sm:leading-[1.25]'
										: 'space-y-4 text-lg leading-7 tracking-[-0.01em]',
									rail && 'max-w-lg'
								]}
							>
								{#each paragraphs(item.quote) as paragraph, p (p)}
									<p>{paragraph}</p>
								{/each}
							</blockquote>
							<!-- Captions start at the top of their shared row, so names sit on one line whatever follows them. -->
							<figcaption class="flex min-w-0 items-start gap-4 self-start">
								{#if item.author.avatar}
									<img
										class="testimonial-grid__avatar size-10 shrink-0 rounded-full object-cover outline-1 -outline-offset-1 outline-(--_hairline)"
										src={item.author.avatar.src}
										alt=""
										width="40"
										height="40"
										loading="lazy"
										decoding="async"
									/>
								{:else}
									<span
										class="testimonial-grid__monogram flex size-10 shrink-0 items-center justify-center rounded-full bg-(--_monogram-fill) text-sm leading-none font-medium text-(--_ink)"
										aria-hidden="true">{initials(item.author.name)}</span
									>
								{/if}
								<span class="min-w-0 text-sm leading-5 break-words">
									<span class="block font-semibold text-(--_ink)">{item.author.name}</span>
									{#if item.author.role || item.author.company}
										<span class="block text-(--_muted)">
											{#if item.author.role}{item.author.role}{/if}
											{#if item.author.role && item.author.company}<span aria-hidden="true">·</span
												>{/if}
											{#if item.author.company}{item.author.company}{/if}
										</span>
									{/if}
									{#if item.source}
										<span class="block text-(--_muted)">{item.source}</span>
									{/if}
								</span>
							</figcaption>
						</figure>
					</li>
				{/each}
			</ul>

			{#if footer}
				<div class={['mt-12 sm:mt-16', rail && 'lg:col-span-3 lg:col-start-3']}>
					{@render footer()}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* Public tokens: set --testimonial-grid-* on this section or any ancestor to retone it. */
	.testimonial-grid {
		--_accent: var(--testimonial-grid-accent, #18181b);
		--_on-accent: var(--testimonial-grid-on-accent, #ffffff);
		--_ink: var(--testimonial-grid-ink, #18181b);
		--_muted: var(--testimonial-grid-muted, #52525b);
		--_hairline: var(--testimonial-grid-hairline, rgb(0 0 0 / 0.1));
		/* Formula read by a utility: the initials disc is a faint step of the ink, so it follows
		 * any retone of the text. */
		--_monogram-fill: color-mix(in oklab, var(--_ink) 6%, transparent);
	}

	/*
	 * Quotation marks come from the language (quotes: auto), in the accent. The opening mark hangs
	 * outside the text edge, so the words themselves start on the section's left edge.
	 */
	.testimonial-grid__quote > p:first-child {
		position: relative;
	}
	.testimonial-grid__quote > p:first-child::before {
		content: open-quote;
		position: absolute;
		inset-inline-end: 100%;
		color: var(--_accent);
	}
	.testimonial-grid__quote > p:last-child::after {
		content: close-quote;
		color: var(--_accent);
	}
	/* Full-width CJK brackets are too wide to hang; they sit in the line instead. */
	.testimonial-grid__quote:is(:lang(ja), :lang(zh), :lang(ko)) > p:first-child::before {
		position: static;
	}
	/* Arabic and Hebrew are never letter-spaced; beside the quote's language rules. */
	.testimonial-grid__quote:dir(rtl) {
		letter-spacing: 0;
	}

	/* In masonry the featured quote runs across every column above the others. */
	.testimonial-grid__span {
		column-span: all;
	}

	/*
	 * Japanese and Chinese have no spaces to break at: wrap at phrase boundaries, never start a
	 * line with a small kana, and trim the blank half of a line-initial opening bracket so the
	 * first line of a quote starts on the same edge as the rest.
	 */
	.testimonial-grid:is(:lang(ja), :lang(zh)) {
		word-break: auto-phrase;
		line-break: strict;
		text-spacing-trim: trim-start;
	}

	/*
	 * Arabic and CJK scripts set small at 12 px and have no capitals to carry an eyebrow; use 14.
	 * Arabic and Hebrew are never letter-spaced.
	 */
	.testimonial-grid__eyebrow:is(:dir(rtl), :lang(ja), :lang(zh), :lang(ko)) {
		font-size: 0.875rem;
		line-height: 1.25rem;
	}
	.testimonial-grid__eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
