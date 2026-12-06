<!--
	One action held in a bottom corner of the viewport: Talk to sales, Back to top, Book a visit.
	It is a single elevated pill whose leading icon sits in a disc concentric with it, so on a
	phone the pill closes to exactly that disc's circle without its corner moving. It can wait
	until the page has scrolled past a threshold, and while hidden it is inert and invisible, so
	it is neither tabbable nor in the accessibility tree. A same-page href (#top) scrolls there,
	smoothly unless reduced motion is set, and moves focus to the target.
-->
<script lang="ts" module>
	export type FloatingActionPosition = 'bottom-end' | 'bottom-start';
	export type FloatingActionCollapse = 'sm' | 'md' | 'never';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLButtonAttributes & HTMLAnchorAttributes,
		'href' | 'type' | 'children' | 'onclick' | 'onfocusin' | 'onfocusout' | 'class' | 'inert'
	>;

	interface Props extends Passthrough {
		/** The action, shown beside the icon. It stays the accessible name when collapsed. */
		label: string;
		/** Renders a link. A same-page fragment (#top, #pricing) scrolls there and moves focus. */
		href?: string;
		/** Click handler; for a link it runs before the fragment scroll and can cancel it. */
		onclick?: (event: MouseEvent) => void;
		/** Leading icon, decorative, sized to 20 px. Without one the control never collapses. */
		icon?: Snippet;
		/** Corner, in logical terms: bottom-end is bottom right in LTR and bottom left in RTL. */
		position?: FloatingActionPosition;
		/** Pixels scrolled before the control appears; 0 shows it from the start. */
		showAfter?: number;
		/** Below this breakpoint (640 or 768 px) only the icon shows. Needs an icon. */
		collapseBelow?: FloatingActionCollapse;
		/** CSS length added to the bottom offset, to clear a cookie bar or a bottom toolbar. */
		offset?: string;
		/** The element that scrolls, when it is not the window (an app shell's main pane). */
		scrollContainer?: HTMLElement | null;
		/** Extra classes, for example a z-index that suits your page. */
		class?: string;
	}

	let {
		label,
		href,
		onclick,
		icon,
		position = 'bottom-end',
		showAfter = 0,
		collapseBelow = 'sm',
		offset,
		scrollContainer = null,
		class: className,
		...rest
	}: Props = $props();

	/* Complete class strings per breakpoint, so Tailwind finds every one of them. */
	const COLLAPSE = {
		sm: { label: 'max-sm:sr-only', pill: 'max-sm:pe-1' },
		md: { label: 'max-md:sr-only', pill: 'max-md:pe-1' },
		never: { label: '', pill: '' }
	} as const;

	const collapse = $derived(icon ? (COLLAPSE[collapseBelow] ?? COLLAPSE.sm) : COLLAPSE.never);
	const threshold = $derived(Math.max(0, Number(showAfter) || 0));

	let past = $state(false);
	/* A focused control never hides under the keyboard user, even if the page scrolls back. */
	let focused = $state(false);
	const visible = $derived(threshold === 0 || past || focused);

	/* Switching between link and button replaces the element, and the old one never reports
	   losing focus, so the latch is cleared whenever the element changes. */
	const isLink = $derived(href !== undefined);
	$effect(() => {
		void isLink;
		focused = false;
	});

	$effect(() => {
		if (threshold === 0) return;
		const source: HTMLElement | Window = scrollContainer ?? window;
		let frame = 0;
		const read = () => {
			frame = 0;
			past = (scrollContainer ? scrollContainer.scrollTop : window.scrollY) > threshold;
		};
		/* Passive and read at most once a frame: scroll events fire far faster than paint. */
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(read);
		};
		read();
		source.addEventListener('scroll', schedule, { passive: true });
		return () => {
			source.removeEventListener('scroll', schedule);
			if (frame) cancelAnimationFrame(frame);
		};
	});

	/* As the browser resolves a fragment: the literal id first, then the percent-decoded one. */
	function byDecodedId(id: string) {
		try {
			const decoded = decodeURIComponent(id);
			return decoded === id ? null : document.getElementById(decoded);
		} catch {
			return null;
		}
	}

	function handleClick(event: MouseEvent) {
		onclick?.(event);
		if (event.defaultPrevented || !href?.startsWith('#')) return;
		// A modified or middle click keeps the browser's own behaviour (new tab, copy link), and
		// so does a link that opens elsewhere or downloads.
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
			return;
		if ((rest.target && rest.target !== '_self') || rest.download != null) return;
		const id = href.slice(1);
		const target = id ? (document.getElementById(id) ?? byDecodedId(id)) : null;
		// #top and # mean the top of the page; any other id that is missing is left to the browser.
		if (!target && id !== '' && id !== 'top') return;
		event.preventDefault();
		const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
		if (target) target.scrollIntoView({ behavior, block: 'start' });
		else (scrollContainer ?? window).scrollTo({ top: 0, behavior });
		// Focus follows the scroll, so the next Tab starts from the target and not the corner.
		const destination = target ?? scrollContainer ?? document.body;
		if (destination.tabIndex < 0 && !destination.hasAttribute('tabindex'))
			destination.setAttribute('tabindex', '-1');
		destination.focus({ preventScroll: true });
	}
</script>

<svelte:element
	this={isLink ? 'a' : 'button'}
	{...rest}
	type={isLink ? undefined : 'button'}
	{href}
	inert={visible ? undefined : true}
	data-state={visible ? 'visible' : 'hidden'}
	data-position={position === 'bottom-start' ? 'bottom-start' : 'bottom-end'}
	style:--floating-action-offset={offset}
	class={[
		'floating-action fixed bottom-(--_bottom) z-40 inline-flex h-12 max-w-(--_max) cursor-pointer items-center gap-3 rounded-full no-underline select-none [--_gap:1rem] sm:[--_gap:1.5rem]',
		'bg-(--_fill) text-(--_on-accent) shadow-(--_shadow)',
		'outline-offset-2 outline-(--_accent) focus-visible:outline-2',
		position === 'bottom-start' ? 'start-(--_inline)' : 'end-(--_inline)',
		icon ? 'ps-1 pe-5' : 'px-5',
		collapse.pill,
		className
	]}
	onclick={handleClick}
	onfocusin={() => (focused = true)}
	onfocusout={() => (focused = false)}
>
	{#if icon}
		<span
			class="floating-action__icon grid size-10 shrink-0 place-items-center rounded-full bg-(--_on-accent)/12"
			aria-hidden="true"
		>
			{@render icon()}
		</span>
	{/if}
	<span
		class={[
			'min-w-0 truncate text-base leading-6 font-medium tracking-[-0.011em] rtl:tracking-normal',
			collapse.label
		]}>{label}</span
	>
</svelte:element>

<style>
	/* Public tokens: set --floating-action-* on the control or any ancestor (often :root). */
	.floating-action {
		--_accent: var(--floating-action-accent, #18181b);
		--_on-accent: var(--floating-action-on-accent, #ffffff);
		--_hairline: var(--floating-action-hairline, rgb(0 0 0 / 0.08));
		--_offset: var(--floating-action-offset, 0px);

		/* Formulas (the gutter, --_gap, is 16 px and 24 px from sm, set in the markup): the corner clears the home indicator and a landscape notch, and the pill never
		   runs wider than the screen less both gutters. */
		--_bottom: calc(var(--_gap) + var(--_offset) + env(safe-area-inset-bottom, 0px));
		--_inline: calc(
			var(--_gap) + max(env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px))
		);
		--_max: calc(100vw - 2 * var(--_inline));
		--_fill: var(--_accent);
		--_fill-hover: color-mix(in oklab, var(--_accent) 88%, var(--_on-accent));
		/* The one elevation in the component, lit from above, with a hairline so a pale accent
		   still has an edge on a pale page and a top highlight that reads on a dark fill. */
		--_shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.12), 0 0 0 1px var(--_hairline),
			0 2px 4px -1px rgb(0 0 0 / 0.1), 0 8px 24px -4px rgb(0 0 0 / 0.16);
		--_enter: cubic-bezier(0.16, 1, 0.3, 1);
		--_exit: cubic-bezier(0.4, 0, 1, 1);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * Every state's motion lives here, because each property needs its own duration (hover 150,
	 * press 80, appear 220, leave 160 ms), which a single transition utility cannot say. The
	 * hidden state keeps visibility in the list so it stays painted while it fades out.
	 */
	.floating-action[data-state] {
		transition:
			background-color 150ms var(--_ease),
			scale 80ms var(--_ease),
			opacity 220ms var(--_enter),
			translate 220ms var(--_enter),
			visibility 220ms;
	}
	.floating-action[data-state='hidden'] {
		opacity: 0;
		translate: 0 0.5rem;
		visibility: hidden;
		transition:
			opacity 160ms var(--_exit),
			translate 160ms var(--_exit),
			visibility 160ms;
	}
	@media (hover: hover) {
		.floating-action:hover {
			--_fill: var(--_fill-hover);
		}
	}
	.floating-action:active {
		scale: 0.98;
	}
	/* Reduced motion: no fade, no slide, no press; the hover tone still changes. */
	@media (prefers-reduced-motion: reduce) {
		.floating-action[data-state] {
			translate: none;
			transition: background-color 150ms var(--_ease);
		}
		.floating-action:active {
			scale: none;
		}
	}

	/* The icon is consumer markup: size its svg without beating a class the consumer sets on it. */
	@layer components {
		.floating-action__icon :global(:where(svg)) {
			width: 1.25rem;
			height: 1.25rem;
		}
	}
</style>
