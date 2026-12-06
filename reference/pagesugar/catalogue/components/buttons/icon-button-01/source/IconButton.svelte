<!--
	An icon-only button: primary, secondary or ghost, square or round, in three sizes. The icon is
	exactly half the square at every size, and the required label is both the accessible name and
	a small inverted hint that appears above the button on hover and keyboard focus (flipping
	below when there is no room) without moving anything around it.
-->
<script lang="ts" module>
	export type IconButtonVariant = 'primary' | 'secondary' | 'ghost';
	export type IconButtonSize = 'sm' | 'md' | 'lg';
	export type IconButtonShape = 'square' | 'round';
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
		| 'style'
		| 'title'
		| 'aria-label'
		| 'aria-labelledby'
		| 'aria-pressed'
	>;

	interface Props extends Passthrough {
		/** The accessible name, and the hint's text. Name the action: "Close dialog", not "Close". */
		label: string;
		/** The icon, rendered inside an aria-hidden box sized to half the button. */
		icon: Snippet;
		/** Visual priority: a filled primary, a hairline secondary or a quiet ghost. */
		variant?: IconButtonVariant;
		/** sm 32 px, md 40 px, lg 48 px square; sm and md grow to 44 px on touch screens. */
		size?: IconButtonSize;
		/** A rounded square, or a circle. */
		shape?: IconButtonShape;
		/** Show the label as a hint on hover and keyboard focus. */
		showHint?: boolean;
		/** When set, renders aria-pressed and the toggled look. Keep the label the same in both states. */
		pressed?: boolean;
		/** Native button type. 'button' by default, so it never submits a form by accident. */
		type?: 'button' | 'submit' | 'reset';
		/** Native disabled. */
		disabled?: boolean;
		/** Click handler. */
		onclick?: (event: MouseEvent) => void;
		/** Extra classes on the outer wrapper, for placement (margins, grid placement). */
		class?: string;
	}

	let {
		label,
		icon,
		variant = 'ghost',
		size = 'md',
		shape = 'square',
		showHint = true,
		pressed,
		type = 'button',
		disabled = false,
		onclick,
		class: className,
		...rest
	}: Props = $props();

	/* An unnamed icon button is invisible to assistive technology, so a blank label is a bug. */
	const name = $derived.by(() => {
		if (!label?.trim()) throw new Error('IconButton: label is required and must not be blank.');
		return label;
	});

	const uid = $props.id();
	/* Each instance anchors its own hint, so two buttons never share an anchor name. */
	const anchor = `--icon-button-${uid}`;

	/* Escape hides the hint until the pointer leaves or focus moves on (WCAG 1.4.13). */
	let dismissed = $state(false);

	type ButtonEvent<E extends Event> = E & { currentTarget: EventTarget & HTMLButtonElement };

	function handleKeydown(event: ButtonEvent<KeyboardEvent>) {
		if (event.key === 'Escape') dismissed = true;
		rest.onkeydown?.(event);
	}

	function handleFocusout(event: ButtonEvent<FocusEvent>) {
		dismissed = false;
		rest.onfocusout?.(event);
	}

	/*
	 * While the pointer is over the button or its hint, Escape anywhere hides the hint, so a
	 * hover hint can be dismissed while focus is in another field. The key is not stopped.
	 */
	let wrapper = $state<HTMLElement>();
	let hovering = $state(false);

	$effect(() => {
		const el = wrapper;
		if (!el) return;
		const enter = () => (hovering = true);
		const leave = () => {
			hovering = false;
			dismissed = false;
		};
		el.addEventListener('pointerenter', enter);
		el.addEventListener('pointerleave', leave);
		return () => {
			el.removeEventListener('pointerenter', enter);
			el.removeEventListener('pointerleave', leave);
		};
	});

	$effect(() => {
		if (!showHint || !hovering) return;
		const dismiss = (event: KeyboardEvent) => {
			if (event.key === 'Escape') dismissed = true;
		};
		window.addEventListener('keydown', dismiss);
		return () => window.removeEventListener('keydown', dismiss);
	});
</script>

<span
	bind:this={wrapper}
	class={['icon-button inline-flex shrink-0 align-middle', className]}
	data-hint={showHint ? '' : undefined}
	data-dismissed={dismissed ? '' : undefined}
>
	<button
		{...rest}
		{type}
		{disabled}
		aria-label={name}
		aria-pressed={pressed === undefined ? undefined : pressed ? 'true' : 'false'}
		data-variant={variant}
		class={[
			'icon-button__button inline-grid shrink-0 cursor-pointer place-items-center select-none',
			'bg-(--_fill) text-(--_icon) shadow-(--_edge) hover:bg-(--_fill-hover) hover:text-(--_icon-hover)',
			'transition-[color,background-color,box-shadow,scale] duration-150 ease-[cubic-bezier(.2,0,0,1)] active:scale-(--_press) active:duration-[80ms] motion-reduce:transition-[color,background-color,box-shadow] motion-reduce:active:scale-100',
			'outline-offset-2 outline-(--_ring) focus-visible:outline-2',
			'disabled:cursor-not-allowed disabled:opacity-50',
			shape === 'round' ? 'rounded-full' : size === 'sm' ? 'rounded-md' : 'rounded-lg',
			size === 'sm' && 'size-8 pointer-coarse:size-11',
			size === 'md' && 'size-10 pointer-coarse:size-11',
			size === 'lg' && 'size-12'
		]}
		style:anchor-name={anchor}
		onclick={(event) => onclick?.(event)}
		onkeydown={handleKeydown}
		onfocusout={handleFocusout}
	>
		<span
			class={[
				'grid place-items-center [&_svg]:size-full',
				size === 'sm' ? 'size-4' : size === 'lg' ? 'size-6' : 'size-5'
			]}
			aria-hidden="true"
		>
			{@render icon()}
		</span>
	</button>
	{#if showHint}
		<!-- The name already comes from aria-label, so the hint is hidden from the tree. -->
		<span
			class="icon-button__hint pointer-events-none w-max max-w-60 rounded-md bg-(--_ink) px-2 py-1 text-center text-xs leading-4 font-medium text-balance text-(--_surface) shadow-(--_shadow-hint)"
			style:position-anchor={anchor}
			aria-hidden="true">{name}</span
		>
	{/if}
</span>

<style>
	/* Public tokens: set --icon-button-* on the button or any ancestor to retone it. */
	.icon-button {
		--_accent: var(--icon-button-accent, #18181b);
		--_on-accent: var(--icon-button-on-accent, #ffffff);
		--_ink: var(--icon-button-ink, #18181b);
		--_muted: var(--icon-button-muted, #52525b);
		--_hairline: var(--icon-button-hairline, rgb(0 0 0 / 0.12));
		--_surface: var(--icon-button-surface, #ffffff);
		--_ring: var(--icon-button-ring, #18181b);

		/* Formulas: the popover elevation from DESIGN §3.5, and the selected tint. */
		--_shadow-hint:
			0 0 0 1px rgb(0 0 0 / 0.05), 0 4px 6px -1px rgb(0 0 0 / 0.07),
			0 10px 15px -3px rgb(0 0 0 / 0.05);
		--_tint: color-mix(in oklab, var(--_accent) 10%, transparent);
	}

	/*
	 * Variants fill these in; the utilities on the button only ever read them. Hover moves each
	 * fill one step toward its icon colour, so it follows any accent.
	 */
	.icon-button__button {
		--_press: 0.96;
	}

	.icon-button__button[data-variant='primary'] {
		--_fill: var(--_accent);
		--_fill-hover: color-mix(in oklab, var(--_accent) 88%, var(--_on-accent));
		--_icon: var(--_on-accent);
		--_icon-hover: var(--_on-accent);
		--_edge: inset 0 1px 0 rgb(255 255 255 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08);
	}

	.icon-button__button[data-variant='secondary'] {
		--_fill: var(--_surface);
		--_fill-hover: color-mix(in oklab, var(--_surface) 95%, var(--_ink));
		--_icon: var(--_ink);
		--_icon-hover: var(--_ink);
		/* Inset, so the secondary is exactly as large as a filled button beside it. */
		--_edge: inset 0 0 0 1px var(--_hairline), 0 1px 2px rgb(0 0 0 / 0.05);
	}

	.icon-button__button[data-variant='ghost'] {
		--_fill: transparent;
		--_fill-hover: color-mix(in oklab, var(--_ink) 6%, transparent);
		--_icon: var(--_muted);
		--_icon-hover: var(--_ink);
		--_edge: 0 0 #0000;
	}

	/*
	 * Toggles. Ghost and secondary take the accent tint and an accent icon when on. A primary
	 * toggle is tonal when off and filled when on, so "on" is always the heavier state.
	 */
	.icon-button__button[data-variant='ghost'][aria-pressed='true'],
	.icon-button__button[data-variant='secondary'][aria-pressed='true'] {
		--_fill: var(--_tint);
		--_fill-hover: color-mix(in oklab, var(--_accent) 16%, transparent);
		--_icon: var(--_accent);
		--_icon-hover: var(--_accent);
		--_edge: inset 0 0 0 1px color-mix(in oklab, var(--_accent) 24%, transparent);
	}

	.icon-button__button[data-variant='primary'][aria-pressed='false'] {
		--_fill: var(--_tint);
		--_fill-hover: color-mix(in oklab, var(--_accent) 16%, transparent);
		--_icon: var(--_accent);
		--_icon-hover: var(--_accent);
		--_edge: 0 0 #0000;
	}

	/* Disabled buttons neither change tone on hover nor press, toggles included. */
	.icon-button .icon-button__button[data-variant]:disabled {
		--_fill-hover: var(--_fill);
		--_icon-hover: var(--_icon);
		--_press: 1;
	}

	/*
	 * The hint. Positioning has no utility spelling. The baseline sits above the button,
	 * centred; physical left is safe here because centring with a -50% translate is the same
	 * in both directions.
	 */
	.icon-button[data-hint] {
		position: relative;
	}

	.icon-button__hint {
		position: absolute;
		bottom: 100%;
		left: 50%;
		translate: -50% 0;
		margin-block-end: 8px;
		z-index: 50;
		visibility: hidden;
		opacity: 0;
		/* Close: quick, with the exit curve; visibility flips once the fade has finished. */
		transition:
			opacity 120ms cubic-bezier(0.4, 0, 1, 1),
			visibility 0s linear 120ms;
	}

	/*
	 * With anchor positioning the hint is fixed, so an overflow-hidden ancestor cannot clip it,
	 * kept inside the viewport, and flipped below when there is no room above.
	 */
	@supports (anchor-name: --icon-button) and (position-area: block-start) and
		(position-try-fallbacks: flip-block) {
		.icon-button__hint {
			position: fixed;
			inset: auto;
			translate: none;
			position-area: block-start;
			position-try-fallbacks: flip-block;
			/* 8 px from the button, and at least 8 px from either viewport edge. */
			margin: 8px;
		}
	}

	/* An invisible bridge across the gap, so the pointer can move onto the hint (WCAG 1.4.13). */
	.icon-button__hint::before {
		content: '';
		position: absolute;
		inset-block: -8px;
		inset-inline: 0;
	}

	/* Hover shows the hint after a short delay, so sweeping across a toolbar stays quiet. */
	@media (hover: hover) {
		.icon-button[data-hint]:not([data-dismissed]):hover .icon-button__hint {
			visibility: visible;
			opacity: 1;
			pointer-events: auto;
			transition:
				opacity 150ms cubic-bezier(0.16, 1, 0.3, 1) 500ms,
				visibility 0s linear 500ms;
		}
	}

	/* Keyboard focus shows it at once. */
	.icon-button[data-hint]:not([data-dismissed]):has(> .icon-button__button:focus-visible)
		.icon-button__hint {
		visibility: visible;
		opacity: 1;
		transition: opacity 150ms cubic-bezier(0.16, 1, 0.3, 1);
	}
</style>
