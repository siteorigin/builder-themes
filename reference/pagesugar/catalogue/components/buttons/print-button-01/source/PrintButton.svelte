<!--
	A print action for a page the site has already prepared for paper: a recipe, an invoice, an
	itinerary, a policy. Clicking awaits the optional beforePrint, then opens the browser's print
	dialog; afterPrint runs on the afterprint event that follows. The whole control, helper line
	included, is print:hidden, and it removes itself once hydrated in a browser with no
	window.print. Nothing touches a browser API until a click.
-->
<script lang="ts" module>
	export type PrintButtonVariant = 'secondary' | 'ghost' | 'link';
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLButtonAttributes,
		| 'type'
		| 'children'
		| 'onclick'
		| 'class'
		| 'disabled'
		| 'aria-busy'
		| 'aria-disabled'
		| 'aria-label'
		| 'aria-describedby'
	>;

	interface Props extends Passthrough {
		/** Name what gets printed: "Print recipe", "Print invoice". The accessible name when iconOnly. */
		label?: string;
		/** One short line under the button saying what lands on paper. Not shown when iconOnly. */
		helper?: string;
		/** Runs before the dialog opens, for example to expand collapsed sections. Awaited. */
		beforePrint?: () => void | Promise<void>;
		/** Runs on the afterprint event that follows this click, to restore what beforePrint changed. */
		afterPrint?: () => void;
		/** secondary: outlined; ghost: no edge until hover; link: inline text action. */
		variant?: PrintButtonVariant;
		/** A square printer button; label becomes its aria-label and tooltip. */
		iconOnly?: boolean;
		/** Shown in place of the label while a slow beforePrint runs. */
		preparingLabel?: string;
		/** Native disabled. Explain nearby why printing is unavailable. */
		disabled?: boolean;
		/** Extra classes for placement on the outer element (margins, grid placement). */
		class?: string;
	}

	let {
		label = 'Print this page',
		helper,
		beforePrint,
		afterPrint,
		variant = 'secondary',
		iconOnly = false,
		preparingLabel = 'Preparing',
		disabled = false,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	/* A square link would be a ghost button with no edge to show for it, so it is one. */
	const look = $derived(iconOnly && variant === 'link' ? 'ghost' : variant);
	const showHelper = $derived(Boolean(helper) && !iconOnly);

	/** True from the click until the dialog opens; clicks in between are ignored. */
	let busy = $state(false);
	/** The visible preparing state, shown only once beforePrint has run long enough to notice. */
	let preparing = $state(false);
	/** False after hydration in a browser that cannot print, such as some in-app webviews. */
	let supported = $state(true);

	let revealTimer: ReturnType<typeof setTimeout> | undefined;
	let detachAfterPrint: (() => void) | undefined;
	/** Set on destroy, so a beforePrint that settles afterwards neither prints nor listens. */
	let destroyed = false;

	onMount(() => {
		supported = typeof window.print === 'function';
		return () => {
			destroyed = true;
			clearTimeout(revealTimer);
			detachAfterPrint?.();
		};
	});

	function settle() {
		clearTimeout(revealTimer);
		busy = false;
		preparing = false;
	}

	async function handleClick(event: MouseEvent) {
		if (busy) {
			event.preventDefault();
			return;
		}
		// The page is still prepared from a click whose afterprint has not arrived (the dialog was
		// dismissed without one, as some mobile browsers do): print it again rather than running
		// beforePrint over its own changes, so afterPrint still restores the original state.
		if (detachAfterPrint) {
			window.print();
			return;
		}
		busy = true;
		try {
			const pending = beforePrint?.();
			if (pending && typeof pending.then === 'function') {
				// A quick beforePrint never flashes the spinner; a slow one shows it after 150 ms.
				revealTimer = setTimeout(() => (preparing = true), 150);
				await pending;
			}
			// Let whatever beforePrint changed reach the DOM before the browser snapshots the page.
			await tick();
		} finally {
			settle();
		}
		if (destroyed) return;

		// One afterprint listener per preparation, removed when it fires and on destroy.
		const onAfterPrint = () => {
			detachAfterPrint?.();
			afterPrint?.();
		};
		window.addEventListener('afterprint', onAfterPrint);
		detachAfterPrint = () => {
			window.removeEventListener('afterprint', onAfterPrint);
			detachAfterPrint = undefined;
		};
		window.print();
	}
</script>

<span
	class={[
		'print-button max-w-full flex-col items-start gap-2 align-middle print:hidden',
		supported ? 'inline-flex' : 'hidden',
		className
	]}
>
	<button
		{...rest}
		type="button"
		{disabled}
		aria-label={iconOnly ? label : undefined}
		title={iconOnly ? label : rest.title}
		aria-describedby={showHelper ? `${uid}-helper` : undefined}
		aria-busy={busy ? 'true' : undefined}
		aria-disabled={busy ? 'true' : undefined}
		data-variant={look}
		class={[
			'print-button__control relative inline-flex max-w-full cursor-pointer items-start text-sm leading-5 font-medium select-none',
			'text-(--_label) transition-[color,background-color,box-shadow,scale] duration-150 ease-(--_ease)',
			'outline-offset-2 outline-(--_accent) focus-visible:outline-2',
			'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 aria-busy:cursor-progress aria-busy:active:scale-100',
			look === 'link'
				? 'min-h-6 rounded-sm py-0.5 decoration-1 underline-offset-4 hover:text-(--_ink) hover:underline pointer-coarse:min-h-11 pointer-coarse:items-center'
				: 'min-h-9 rounded-lg bg-(--_fill) py-2 shadow-(--_edge) hover:bg-(--_fill-hover) active:scale-[.98] active:duration-[80ms] motion-reduce:active:scale-100 pointer-coarse:min-h-11 pointer-coarse:items-center',
			look !== 'link' && (iconOnly ? 'min-w-9 justify-center px-2 pointer-coarse:min-w-11' : 'px-4')
		]}
		onclick={handleClick}
	>
		<!-- One row aligned to the label's first line, so a wrapped label keeps the glyph level. -->
		<span class="flex min-w-0 items-start gap-2">
			<span
				class="grid h-lh w-4 shrink-0 place-items-center text-(--_icon) [&_svg]:size-4"
				aria-hidden="true"
			>
				{#if preparing}
					<svg
						class="animate-spin motion-reduce:animate-pulse"
						viewBox="0 0 16 16"
						fill="none"
						focusable="false"
					>
						<circle
							cx="8"
							cy="8"
							r="6.25"
							stroke="currentColor"
							stroke-opacity="0.25"
							stroke-width="1.75"
						/>
						<path
							d="M14.25 8A6.25 6.25 0 0 0 8 1.75"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
						/>
					</svg>
				{:else}
					<svg viewBox="0 0 16 16" fill="none" focusable="false">
						<path
							d="M4.75 6V2.75h6.5V6M4.75 11.25h-1.5a1 1 0 0 1-1-1v-3.5a1 1 0 0 1 1-1h9.5a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-1.5"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
						/>
						<path
							d="M4.75 9.25h6.5v4h-6.5z"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linejoin="round"
						/>
					</svg>
				{/if}
			</span>
			{#if !iconOnly}
				<!-- While preparing the label keeps its box (and the button's name) and the visible
				     text becomes preparingLabel, clipped to that box so the width never moves. -->
				<span class="relative min-w-0">
					<span class={['block text-start text-pretty break-words', preparing && 'opacity-0']}
						>{label}</span
					>
					{#if preparing}
						<span class="absolute inset-0 truncate text-start" aria-hidden="true"
							>{preparingLabel}…</span
						>
					{/if}
				</span>
			{/if}
		</span>
	</button>
	{#if showHelper}
		<span
			id="{uid}-helper"
			class="max-w-[30em] text-xs leading-4 text-pretty break-words text-(--_muted)">{helper}</span
		>
	{/if}
</span>

<style>
	/* Public tokens: set --print-button-* on the control or any ancestor to retone it. */
	.print-button {
		--_accent: var(--print-button-accent, #18181b);
		--_ink: var(--print-button-ink, #18181b);
		--_muted: var(--print-button-muted, #52525b);
		--_hairline: var(--print-button-hairline, rgb(0 0 0 / 0.12));
		--_surface: var(--print-button-surface, #ffffff);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Each variant fills these in; the classes in the markup only ever read them. Hover moves the
	   fill one small step toward the ink, so it follows any surface the consumer sets. */
	.print-button__control[data-variant='secondary'] {
		--_fill: var(--_surface);
		--_fill-hover: color-mix(in oklab, var(--_surface) 95%, var(--_ink));
		--_label: var(--_ink);
		--_icon: var(--_muted);
		/* Inset, so the outlined button is exactly as large as a filled one beside it. */
		--_edge: inset 0 0 0 1px var(--_hairline), 0 1px 2px rgb(0 0 0 / 0.05);
	}

	.print-button__control[data-variant='ghost'] {
		--_fill: transparent;
		--_fill-hover: color-mix(in oklab, var(--_ink) 6%, transparent);
		--_label: var(--_ink);
		--_icon: var(--_muted);
		--_edge: 0 0 #0000;
	}

	.print-button__control[data-variant='link'] {
		--_label: var(--_muted);
		--_icon: currentColor;
	}

	/* Disabled and preparing controls do not change tone on hover. */
	.print-button__control:disabled,
	.print-button__control[aria-busy='true'] {
		--_fill-hover: var(--_fill);
	}
</style>
