<!--
	A button that holds an on or off state: Show grid, Bold, Save to favourites. It renders a native
	<button> with aria-pressed and a label that never changes. Off is a quiet surface with a hairline;
	on floods with the accent. A leading mark carries the state in shape as well: a hollow ring that
	fills and takes a tick, or the consumer's icon, which receives the pressed state to swap glyphs.
	The mark's box is always there, so the button never changes width when it flips.
-->
<script lang="ts" module>
	export type ToggleButtonSize = 'sm' | 'md';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLButtonAttributes,
		| 'type'
		| 'disabled'
		| 'children'
		| 'onclick'
		| 'class'
		| 'title'
		| 'aria-label'
		| 'aria-labelledby'
		| 'aria-pressed'
	>;

	interface Props extends Passthrough {
		/** Current state. Bind it with bind:pressed, or pass it with onPressedChange. */
		pressed?: boolean;
		/** Called with the new state after every flip. Never called while disabled. */
		onPressedChange?: (pressed: boolean) => void;
		/** The visible label, or the accessible name when iconOnly is set. Keep it the same in both states. */
		label: string;
		/** Hide the label visually and use it as the aria-label. Pass an icon with it. */
		iconOnly?: boolean;
		/** Leading icon, decorative. Receives the pressed state, so it can swap to a filled glyph. */
		icon?: Snippet<[boolean]>;
		/** Native disabled. The state still shows, dimmed. */
		disabled?: boolean;
		/** sm 32 px, md 36 px tall; both grow to 44 px on touch screens. */
		size?: ToggleButtonSize;
		/** Extra classes for placement (margins, grid placement, w-full). */
		class?: string;
	}

	let {
		pressed = $bindable(false),
		onPressedChange,
		label,
		iconOnly = false,
		icon,
		disabled = false,
		size = 'md',
		class: className,
		...rest
	}: Props = $props();

	/* An unnamed toggle is invisible to assistive technology, so a blank label is a bug. */
	const name = $derived.by(() => {
		if (!label?.trim()) throw new Error('ToggleButton: label is required and must not be blank.');
		return label;
	});

	function toggle() {
		if (disabled) return;
		pressed = !pressed;
		onPressedChange?.(pressed);
	}

	/* The mark sits in a box one line tall, so it stays level with the first line of a wrapped label. */
	const markBox = $derived(iconOnly ? 'size-4' : size === 'sm' ? 'h-lh w-3.5' : 'h-lh w-4');
</script>

<button
	{...rest}
	type="button"
	{disabled}
	aria-pressed={pressed ? 'true' : 'false'}
	aria-label={iconOnly ? name : undefined}
	class={[
		'toggle-button inline-flex max-w-full shrink-0 cursor-pointer items-center font-medium select-none',
		/* Stretched to a column's width, a labelled toggle keeps its mark on the start edge. */
		iconOnly ? 'justify-center' : 'justify-start',
		'bg-(--_fill) text-(--_label) shadow-(--_edge) hover:bg-(--_fill-hover)',
		'transition-[color,background-color,box-shadow,scale] duration-150 ease-(--_ease) active:scale-(--_press) active:duration-[80ms] motion-reduce:transition-[color,background-color,box-shadow] motion-reduce:active:scale-100',
		'outline-offset-2 outline-(--_accent) focus-visible:outline-2',
		'disabled:cursor-not-allowed disabled:opacity-50',
		size === 'sm' ? 'rounded-md text-[13px] leading-4' : 'rounded-lg text-sm leading-5',
		iconOnly && size === 'sm' && 'size-8 pointer-coarse:size-11',
		iconOnly && size === 'md' && 'size-9 pointer-coarse:size-11',
		!iconOnly && size === 'sm' && 'min-h-8 px-3 py-2 pointer-coarse:min-h-11',
		!iconOnly && size === 'md' && 'min-h-9 px-4 py-2 pointer-coarse:min-h-11',
		className
	]}
	onclick={toggle}
>
	<!-- One row aligned to the label's first line. sm's 6 px gap is DESIGN §3.8's button table. -->
	<span class={['flex min-w-0 items-start', size === 'sm' ? 'gap-1.5' : 'gap-2']}>
		<span
			class={['toggle-button__icon grid shrink-0 place-items-center text-(--_icon)', markBox]}
			aria-hidden="true"
		>
			{#if icon}
				{@render icon(pressed)}
			{:else}
				<!-- The default mark: a ring at rest, a filled disc with a tick when on. -->
				<span
					class={[
						'grid place-items-center rounded-full bg-(--_mark-fill) text-(--_mark-ink) shadow-(--_mark-edge)',
						'transition-[background-color,box-shadow] duration-150 ease-(--_ease) motion-reduce:transition-none',
						size === 'sm' ? 'size-3' : 'size-3.5'
					]}
				>
					<svg
						class={[
							'scale-(--_tick-scale) opacity-(--_tick)',
							'transition-[opacity,scale] duration-150 ease-(--_ease) motion-reduce:transition-[opacity]',
							size === 'sm' ? 'size-2' : 'size-2.5'
						]}
						viewBox="0 0 10 10"
						fill="none"
					>
						<path
							d="M2.25 5.25 4.25 7.25 7.75 3"
							stroke="currentColor"
							stroke-width="1.5"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
					</svg>
				</span>
			{/if}
		</span>
		{#if !iconOnly}
			<span class="min-w-0 text-start text-pretty break-words">{name}</span>
		{/if}
	</span>
</button>

<style>
	/* Public tokens: set --toggle-button-* on the button or any ancestor to retone it. */
	.toggle-button {
		--_accent: var(--toggle-button-accent, #18181b);
		--_on-accent: var(--toggle-button-on-accent, #ffffff);
		--_ink: var(--toggle-button-ink, #18181b);
		--_muted: var(--toggle-button-muted, #52525b);
		--_hairline: var(--toggle-button-hairline, rgb(0 0 0 / 0.12));
		--_surface: var(--toggle-button-surface, #ffffff);

		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_press: 0.98;
	}

	/*
	 * Each state fills these in; the utilities above only ever read them. Hover moves each fill
	 * one step toward its own label colour, so it follows any accent.
	 */
	.toggle-button[aria-pressed='false'] {
		--_fill: var(--_surface);
		--_fill-hover: color-mix(in oklab, var(--_surface) 95%, var(--_ink));
		--_label: var(--_ink);
		--_icon: var(--_muted);
		/* Inset, so the button is exactly the same size on and off. */
		--_edge: inset 0 0 0 1px var(--_hairline), 0 1px 2px rgb(0 0 0 / 0.05);
		--_mark-fill: transparent;
		--_mark-ink: var(--_muted);
		--_mark-edge: inset 0 0 0 1.5px var(--_muted);
		--_tick: 0;
		--_tick-scale: 0.5;
	}

	.toggle-button[aria-pressed='true'] {
		--_fill: var(--_accent);
		--_fill-hover: color-mix(in oklab, var(--_accent) 88%, var(--_on-accent));
		--_label: var(--_on-accent);
		--_icon: var(--_on-accent);
		--_edge: inset 0 1px 0 rgb(255 255 255 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08);
		--_mark-fill: var(--_on-accent);
		--_mark-ink: var(--_accent);
		--_mark-edge: 0 0 #0000;
		--_tick: 1;
		--_tick-scale: 1;
	}

	/*
	 * The consumer's icon is snippet content the component does not render, so its size is a
	 * layered default: it fills the box's width (14 or 16 px) and stays square, and a class on the
	 * consumer's own <svg> still wins. Only a direct child is sized, never the built-in tick.
	 */
	@layer components {
		.toggle-button__icon > :global(:where(svg)) {
			width: 100%;
			height: auto;
		}
	}

	/* Disabled toggles neither change tone on hover nor press, in either state. */
	.toggle-button:disabled {
		--_fill-hover: var(--_fill);
		--_press: 1;
	}
</style>
