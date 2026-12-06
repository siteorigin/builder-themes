<script module lang="ts">
	export interface TestimonialAuthor {
		/** The speaker's name, exactly as they approved it. */
		name: string;
		/** Job title or relationship, e.g. "Head of delivery" or "Patient since 2021". */
		role?: string;
		/** Organisation, shown after the role. */
		company?: string;
		/** Portrait. The alt defaults to empty because the name sits beside it. */
		avatar?: { src: string; alt?: string };
		/** Overrides the initials drawn when there is no avatar, e.g. "AO" for "Dr Amara Okafor". */
		initials?: string;
	}

	export interface TestimonialLogo {
		src: string;
		/** The organisation's name, or "" when the caption already names it. */
		alt: string;
		width: number;
		height: number;
	}

	export interface TestimonialSource {
		/** Link text that says where it goes, e.g. "Read the full review". */
		label: string;
		href: string;
	}
</script>

<script lang="ts">
	interface Props {
		/** The quotation exactly as approved. A blank line starts a new paragraph. */
		quote: string;
		author: TestimonialAuthor;
		logo?: TestimonialLogo;
		/** Where the quote first appeared: a review, a case study, a post. */
		source?: TestimonialSource;
		/** A material connection to disclose, e.g. "Received a free year of Team for this feedback." */
		disclosure?: string;
		/** md is the card for grids and rows; lg is the featured quote set in display type. */
		size?: 'md' | 'lg';
		/** card sits on a hairline surface; plain has no container. */
		variant?: 'card' | 'plain';
	}

	let { quote, author, logo, source, disclosure, size = 'md', variant = 'card' }: Props = $props();

	const uid = $props.id();

	/* A blank line in the quote is a paragraph break; nothing is ever truncated. */
	const paragraphs = $derived(
		quote
			.split(/\n\s*\n/)
			.map((paragraph) => paragraph.trim())
			.filter(Boolean)
	);

	/* A word's first grapheme, so accents and combining marks stay with their letter. */
	const firstGrapheme = (word: string): string => {
		if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
			const [first] = new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(word);
			return first?.segment ?? '';
		}
		return Array.from(word)[0] ?? '';
	};

	/* First and last word's first letter. toUpperCase, not the locale form, so server and browser agree. */
	const initials = $derived.by(() => {
		if (author.initials) return author.initials;
		const words = author.name.trim().split(/\s+/).filter(Boolean);
		const first = firstGrapheme(words[0] ?? '');
		/* Chinese, Japanese and Korean names take the family name's first character alone. */
		if (/[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}\p{sc=Hangul}]/u.test(first)) return first;
		const last = words.length > 1 ? firstGrapheme(words[words.length - 1]) : '';
		/* In joining scripts a zero-width non-joiner keeps the initials as two letters, not one word. */
		const joiner = /[\p{sc=Arabic}\p{sc=Syriac}]/u.test(first) ? '\u200c' : '';
		return (first + (last ? joiner + last : '')).toUpperCase();
	});

	/* Spaced middle dot between role and company; an expression so formatting cannot collapse it. */
	const SEPARATOR = ' · ';
	const meta = $derived([author.role, author.company].filter(Boolean) as string[]);

	/* The blockquote's cite attribute only takes an absolute URL. */
	const citeUrl = $derived(source && /^https?:\/\//i.test(source.href) ? source.href : undefined);

	const lg = $derived(size === 'lg');
</script>

<figure
	class={[
		'testimonial-card flex w-full min-w-0 flex-col text-start',
		lg ? 'testimonial-card--lg max-w-4xl' : 'max-w-xl',
		variant === 'card' &&
			(lg
				? 'rounded-2xl bg-(--_surface) p-8 ring-1 ring-(--_hairline) ring-inset sm:p-12'
				: 'rounded-2xl bg-(--_surface) p-6 ring-1 ring-(--_hairline) ring-inset sm:p-8')
	]}
>
	{#if logo}
		<img
			src={logo.src}
			alt={logo.alt}
			width={logo.width}
			height={logo.height}
			class={['block w-auto max-w-48 self-start object-contain', lg ? 'mb-12 h-8' : 'mb-8 h-6']}
		/>
	{/if}

	<blockquote
		cite={citeUrl}
		class={[
			'testimonial-card__quote text-pretty break-words text-(--_ink)',
			lg
				? 'testimonial-card__tracked space-y-6 text-2xl/8 font-medium tracking-[-0.02em] sm:text-3xl/9 lg:text-4xl/11'
				: 'testimonial-card__tracked space-y-6 text-lg/7 tracking-[-0.01em]'
		]}
	>
		{#each paragraphs as paragraph, index (index)}
			<p
				class={[
					index === 0 && 'testimonial-card__open relative',
					index === paragraphs.length - 1 && 'testimonial-card__close'
				]}
			>
				{paragraph}
			</p>
		{/each}
	</blockquote>

	<figcaption class={['flex min-w-0 flex-col gap-3', lg ? 'mt-8' : 'mt-6']}>
		<div class="flex min-w-0 flex-wrap items-center justify-between gap-x-6 gap-y-3">
			<div class="flex min-w-0 items-start gap-3">
				<span
					class={[
						'testimonial-card__avatar relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-(--_avatar-fill) font-medium text-(--_muted) select-none',
						lg ? 'size-12 text-base' : 'size-10 text-sm'
					]}
					aria-hidden={author.avatar?.alt ? undefined : 'true'}
				>
					{#if author.avatar}
						<img
							src={author.avatar.src}
							alt={author.avatar.alt ?? ''}
							class="absolute inset-0 size-full object-cover"
						/>
					{:else}
						{initials}
					{/if}
				</span>
				<!-- Centred beside the portrait while the text is short; top-aligned with it once the text wraps. -->
				<div
					class={[
						'flex min-w-0 flex-col justify-center',
						lg ? 'min-h-12 text-base/6' : 'min-h-10 text-sm/5'
					]}
				>
					<p id="{uid}-author" class="font-semibold break-words text-(--_ink)">
						{author.name}
					</p>
					{#if meta.length > 0}
						<p class="testimonial-card__meta break-words text-(--_muted)">
							{#each meta as part, index (index)}{#if index > 0}<span class="sr-only">,</span><span
										class="testimonial-card__separator"
										aria-hidden="true">{SEPARATOR}</span
									>{/if}<span class="testimonial-card__part">{part}</span>{/each}
						</p>
					{/if}
				</div>
			</div>

			{#if source}
				<a
					href={source.href}
					aria-describedby="{uid}-author"
					class={[
						'testimonial-card__source -mx-2 inline-flex min-h-11 max-w-[calc(100%+1rem)] min-w-11 items-center gap-2 rounded-sm px-2 font-medium break-words text-(--_ink) decoration-(--_underline) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
						lg ? 'text-base/6' : 'text-sm/5'
					]}
				>
					<span class="min-w-0">{source.label}</span>
					<svg
						class="testimonial-card__arrow size-4 shrink-0"
						viewBox="0 0 16 16"
						fill="none"
						aria-hidden="true"
					>
						<path
							d="M3 8h9.5M8.5 4l4 4-4 4"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</a>
			{/if}
		</div>

		{#if disclosure}
			<p class="text-xs/4 text-pretty break-words text-(--_muted)">{disclosure}</p>
		{/if}
	</figcaption>
</figure>

<style>
	/* Public tokens: set --testimonial-card-* on this figure or any ancestor to retone it. */
	.testimonial-card {
		container: testimonial-card / inline-size;
		--_accent: var(--testimonial-card-accent, #18181b);
		--_ink: var(--testimonial-card-ink, #18181b);
		--_muted: var(--testimonial-card-muted, #52525b);
		--_hairline: var(--testimonial-card-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--testimonial-card-surface, #ffffff);
		/* Formulas read by utilities. The initials disc is a faint tint of the ink, so it sits on any
		 * surface the page has; the link's underline is a softened currentColor. */
		--_avatar-fill: color-mix(in oklab, var(--_ink) 6%, transparent);
		--_underline: color-mix(in oklab, currentColor 40%, transparent);
	}

	/*
	 * Hanging punctuation: the opening mark sits outside the text's start edge, so every line of the
	 * quote and the attribution below share one edge. The marks follow the page language through
	 * open-quote and close-quote, and the empty alt text keeps them out of the accessibility tree.
	 */
	.testimonial-card__open::before {
		content: open-quote;
		content: open-quote / '';
		position: absolute;
		inset-inline-end: 100%;
		padding-inline-end: 0.06em;
		color: var(--_accent);
	}
	.testimonial-card__close::after {
		content: close-quote;
		content: close-quote / '';
		color: var(--_accent);
	}

	/*
	 * In a narrow figure the role and the company each take a line of their own, so neither is
	 * broken across two lines behind a dangling separator.
	 */
	@container testimonial-card (max-width: 26rem) {
		.testimonial-card__part {
			display: block;
		}
		.testimonial-card__separator {
			display: none;
		}
	}
	/* CJK names and organisations wrap as whole words, never after a single character. */
	.testimonial-card__meta:is(:lang(zh), :lang(ja), :lang(ko)) {
		word-break: keep-all;
		overflow-wrap: anywhere;
	}

	/* An inner hairline keeps a pale portrait from bleeding into a pale page. */
	.testimonial-card__avatar::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: inherit;
		box-shadow: inset 0 0 0 1px var(--_hairline);
	}

	/*
	 * The link's hover nudges the arrow inside it, which no variant says in one class; RTL mirrors
	 * the arrow. Under reduced motion the arrow stays put.
	 */
	.testimonial-card__arrow {
		transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.testimonial-card__source:dir(rtl) .testimonial-card__arrow {
		transform: scaleX(-1);
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.testimonial-card__source:hover .testimonial-card__arrow {
			transform: translateX(2px);
		}
		.testimonial-card__source:dir(rtl):hover .testimonial-card__arrow {
			transform: scaleX(-1) translateX(2px);
		}
	}

	/* Arabic and Hebrew are never letter-spaced, and CJK sets solid. */
	.testimonial-card__tracked:dir(rtl),
	.testimonial-card__tracked:is(:lang(zh), :lang(ja), :lang(ko)) {
		letter-spacing: 0;
	}
	/* CJK breaks by strict rules; Korean keeps its words whole. */
	.testimonial-card__quote:is(:lang(zh), :lang(ja)) {
		line-break: strict;
	}
	/* Japanese wraps at phrase boundaries where the browser can find them. */
	.testimonial-card__quote:lang(ja) {
		word-break: auto-phrase;
	}
	.testimonial-card__quote:lang(ko) {
		word-break: keep-all;
	}

	@media (prefers-reduced-motion: reduce) {
		.testimonial-card__arrow {
			transition: none;
		}
	}
</style>
