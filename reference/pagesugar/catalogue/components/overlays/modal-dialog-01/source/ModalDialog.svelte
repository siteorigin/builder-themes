<script lang="ts" module>
	import type { Snippet } from 'svelte';

	export type ModalDialogSize = 'sm' | 'md' | 'lg' | 'full';

	/** What the body and footer snippets receive: close the dialog from inside it. */
	export interface ModalDialogContext {
		close: () => void;
	}

	const TABBABLE =
		'input:not([type="hidden"]),select,textarea,button,a[href],[contenteditable="true"],[tabindex]:not([tabindex="-1"])';

	/** Whether a keyboard user could reach `element`: not disabled, inert, hidden or folded away. */
	function reachable(element: HTMLElement): boolean {
		if (element.matches(':disabled') || element.closest('[inert], [hidden]')) return false;
		if (element.closest('details:not([open]) > :not(summary)')) return false;
		if (element.checkVisibility) return element.checkVisibility({ visibilityProperty: true });
		return true;
	}

	/** The first control a keyboard user could reach inside `root`. */
	function firstTabbable(root: HTMLElement): HTMLElement | null {
		for (const element of root.querySelectorAll<HTMLElement>(TABBABLE)) {
			if (reachable(element)) return element;
		}
		return null;
	}

	/*
	 * One inert manager per document, shared by every open dialog. The newest open dialog's node
	 * at the end of <body> stays live and every other child of <body> is inert, including nodes
	 * added while it is open, so a dialog opened from inside another hands back to it on close.
	 * Only nodes marked here are released; anything the page made inert itself stays inert.
	 */
	const openDialogs: Element[] = [];
	const marked: Element[] = [];
	let watcher: MutationObserver | null = null;

	function applyInert() {
		const top = openDialogs.at(-1);
		for (const child of document.body.children) {
			if (!top || child === top) {
				const index = marked.indexOf(child);
				if (index < 0) continue;
				marked.splice(index, 1);
				child.removeAttribute('inert');
			} else if (!child.hasAttribute('inert')) {
				child.setAttribute('inert', '');
				marked.push(child);
			}
		}
		if (!top) {
			for (const element of marked.splice(0)) element.removeAttribute('inert');
		}
	}

	/** Make everything but `node` inert until the returned release is called. */
	function holdInert(node: Element): () => void {
		openDialogs.push(node);
		if (!watcher && typeof MutationObserver !== 'undefined') {
			watcher = new MutationObserver(applyInert);
			watcher.observe(document.body, { childList: true });
		}
		applyInert();
		return () => {
			const index = openDialogs.lastIndexOf(node);
			if (index >= 0) openDialogs.splice(index, 1);
			if (openDialogs.length === 0) {
				watcher?.disconnect();
				watcher = null;
			}
			applyInert();
		};
	}
</script>

<script lang="ts">
	import { Dialog } from 'bits-ui';

	interface Props {
		/** Whether the dialog is open. Bindable. */
		open: boolean;
		/** The dialog's heading; it also names the dialog for assistive technology. */
		title: string;
		/** One or two sentences under the title; it also describes the dialog. */
		description?: string;
		/** The task: a form, details or settings. Scrolls on its own when it is long. */
		children?: Snippet<[ModalDialogContext]>;
		/** Actions, secondary first and primary last. Set in a raised band at the foot. */
		footer?: Snippet<[ModalDialogContext]>;
		/** A button that opens the dialog; spread `props` on it so it is wired up. */
		trigger?: Snippet<[{ props: Record<string, unknown> }]>;
		/** Panel width. `full` is a large workspace, and a full-screen sheet below 640 px. */
		size?: ModalDialogSize;
		/** Whether a press on the backdrop closes the dialog. */
		closeOnOutsideClick?: boolean;
		/**
		 * Whether the visitor can dismiss the dialog (close button, Escape, backdrop). Set it
		 * false while a submission is pending; the `close` passed to the snippets still works.
		 */
		dismissible?: boolean;
		/** CSS selector, inside the dialog, of the element to focus when it opens. */
		initialFocus?: string;
		/** Accessible name of the close button. */
		closeLabel?: string;
		/** Called when the trigger, a dismissal or a snippet's close opens or closes it; not when `open` is set from outside. */
		onOpenChange?: (open: boolean) => void;
		/** Called on Escape; call `event.preventDefault()` to keep the dialog open. */
		onEscapeKeydown?: (event: KeyboardEvent) => void;
	}

	let {
		open = $bindable(false),
		title,
		description,
		children,
		footer,
		trigger,
		size = 'md',
		closeOnOutsideClick = true,
		dismissible = true,
		initialFocus,
		closeLabel = 'Close',
		onOpenChange,
		onEscapeKeydown
	}: Props = $props();

	let portalNode = $state<HTMLElement | null>(null);
	let panel = $state<HTMLElement | null>(null);
	let body = $state<HTMLElement | null>(null);
	let bodyContent = $state<HTMLElement | null>(null);

	/* The header's hairline appears only once the body has scrolled beneath it. */
	let scrolledPast = $state(false);
	/* A body that scrolls joins the tab order so it can be scrolled from the keyboard. */
	let overflowing = $state(false);

	function setOpen(next: boolean) {
		if (open === next) return;
		open = next;
		onOpenChange?.(next);
	}

	function close() {
		setOpen(false);
	}

	const context: ModalDialogContext = { close };

	function measure() {
		if (!body) return;
		scrolledPast = body.scrollTop > 0;
		overflowing = body.scrollHeight > body.clientHeight + 1;
	}

	/* The body and its content are both watched, so content that grows later re-measures too. */
	$effect(() => {
		const elements = [body, bodyContent].filter((element) => element !== null);
		if (!elements.length || typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver(measure);
		for (const element of elements) observer.observe(element);
		measure();
		return () => observer.disconnect();
	});

	/*
	 * While open, the page behind is inert, so assistive technology cannot wander into it. This
	 * runs before Bits UI's effects, so the opener is focusable again when focus returns to it.
	 */
	$effect.pre(() => {
		const node = portalNode;
		if (!open || !node) return;
		return holdInert(node);
	});

	/* Focus the named element, else the first control in the body, else the panel itself. */
	function onOpenAutoFocus(event: Event) {
		if (!panel) return;
		event.preventDefault();
		const named = initialFocus ? panel.querySelector<HTMLElement>(initialFocus) : null;
		for (const target of [named, body ? firstTabbable(body) : null]) {
			if (!target) continue;
			target.focus({ preventScroll: target !== named });
			if (document.activeElement === target) return;
		}
		panel.focus({ preventScroll: true });
	}

	function escapeKeydown(event: KeyboardEvent) {
		onEscapeKeydown?.(event);
		if (!dismissible) event.preventDefault();
	}

	function interactOutside(event: PointerEvent) {
		if (!closeOnOutsideClick || !dismissible) event.preventDefault();
	}

	function closeFromButton() {
		if (dismissible) close();
	}

	/*
	 * Widths step with the task. Below 640 px every panel keeps a 16 px margin, except full,
	 * which becomes a full-screen sheet with no corners and the footer clear of the home bar.
	 */
	const sizeClass: Record<ModalDialogSize, string> = {
		sm: 'sm:max-w-sm',
		md: 'sm:max-w-lg',
		lg: 'sm:max-w-2xl',
		full: 'max-sm:h-full max-sm:max-h-none max-sm:w-full max-sm:rounded-none sm:h-[calc(100dvh-4rem)] sm:max-w-5xl'
	};

	/* Opening settles in over 220 ms; closing is quicker and leaves on the exit curve. */
	const panelClass =
		'fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl bg-(--_surface) text-(--_ink) shadow-(--_shadow) [color-scheme:var(--_scheme)] outline-none transition-[opacity,scale,translate] duration-[220ms] ease-[cubic-bezier(.16,1,.3,1)] data-[ending-style]:scale-[.98] data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[ending-style]:ease-[cubic-bezier(.4,0,1,1)] data-[starting-style]:scale-[.96] data-[starting-style]:opacity-0 motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100 sm:max-h-[calc(100dvh-4rem)] sm:w-[calc(100%-4rem)]';
	const overlayClass =
		'fixed inset-0 z-50 bg-(--_backdrop) transition-opacity duration-[220ms] ease-[cubic-bezier(.16,1,.3,1)] data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[ending-style]:ease-[cubic-bezier(.4,0,1,1)] data-[starting-style]:opacity-0';
	/* 44 px for a finger, 36 px under a mouse; the icon's end edge lines up with the body text. */
	const closeClass =
		'inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-(--_muted) transition-colors duration-150 ease-[cubic-bezier(.2,0,0,1)] hover:bg-(--_fill) hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:bg-(--_fill-pressed) active:duration-[80ms] aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:hover:text-(--_muted) pointer-fine:size-9';
</script>

<Dialog.Root bind:open={() => open, setOpen}>
	{#if trigger}
		<Dialog.Trigger>
			{#snippet child({ props })}
				{@render trigger({ props })}
			{/snippet}
		</Dialog.Trigger>
	{/if}
	<Dialog.Portal>
		<!--
			One node at the end of <body> for the backdrop and panel: the inert pass skips it, and
			its tokens reach both, which Bits UI renders without this component's scoped class.
		-->
		<div bind:this={portalNode} class="modal-dialog contents">
			<Dialog.Overlay class={overlayClass} />
			<Dialog.Content
				bind:ref={panel}
				tabindex={-1}
				class={[panelClass, sizeClass[size]]}
				{onOpenAutoFocus}
				onEscapeKeydown={escapeKeydown}
				onInteractOutside={interactOutside}
			>
				{#snippet child({ props })}
					<!-- Bits UI keeps a removed description's id; only point at one that is there. -->
					<div
						{...props}
						aria-describedby={description ? (props['aria-describedby'] as string) : undefined}
					>
						<header
							class={[
								'flex shrink-0 items-start gap-4 border-b px-6 pt-6 pb-4 transition-colors duration-150 ease-[cubic-bezier(.2,0,0,1)]',
								scrolledPast ? 'border-(--_hairline)' : 'border-transparent'
							]}
						>
							<div class="min-w-0 flex-1">
								<Dialog.Title>
									{#snippet child({ props })}
										<h2
											{...props}
											class="text-2xl leading-7 font-semibold tracking-[-0.02em] text-balance break-words text-(--_ink) rtl:tracking-normal"
										>
											{title}
										</h2>
									{/snippet}
								</Dialog.Title>
								{#if description}
									<Dialog.Description>
										{#snippet child({ props })}
											<p
												{...props}
												class="mt-3 max-w-[30em] text-sm leading-[1.375rem] text-pretty break-words text-(--_muted)"
											>
												{description}
											</p>
										{/snippet}
									</Dialog.Description>
								{/if}
							</div>
							<!-- One title line tall, so the button centres on the first line however the title wraps. -->
							<div class="-me-3 flex h-7 shrink-0 items-center pointer-fine:-me-2">
								<button
									type="button"
									class={closeClass}
									aria-label={closeLabel}
									aria-disabled={dismissible ? undefined : 'true'}
									onclick={closeFromButton}
								>
									<svg class="size-5" viewBox="0 0 20 20" fill="none" aria-hidden="true">
										<path
											d="M5 5l10 10M15 5L5 15"
											stroke="currentColor"
											stroke-width="1.5"
											stroke-linecap="round"
										/>
									</svg>
								</button>
							</div>
						</header>

						<!-- Focusable only while it scrolls, so its content can be scrolled from the keyboard. -->
						<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
						<div
							bind:this={body}
							class="min-h-0 flex-1 [scrollbar-color:var(--_scrollbar)_transparent] overflow-y-auto overscroll-contain px-6 pb-6 break-words focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--_accent)"
							tabindex={overflowing ? 0 : undefined}
							onscroll={measure}
						>
							<div bind:this={bodyContent}>
								{@render children?.(context)}
							</div>
						</div>

						{#if footer}
							<footer
								class={[
									'flex shrink-0 flex-col-reverse gap-3 border-t border-(--_hairline) bg-(--_raised) px-6 py-4 max-sm:*:w-full sm:flex-row sm:items-center sm:justify-end',
									size === 'full' && 'max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]'
								]}
							>
								{@render footer(context)}
							</footer>
						{/if}
					</div>
				{/snippet}
			</Dialog.Content>
		</div>
	</Dialog.Portal>
</Dialog.Root>

<style>
	/*
	 * Public tokens. The dialog renders at the end of <body>, so set --modal-dialog-* on :root
	 * (or on .modal-dialog globally) rather than on a wrapper around the component.
	 */
	.modal-dialog {
		--_accent: var(--modal-dialog-accent, #18181b);
		--_on-accent: var(--modal-dialog-on-accent, #ffffff);
		--_ink: var(--modal-dialog-ink, #18181b);
		--_muted: var(--modal-dialog-muted, #52525b);
		--_hairline: var(--modal-dialog-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--modal-dialog-surface, #ffffff);
		--_raised: var(--modal-dialog-raised, #fafafa);
		--_backdrop: var(--modal-dialog-backdrop, rgb(9 9 11 / 0.45));
		/* Native controls in the body (selects, date pickers) follow it; set dark with a dark surface. */
		--_scheme: var(--modal-dialog-scheme, light);
		/* Hover and press fills are the ink at low strength, so they follow any retone. */
		--_fill: color-mix(in srgb, var(--_ink) 6%, transparent);
		--_fill-pressed: color-mix(in srgb, var(--_ink) 10%, transparent);
		/* The body's scrollbar is drawn from the ink too, so a dark retone never shows a white track. */
		--_scrollbar: color-mix(in srgb, var(--_ink) 24%, transparent);
		/* The dialog's elevation (DESIGN §3.5): a hairline ring over two soft drops, lit from above. */
		--_shadow:
			0 0 0 1px var(--_hairline), 0 10px 15px -3px rgb(0 0 0 / 0.08),
			0 25px 50px -12px rgb(0 0 0 / 0.18);
	}
</style>
