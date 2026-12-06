<!--
	A labelled group of related buttons. Spaced, it lays them out with one 8 px gap, wrapping on a
	narrow screen and placed by align (end for a dialog footer). Attached, it joins them into one
	strip: the seams collapse to a single hairline, only the outer corners stay round, and a
	hovered, pressed or focused segment rises above its neighbours so its edge and focus ring are
	never covered. The buttons are yours; the group only arranges them and owns the seams.
-->
<script lang="ts" module>
	export type ButtonGroupOrientation = 'horizontal' | 'vertical';
	export type ButtonGroupAlign = 'start' | 'center' | 'end' | 'between';
	export type ButtonGroupNarrow = 'stack' | 'scroll';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ClassValue, HTMLAttributes } from 'svelte/elements';

	interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children' | 'role'> {
		/** Accessible name, e.g. 'Timeline navigation'. Required unless aria-labelledby names a visible heading. */
		label?: string;
		/** Join the buttons into one strip with shared seams and outer-only corners. */
		attached?: boolean;
		/** Lay the buttons out in a row or a column. */
		orientation?: ButtonGroupOrientation;
		/** Let a spaced row wrap onto further lines when it runs out of room. Ignored when attached. */
		wrap?: boolean;
		/** Where the buttons sit in the width the group is given. `between` spans it edge to edge. */
		align?: ButtonGroupAlign;
		/** What an attached row does in a column narrower than 16rem: stack into a column, or scroll sideways. */
		narrow?: ButtonGroupNarrow;
		/** Extra classes on the group element, for margins or placement. */
		class?: ClassValue;
		/** The buttons, in reading order. */
		children: Snippet;
	}

	let {
		label,
		attached = false,
		orientation = 'horizontal',
		wrap = true,
		align = 'start',
		narrow = 'stack',
		class: className,
		children,
		...rest
	}: Props = $props();

	const vertical = $derived(orientation === 'vertical');
	/** Only an attached row can stack, so only it needs its column measured. */
	const stacks = $derived(attached && !vertical && narrow === 'stack');
	const scrolls = $derived(attached && !vertical && narrow === 'scroll');

	/*
	 * A browser does not scroll a focused element that is already in view, even when its focus
	 * ring hangs past the strip's edge. Scrolling it to the nearest edge honours scroll-padding,
	 * which leaves the ring its four pixels. An enhancement: without script the strip still
	 * scrolls and every segment is still reachable.
	 */
	function keepRingInView(event: FocusEvent) {
		const target = event.target;
		if (target instanceof HTMLElement)
			target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	/* Logical by nature: start is the right edge in a right-to-left page. */
	const PLACE = {
		start: 'justify-start',
		center: 'justify-center',
		end: 'justify-end',
		between: 'justify-between'
	} as const;
</script>

<!--
	The outer element is the group and fills the width it is given (the rest of a flex row), so
	align can place the buttons in it; an attached row also measures it to know when to stack.
	The inner element lays the buttons out. DOM order is visual order in every layout: no
	row-reverse, no order utilities, so the tab sequence reads the way the row does.
-->
<div
	{...rest}
	role="group"
	aria-label={label}
	class={[
		'button-group flex min-w-0 flex-auto',
		stacks && '@container basis-64',
		PLACE[align],
		className
	]}
>
	<div
		class={[
			'button-group__strip flex max-w-full *:max-w-full',
			vertical && 'flex-col',
			attached ? 'isolate items-stretch' : 'gap-2',
			!attached && !vertical && 'w-full items-center *:min-w-0',
			!attached && !vertical && wrap && 'flex-wrap',
			!attached && !vertical && PLACE[align],
			(vertical || attached) && align === 'between' && 'w-full',
			attached && !vertical && align === 'between' && '*:flex-1',
			scrolls && '-m-1 scroll-px-1 [scrollbar-width:thin] overflow-x-auto p-1'
		]}
		data-attached={attached ? '' : undefined}
		data-orientation={orientation}
		data-stacks={stacks ? '' : undefined}
		data-align={align}
		onfocusin={scrolls ? keepRingInView : undefined}
	>
		{@render children()}
	</div>
</div>

<style>
	/*
	 * Public token: set --button-group-hairline on the group or any ancestor to retone the seams.
	 * The private names carry the component's name because the segments read them on themselves,
	 * and a button such as ActionButton declares a --_hairline of its own.
	 */
	.button-group {
		--_group-hairline: var(--button-group-hairline, rgb(0 0 0 / 0.12));
		/* Pressed tint, painted inside the edge so it works on any fill. */
		--_group-press-tint: rgb(0 0 0 / 0.08);
	}

	/*
	 * A spaced row (never a column, where the auto margin would stop the last button stretching)
	 * set to between keeps its last button on the end edge when the row wraps and
	 * that button lands on a line of its own; in one line, justify-between already puts it there.
	 * A sibling live region is skipped, as below.
	 */
	.button-group__strip[data-align='between'][data-orientation='horizontal']:not([data-attached])
		> :global(:nth-last-child(1 of :not([aria-live]))) {
		margin-inline-start: auto;
	}

	/*
	 * Attached segments. These style the consumer's buttons, which this component does not render,
	 * and they have to beat those buttons' own radius, shadow and scale utilities, so they stay
	 * unlayered rather than sitting in @layer components. A visually hidden live region beside a
	 * button (ActionButton renders one) is not a segment: `of :not([aria-live])` skips it when
	 * finding the first and last.
	 *
	 * Each segment draws its whole edge as an inset hairline and overlaps the previous one by a
	 * pixel, so two edges collapse into one seam. The group owns that edge, which is what lets a
	 * filled segment show its seams too; it replaces the button's decorative shadow but keeps a
	 * Tailwind focus ring, since ring utilities are box-shadows (read here, on the segment itself).
	 * Segments need an opaque fill: on a transparent one both overlapping edges show and the seam
	 * reads darker than the outer edge. Pressing tints instead of scaling: a shrinking segment
	 * would open a gap in the strip.
	 */
	.button-group__strip[data-attached] > :global(:not([aria-live])) {
		box-shadow:
			var(--tw-ring-offset-shadow, 0 0 #0000),
			var(--tw-ring-shadow, 0 0 #0000),
			inset 0 0 0 1px var(--_group-hairline);
		scale: none;
	}

	.button-group__strip[data-attached] > :global(:not([aria-live]):active) {
		z-index: 1;
		box-shadow:
			var(--tw-ring-offset-shadow, 0 0 #0000),
			var(--tw-ring-shadow, 0 0 #0000),
			inset 0 0 0 1px var(--_group-hairline),
			inset 0 0 0 100vmax var(--_group-press-tint);
	}

	/* Raised so a neighbour painted later never covers its edge or ring. */
	@media (hover: hover) {
		.button-group__strip[data-attached] > :global(:not([aria-live]):hover) {
			z-index: 1;
		}
	}

	/* Same specificity as the hover and press rules, and later, so focus always wins. */
	.button-group__strip[data-attached] > :global(:not([aria-live]):focus-visible) {
		z-index: 2;
	}

	/* Row: seams run down, so inner start and end corners go square. */
	.button-group__strip[data-attached][data-orientation='horizontal']:not([data-stacks])
		> :global(:not([aria-live]):not(:nth-child(1 of :not([aria-live])))) {
		margin-inline-start: -1px;
		border-start-start-radius: 0;
		border-end-start-radius: 0;
	}

	.button-group__strip[data-attached][data-orientation='horizontal']:not([data-stacks])
		> :global(:not([aria-live]):not(:nth-last-child(1 of :not([aria-live])))) {
		border-start-end-radius: 0;
		border-end-end-radius: 0;
	}

	/* Column: seams run across, so inner top and bottom corners go square. */
	.button-group__strip[data-attached][data-orientation='vertical']
		> :global(:not([aria-live]):not(:nth-child(1 of :not([aria-live])))) {
		margin-block-start: -1px;
		border-start-start-radius: 0;
		border-start-end-radius: 0;
	}

	.button-group__strip[data-attached][data-orientation='vertical']
		> :global(:not([aria-live]):not(:nth-last-child(1 of :not([aria-live])))) {
		border-end-start-radius: 0;
		border-end-end-radius: 0;
	}

	/*
	 * A row that can stack measures the group (a 16rem flex basis, so it moves to its own line in
	 * a flex row before it gets that narrow). At 16rem or wider it is a row; narrower, it becomes a
	 * column of full-width segments instead of pushing past the page. The query rearranges the
	 * strip and every seam at once, which is why it is CSS rather than @container utilities.
	 */
	@container (width >= 16rem) {
		.button-group__strip[data-stacks]
			> :global(:not([aria-live]):not(:nth-child(1 of :not([aria-live])))) {
			margin-inline-start: -1px;
			border-start-start-radius: 0;
			border-end-start-radius: 0;
		}

		.button-group__strip[data-stacks]
			> :global(:not([aria-live]):not(:nth-last-child(1 of :not([aria-live])))) {
			border-start-end-radius: 0;
			border-end-end-radius: 0;
		}
	}

	@container (width < 16rem) {
		.button-group__strip[data-stacks] {
			flex-direction: column;
			width: 100%;
		}

		.button-group__strip[data-stacks]
			> :global(:not([aria-live]):not(:nth-child(1 of :not([aria-live])))) {
			margin-block-start: -1px;
			border-start-start-radius: 0;
			border-start-end-radius: 0;
		}

		.button-group__strip[data-stacks]
			> :global(:not([aria-live]):not(:nth-last-child(1 of :not([aria-live])))) {
			border-end-start-radius: 0;
			border-end-end-radius: 0;
		}
	}
</style>
