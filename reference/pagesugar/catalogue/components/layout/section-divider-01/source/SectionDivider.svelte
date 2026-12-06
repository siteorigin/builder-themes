<script lang="ts" module>
	export type SectionDividerVariant = 'rule' | 'label' | 'wave' | 'slant';
	export type SectionDividerTone = 'default' | 'muted' | 'inverse';
	export type SectionDividerSpacing = 'sm' | 'md' | 'lg';
</script>

<script lang="ts">
	interface Props {
		/** A hairline, a hairline split by a label, or a shape that carries one tone into the next. */
		variant?: SectionDividerVariant;
		/** Visible text for the label variant. Without it, the label variant draws a plain rule. */
		label?: string;
		/** Hide the divider from assistive tech; for a break that separates nothing in meaning. */
		decorative?: boolean;
		/** Wave and slant: the tone of the section above. */
		fromTone?: SectionDividerTone;
		/** Wave and slant: the tone of the section below. */
		toTone?: SectionDividerTone;
		/** Rule and label: the space above and below. Wave and slant: the depth of the shape. */
		spacing?: SectionDividerSpacing;
	}

	let {
		variant = 'rule',
		label,
		decorative = false,
		fromTone = 'default',
		toTone = 'muted',
		spacing = 'md'
	}: Props = $props();

	const shape = $derived(variant === 'wave' || variant === 'slant');
	const labelled = $derived(variant === 'label' && !!label?.trim());
	/*
	 * A label with no spaces (an address, a file name) would wrap at a slash and leave a gap
	 * beside one rule; breaking anywhere lets its lines fill the box so both rules stay close.
	 */
	const unbroken = $derived(labelled && !/\s/.test(label!.trim()));

	/*
	 * Rule and label sit in the flow of a page, so spacing is margin: 32 px for a break inside a
	 * column, 48 to 64 px between groups, 64 to 96 px between topics (DESIGN §3.3 proximity).
	 */
	const margin: Record<SectionDividerSpacing, string> = {
		sm: 'my-8',
		md: 'my-12 sm:my-16',
		lg: 'my-16 sm:my-24'
	};

	/*
	 * A shape sits between two sections, which already bring their own padding, so spacing is
	 * the depth of the curve instead. It steps up with the width, so the angle stays low on a
	 * phone instead of a 360 px wedge.
	 */
	const depth: Record<SectionDividerSpacing, string> = {
		sm: 'h-6 sm:h-8 lg:h-10',
		md: 'h-8 sm:h-12 lg:h-16',
		lg: 'h-12 sm:h-16 lg:h-24'
	};

	const fill: Record<SectionDividerTone, string> = {
		default: 'fill-(--_surface)',
		muted: 'fill-(--_muted-surface)',
		inverse: 'fill-(--_inverse-surface)'
	};

	/*
	 * The upper region also strokes its own edge in its own tone, one screen pixel wide whatever
	 * the stretch, so where two solid tones meet it covers the pale anti-aliased seam. A
	 * transparent upper tone strokes nothing.
	 */
	const edge: Record<SectionDividerTone, string> = {
		default: 'stroke-(--_surface)',
		muted: 'stroke-(--_muted-surface)',
		inverse: 'stroke-(--_inverse-surface)'
	};

	/*
	 * Drawn in a 1440 × 64 box and stretched to the element, so the curve spans any width. The
	 * two regions share one edge exactly, each painted from its own token, so either can be
	 * transparent and let the page through. The edge stays at least 4 units clear of the top and
	 * bottom (1.5 px at the shallowest depth), so the one-pixel overlap with each neighbour only
	 * ever paints that neighbour's own tone. The wave is one long, uneven swell rather than a
	 * repeating sine: the lower tone rises toward the end of the line, and the slant is that rise
	 * as a straight edge.
	 */
	const paths = {
		wave: {
			from: 'M0 0H1440V8C1300 0 1280 0 960 32C640 64 320 64 0 48Z',
			to: 'M0 48C320 64 640 64 960 32C1280 0 1300 0 1440 8V64H0Z'
		},
		slant: {
			from: 'M0 0H1440V4L0 60Z',
			to: 'M0 60L1440 4V64H0Z'
		}
	};
	const d = $derived(paths[variant === 'slant' ? 'slant' : 'wave']);
</script>

{#if shape}
	<!--
		-my-px tucks the shape one pixel under each neighbour, so a fractional section height never
		opens a hairline crack. The SVG paints after both sections' backgrounds, and its edge rows
		are their own tones, so the overlap is invisible.
	-->
	<div class={['section-divider -my-px w-full', depth[spacing]]} aria-hidden="true">
		<svg
			class="block size-full rtl:-scale-x-100"
			viewBox="0 0 1440 64"
			preserveAspectRatio="none"
			focusable="false"
		>
			<path class={fill[toTone]} d={d.to} />
			<path
				class={[fill[fromTone], edge[fromTone]]}
				d={d.from}
				stroke-width="1"
				vector-effect="non-scaling-stroke"
			/>
		</svg>
	</div>
{:else if labelled}
	<!--
		The separator role makes its children presentational, so aria-label carries the text for
		assistive tech while the same words stay visible. The rules keep at least 32 px each, and
		the label wraps rather than squeezing them away. Pretty, not balanced, wrapping: a balanced
		label keeps its box at full width while its lines shrink, leaving a gap beside each rule.
	-->
	<div
		class={['section-divider flex items-center gap-4', margin[spacing]]}
		role={decorative ? undefined : 'separator'}
		aria-label={decorative ? undefined : label}
		aria-hidden={decorative ? 'true' : undefined}
	>
		<span class="h-px min-w-8 flex-1 bg-(--_hairline)"></span>
		<span
			class={[
				'max-w-lg min-w-0 text-center text-sm leading-5 font-medium text-pretty text-(--_muted)',
				unbroken ? 'break-all' : 'break-words'
			]}
		>
			{label}
		</span>
		<span class="h-px min-w-8 flex-1 bg-(--_hairline)"></span>
	</div>
{:else}
	<hr
		class={['section-divider border-0 border-t border-(--_hairline)', margin[spacing]]}
		aria-hidden={decorative ? 'true' : undefined}
	/>
{/if}

<style>
	/*
	 * Public tokens: set --section-divider-* on the divider or any ancestor. The three surfaces
	 * are the tones a shape joins; point them at your section colours (for section-wrapper-01,
	 * --section-divider-muted-surface: var(--section-wrapper-muted-surface) and so on).
	 */
	.section-divider {
		--_muted: var(--section-divider-muted, #52525b);
		--_hairline: var(--section-divider-hairline, rgb(0 0 0 / 0.1));
		--_surface: var(--section-divider-surface, transparent);
		--_muted-surface: var(--section-divider-muted-surface, #f4f4f5);
		--_inverse-surface: var(--section-divider-inverse-surface, #09090b);
	}
</style>
