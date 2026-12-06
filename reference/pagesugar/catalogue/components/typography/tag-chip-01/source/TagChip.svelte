<script lang="ts" module>
	export type TagChipSize = 'sm' | 'md';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Chip text. One line; long labels truncate and show the full text as a tooltip. */
		label: string;
		/** Makes the label a link to a tag page. Ignored when onToggle is set. */
		href?: string;
		/** When provided, a remove button follows the label and calls this. */
		onRemove?: () => void;
		/** Accessible name for the remove button; {label} is replaced with the label. */
		removeLabel?: string;
		/** Selected state. Bindable; a toggle chip flips it and reports it through aria-pressed. */
		selected?: boolean;
		/** Makes the chip a toggle button that reports the new selected state. */
		onToggle?: (selected: boolean) => void;
		/** Disables the toggle, the link and the remove button. */
		disabled?: boolean;
		/** sm is 24 px tall for dense rows and inputs; md is 32 px. */
		size?: TagChipSize;
		/** Leading decorative icon. A toggle chip shows a plus here at rest and a check when selected. */
		icon?: Snippet;
		/** Extra classes on the chip, for margins or a different label width. */
		class?: string;
	}

	let {
		label,
		href,
		onRemove,
		removeLabel = 'Remove {label}',
		selected = $bindable(false),
		onToggle,
		disabled = false,
		size = 'md',
		icon,
		class: className
	}: Props = $props();

	/*
	 * The chip is a span holding one main element (a span, a link or a toggle button) and an
	 * optional remove button beside it, never inside it. The main element carries the chip's
	 * padding, so its hit area is the whole chip up to the remove button. Both reach over the
	 * one-pixel border (-my-px), so their targets are the chip's full outer height.
	 */
	const mode = $derived(onToggle ? 'toggle' : href && !disabled ? 'link' : 'static');
	const removable = $derived(Boolean(onRemove));

	/*
	 * The leading slot is the state mark: a toggle always has one (plus, or the consumer's icon,
	 * swapped for a check when selected), so selecting never changes the chip's width.
	 */
	const marked = $derived(mode === 'toggle' || selected || Boolean(icon));

	const SIZES: Record<
		TagChipSize,
		{
			root: string;
			main: string;
			bare: string;
			mark: string;
			end: string;
			trail: string;
			remove: string;
			x: string;
			glyph: string;
			go: string;
		}
	> = {
		sm: {
			root: 'h-6 text-xs leading-4',
			main: 'gap-1',
			bare: 'ps-2.5',
			mark: 'ps-2',
			end: 'pe-2.5',
			trail: 'pe-2',
			remove: 'w-6',
			x: 'size-4',
			glyph: 'size-3.5',
			go: 'size-2.5'
		},
		md: {
			root: 'h-8 text-sm leading-5',
			main: 'gap-1.5',
			bare: 'ps-3',
			mark: 'ps-2.5',
			end: 'pe-3',
			trail: 'pe-2.5',
			remove: 'w-8',
			x: 'size-5',
			glyph: 'size-4',
			go: 'size-3'
		}
	};

	const step = $derived(SIZES[size] ?? SIZES.md);

	/* A link says so at rest with a small trailing chevron, unless a remove button ends the chip. */
	const trailed = $derived(mode === 'link' && !removable);
	const interactive = $derived(mode !== 'static' || removable);
	const removeName = $derived(removeLabel.replaceAll('{label}', () => label));

	let truncated = $state(false);

	/** Shows the full label as a tooltip only while the chip is too narrow to show it. */
	function watchTruncation(node: HTMLElement) {
		const check = () => (truncated = node.scrollWidth > node.clientWidth);
		check();
		if (typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(check);
		observer.observe(node);
		return () => observer.disconnect();
	}

	function toggle() {
		if (disabled) return;
		selected = !selected;
		onToggle?.(selected);
	}

	function remove(event: MouseEvent) {
		event.preventDefault();
		event.stopPropagation();
		if (!disabled) onRemove?.();
	}

	function removeByKey(event: KeyboardEvent) {
		if (event.key !== 'Backspace' && event.key !== 'Delete') return;
		event.preventDefault();
		if (!disabled) onRemove?.();
	}

	const mainClass = $derived([
		'tag-chip__main -my-px inline-flex min-w-0 items-center self-stretch rounded-full outline-none',
		step.main,
		marked ? step.mark : step.bare,
		!removable && (trailed ? step.trail : step.end),
		mode !== 'static' && 'min-w-6 pointer-coarse:min-w-11',
		mode === 'toggle' && 'cursor-pointer disabled:cursor-not-allowed',
		mode === 'link' && 'no-underline'
	]);
</script>

{#snippet content()}
	{#if marked}
		<span
			class={['tag-chip__mark grid shrink-0 place-items-center', step.glyph]}
			aria-hidden="true"
		>
			{#if selected}
				<svg
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
					stroke-linejoin="round"
				>
					<path d="M3.5 8.25 6.5 11l6-6.5" />
				</svg>
			{:else if icon}
				{@render icon()}
			{:else}
				<svg
					viewBox="0 0 16 16"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"
					stroke-linecap="round"
				>
					<path d="M8 3.5v9M3.5 8h9" />
				</svg>
			{/if}
		</span>
	{/if}
	<span
		class="tag-chip__label min-w-0 truncate sm:max-w-64"
		title={truncated ? label : undefined}
		{@attach watchTruncation}>{label}</span
	>
	{#if trailed}
		<svg
			class={['tag-chip__go shrink-0 rtl:-scale-x-100', step.go]}
			viewBox="0 0 12 12"
			fill="none"
			stroke="currentColor"
			stroke-width="1.5"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M4.75 3 7.75 6l-3 3" />
		</svg>
	{/if}
{/snippet}

<span
	class={[
		'tag-chip relative inline-flex max-w-full min-w-0 items-center rounded-full border align-middle font-medium whitespace-nowrap',
		step.root,
		interactive && 'pointer-coarse:h-11',
		selected
			? 'tag-chip--selected border-(--_accent) bg-(--_accent) text-(--_on-accent)'
			: 'border-(--_hairline) text-(--_ink)',
		disabled && 'tag-chip--disabled opacity-50',
		className
	]}
>
	{#if mode === 'toggle'}
		<button type="button" class={mainClass} aria-pressed={selected} {disabled} onclick={toggle}>
			{@render content()}
		</button>
	{:else if mode === 'link'}
		<a class={mainClass} {href}>{@render content()}</a>
	{:else}
		<span class={mainClass}>{@render content()}</span>
	{/if}
	{#if removable}
		<button
			type="button"
			class={[
				'tag-chip__remove group/remove -my-px -me-px inline-flex shrink-0 cursor-pointer items-center justify-center self-stretch rounded-full outline-none disabled:cursor-not-allowed pointer-coarse:w-11',
				step.remove
			]}
			aria-label={removeName}
			{disabled}
			onclick={remove}
			onkeydown={removeByKey}
		>
			<span
				class={[
					'tag-chip__x grid place-items-center rounded-full text-(--_mark) group-focus-visible/remove:outline-2 group-focus-visible/remove:outline-offset-2 group-focus-visible/remove:outline-(--_ring)',
					step.x
				]}
				aria-hidden="true"
			>
				<svg
					class="size-3"
					viewBox="0 0 12 12"
					fill="none"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
				>
					<path d="M3.5 3.5l5 5M8.5 3.5l-5 5" />
				</svg>
			</span>
		</button>
	{/if}
</span>

<style>
	/*
	 * Public tokens: set --tag-chip-* on the chip or any ancestor to retone it. The accent is the
	 * selected fill, the focus ring and nothing else; at rest a chip is ink on a hairline.
	 */
	.tag-chip {
		--_accent: var(--tag-chip-accent, #18181b);
		--_on-accent: var(--tag-chip-on-accent, #ffffff);
		--_ink: var(--tag-chip-ink, #18181b);
		--_muted: var(--tag-chip-muted, #52525b);
		--_hairline: var(--tag-chip-hairline, rgb(0 0 0 / 0.12));

		/* Formulas: the hover and press tints, mixed from the colour the chip sits in. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_ring: var(--_accent);
		--_mark: var(--_muted);
		--_fill-hover: color-mix(in srgb, var(--_ink) 6%, transparent);
		--_fill-press: color-mix(in srgb, var(--_ink) 10%, transparent);
		--_x-hover: color-mix(in srgb, var(--_ink) 9%, transparent);
		--_x-press: color-mix(in srgb, var(--_ink) 15%, transparent);

		/*
		 * One home for the chip's own states: the transition and its reduced-motion override.
		 * The press scale further down only applies when motion is allowed.
		 */
		@media (prefers-reduced-motion: no-preference) {
			transition:
				background-color 150ms var(--_ease),
				border-color 150ms var(--_ease),
				color 150ms var(--_ease),
				scale 80ms var(--_ease);
		}
	}

	.tag-chip--selected {
		--_ring: var(--_on-accent);
		--_mark: currentColor;
		/* Small steps toward the on-accent colour, so the label keeps 4.5:1 on a blue accent. */
		--_fill-hover: color-mix(in srgb, var(--_accent) 90%, var(--_on-accent));
		--_fill-press: color-mix(in srgb, var(--_accent) 84%, var(--_on-accent));
		--_x-hover: color-mix(in srgb, var(--_on-accent) 18%, transparent);
		--_x-press: color-mix(in srgb, var(--_on-accent) 28%, transparent);
	}

	.tag-chip__mark,
	.tag-chip__go {
		color: var(--_mark);
	}

	/* Icons passed in as a snippet fill the mark box and follow its colour. */
	.tag-chip__mark :global(:where(svg)) {
		width: 100%;
		height: 100%;
	}

	/*
	 * Relations: the chip answers to its main element. Hover, press and the focus ring are drawn
	 * on the whole chip when the link or toggle inside it is the target, and never when only
	 * the remove button is, which draws its own.
	 */

	.tag-chip:has(> .tag-chip__main:focus-visible) {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
	}

	@media (hover: hover) {
		.tag-chip:not(.tag-chip--disabled):has(> :is(a, button).tag-chip__main:hover) {
			background-color: var(--_fill-hover);
		}

		.tag-chip--selected:not(.tag-chip--disabled):has(> :is(a, button).tag-chip__main:hover) {
			border-color: var(--_fill-hover);
		}

		.tag-chip:not(.tag-chip--disabled) .tag-chip__remove:hover .tag-chip__x {
			background-color: var(--_x-hover);
			color: currentColor;
		}
	}

	.tag-chip:not(.tag-chip--disabled):has(> :is(a, button).tag-chip__main:active) {
		background-color: var(--_fill-press);
	}

	@media (prefers-reduced-motion: no-preference) {
		.tag-chip:not(.tag-chip--disabled):has(> :is(a, button).tag-chip__main:active) {
			scale: 0.98;
		}
	}

	.tag-chip:not(.tag-chip--disabled) .tag-chip__remove:active .tag-chip__x {
		background-color: var(--_x-press);
		color: currentColor;
	}

	@media (prefers-reduced-motion: no-preference) {
		.tag-chip__x {
			transition:
				background-color 150ms var(--_ease),
				color 150ms var(--_ease),
				scale 80ms var(--_ease);
		}

		.tag-chip:not(.tag-chip--disabled) .tag-chip__remove:active .tag-chip__x {
			scale: 0.9;
		}
	}

	/*
	 * Forced colours drop fills and repaint text, borders and outlines in system colours. The
	 * check mark carries the selected state there; a Highlight border marks it as well.
	 */
	@media (forced-colors: active) {
		.tag-chip--selected {
			border-color: Highlight;
		}
	}
</style>
