<script module lang="ts">
	export type SectionHeadingLevel = 1 | 2 | 3 | 4;
	export type SectionHeadingSize = 'sm' | 'md' | 'lg' | 'xl';

	export interface SectionHeadingLink {
		/** Specific link text, such as "Browse templates"; it is read out of context. */
		label: string;
		href: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Heading text. */
		title: string;
		/** Semantic heading level. It never changes the visual size; `size` does. */
		level?: SectionHeadingLevel;
		/** Visual size preset, independent of `level`. */
		size?: SectionHeadingSize;
		/** Short label set small and uppercase above the title, such as "Pricing". */
		eyebrow?: string;
		/** One or two sentences under the title, at most 48ch wide, under 70 characters a line. */
		description?: string;
		/** Start-aligned by default; centre only a short introduction. */
		align?: 'start' | 'center';
		/** Your own link or button. Takes precedence over `actionLink`. */
		action?: Snippet;
		/** A ready-made outline link with an arrow, used when no `action` snippet is given. */
		actionLink?: SectionHeadingLink;
		/** Heading id, so your section can point at it with aria-labelledby. Generated when omitted. */
		id?: string;
	}

	let {
		title,
		level = 2,
		size = 'md',
		eyebrow,
		description,
		align = 'start',
		action,
		actionLink,
		id
	}: Props = $props();

	const uid = $props.id();
	const headingId = $derived(id ?? `${uid}-title`);
	const tag = $derived(`h${level}`);
	const centered = $derived(align === 'center');
	const hasAction = $derived(Boolean(action || actionLink));

	/*
	 * One type ramp per size, from DESIGN.md §3.1. Leading and tracking tighten as the title grows,
	 * and the description steps up to
	 * the 18 px lead size from md. `level` never touches these.
	 */
	const titleClass = {
		sm: 'text-2xl/[1.2] tracking-[-0.02em]',
		md: 'text-3xl/[1.15] tracking-[-0.02em] sm:text-4xl/[1.15]',
		lg: 'text-4xl/[1.1] tracking-[-0.022em] sm:text-5xl/[1.1]',
		xl: 'text-4xl/[1.1] tracking-[-0.025em] sm:text-5xl/[1.05] lg:text-6xl/[1.05]'
	} as const;
	const descriptionClass = {
		sm: 'mt-3 text-base/6',
		md: 'mt-4 text-base/6 sm:text-lg/7',
		lg: 'mt-4 text-lg/7',
		xl: 'mt-4 text-lg/7'
	} as const;
</script>

<div
	class={[
		'section-heading flex flex-col gap-6',
		centered ? 'items-center text-center' : 'items-start text-start',
		!centered && hasAction && 'section-heading--split md:flex-row md:justify-between md:gap-12'
	]}
>
	<div class={['w-full min-w-0', size === 'xl' ? 'max-w-4xl' : 'max-w-3xl']}>
		{#if eyebrow}
			<p
				class={[
					'section-heading__eyebrow mb-2 text-xs/none font-semibold tracking-[0.06em] text-balance break-words text-(--_eyebrow) uppercase'
				]}
			>
				{eyebrow}
			</p>
		{/if}
		<svelte:element
			this={tag}
			id={headingId}
			class={[
				'section-heading__title font-semibold text-balance break-words text-(--_ink)',
				titleClass[size]
			]}
		>
			{title}
		</svelte:element>
		{#if description}
			<p
				class={[
					'section-heading__description max-w-[48ch] text-pretty break-words text-(--_muted)',
					centered && 'mx-auto',
					descriptionClass[size]
				]}
			>
				{description}
			</p>
		{/if}
	</div>

	{#if action}
		<div class="max-w-full min-w-0 md:max-w-xs md:shrink-0">{@render action()}</div>
	{:else if actionLink}
		<div class="max-w-full min-w-0 md:max-w-xs md:shrink-0">
			<!--
				A block-level grid, not inline-flex: an inline box offers the row its first baseline, so a
				label that wraps would align its first line. Here the label's last line is the baseline,
				and the arrow sits level with the label's first line.
			-->
			<a
				href={actionLink.href}
				class="section-heading__link grid min-h-11 grid-cols-[auto_auto] content-center items-start justify-start gap-2 rounded-lg px-4 py-2 text-sm/5 font-medium break-words text-(--_ink) ring-1 ring-(--_hairline) transition-[background-color,scale] duration-150 ease-(--_ease) ring-inset hover:bg-(--_fill-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:duration-80 motion-safe:active:scale-98 motion-reduce:transition-[background-color]"
			>
				<span class="section-heading__label min-w-0 self-baseline-last md:max-w-[24ch]"
					>{actionLink.label}</span
				>
				<svg
					class="section-heading__arrow h-lh w-4 shrink-0"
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
		</div>
	{/if}
</div>

<style>
	/* Public tokens: set --section-heading-* on this element or any ancestor to retone it. */
	.section-heading {
		--_accent: var(--section-heading-accent, #18181b);
		--_ink: var(--section-heading-ink, #18181b);
		--_muted: var(--section-heading-muted, #52525b);
		--_eyebrow: var(--section-heading-eyebrow, #52525b);
		--_hairline: var(--section-heading-hairline, rgb(0 0 0 / 0.12));

		/* Hover adds one step of ink behind the link's label instead of fading the link. */
		--_fill-hover: color-mix(in oklab, var(--_ink) 5%, transparent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * Beside the text from md, the action sits on the text's last baseline: the description's last
	 * line, or the title's when there is no description. Browsers without `last baseline` fall back
	 * to bottom alignment: two declarations for one property, which a utility cannot carry.
	 */
	@media (min-width: 48rem) {
		.section-heading--split {
			align-items: flex-end;
			align-items: last baseline;
		}
	}

	/*
	 * The arrow points along the reading direction and nudges that way when the link is hovered.
	 * The mirror and the nudge compose in one transform, and the hover is the link's, so the
	 * arrow's motion is one group of CSS rules.
	 */
	.section-heading__arrow {
		transition: transform 150ms var(--_ease);
	}
	.section-heading__arrow:dir(rtl) {
		transform: scaleX(-1);
	}
	@media (hover: hover) {
		.section-heading__link:hover .section-heading__arrow {
			transform: translateX(2px);
		}
		.section-heading__link:hover .section-heading__arrow:dir(rtl) {
			transform: scaleX(-1) translateX(2px);
		}
	}
	@media (prefers-reduced-motion: reduce) and (hover: hover) {
		.section-heading__link:hover .section-heading__arrow {
			transform: none;
		}
		.section-heading__link:hover .section-heading__arrow:dir(rtl) {
			transform: scaleX(-1);
		}
	}

	/* Arabic and Hebrew are never letter-spaced and have no case; tracked text resets under RTL. */
	.section-heading__eyebrow:dir(rtl) {
		letter-spacing: 0;
		text-transform: none;
	}
	.section-heading__title:dir(rtl) {
		letter-spacing: 0;
	}
	/* Arabic sets optically smaller than Latin at the same size; the small text steps up one size. */
	.section-heading:is(:lang(ar), :lang(fa), :lang(ur)) .section-heading__eyebrow {
		font-size: 0.875rem;
		line-height: 1.25rem;
	}
	/* Arabic runs wider than Latin at the same measure, so its description line is shorter. */
	.section-heading:is(:lang(ar), :lang(fa), :lang(ur)) .section-heading__description {
		max-width: 40ch;
	}
	.section-heading:is(:lang(ar), :lang(fa), :lang(ur)) .section-heading__label {
		font-size: 1rem;
		line-height: 1.5rem;
	}
	/* CJK has no spaces to balance on: keep words whole and drop the Latin tracking. */
	.section-heading:is(:lang(ja), :lang(zh), :lang(ko)) :is(.section-heading__title, p) {
		letter-spacing: 0;
		word-break: keep-all;
		line-break: strict;
	}
</style>
