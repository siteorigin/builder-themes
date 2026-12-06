<!--
	A share control. On click it hands the page to the device's share sheet (navigator.share) when
	that is available, and otherwise opens a small non-modal panel: the page being shared, its link
	in a read-only field joined to a Copy button that confirms in place, and an optional list of
	plain share links the consumer builds (email, a network's intent URL). It loads no third-party
	script, sends nothing, and treats a cancelled share sheet as a non-event.
-->
<script lang="ts" module>
	export type ShareMethod = 'native' | 'copy' | 'link';

	/** One fallback destination: a plain link the consumer builds, such as mailto: or an intent URL. */
	export interface ShareTarget {
		/** Names the destination: "Share by email", "Post to Bluesky". */
		label: string;
		/** mailto:, sms: or an https:// intent URL. https links open in a new tab. */
		href: string;
	}

	/** What each attempt reports. Nothing is sent anywhere; this is for your own analytics. */
	export interface ShareResult {
		method: ShareMethod;
		ok: boolean;
	}

	/** The panel's own words, for other languages. */
	export interface ShareButtonMessages {
		/** Copy button. */
		copy: string;
		/** Copy button once the link is on the clipboard. */
		copied: string;
		/** Accessible name of the link field. */
		linkLabel: string;
		/** Announced politely after a successful copy. */
		copiedAnnouncement: string;
		/** Shown and announced when the clipboard refuses; the link is left selected. */
		copyFailed: string;
		/** Read after each link that opens in a new tab. */
		newTab: string;
		/** Accessible name of the panel's close button. */
		close: string;
	}

	export const defaultMessages: ShareButtonMessages = {
		copy: 'Copy',
		copied: 'Copied',
		linkLabel: 'Link to this page',
		copiedAnnouncement: 'Link copied to the clipboard',
		copyFailed:
			'Could not copy automatically. The link is selected: choose Copy from its menu, or press Ctrl+C or ⌘C.',
		newTab: 'opens in a new tab',
		close: 'Close'
	};

	/** How long "Copied" holds before the button returns to "Copy". */
	const COPIED_MS = 2000;

	type Mark = 'mail' | 'message' | 'web';

	/** The leading mark for a destination row, read from the link's scheme. */
	function markFor(href: string): Mark {
		if (/^mailto:/i.test(href)) return 'mail';
		if (/^(sms|smsto):/i.test(href)) return 'message';
		return 'web';
	}

	/** Web links leave for another site, so they open in a new tab; mailto: and sms: hand off in place. */
	function opensNewTab(href: string): boolean {
		return /^https?:/i.test(href);
	}
</script>

<script lang="ts">
	import { Popover } from 'bits-ui';

	interface Props {
		/** The URL to share, exactly as it should be copied. */
		url: string;
		/** The page's title, passed to the share sheet and set at the head of the panel. */
		title: string;
		/** Optional text the share sheet adds alongside the link. */
		text?: string;
		/** Trigger label, and the eyebrow above the title in the panel. */
		label?: string;
		/** Fallback destinations, shown under the link. Built by you; nothing is loaded. */
		targets?: ShareTarget[];
		/** Use the device's share sheet when it is available. False always opens the panel. */
		preferNative?: boolean;
		/** Show only the icon; the label becomes the accessible name. */
		iconOnly?: boolean;
		/** Which edge of the trigger the panel lines up with: its start, or its end near a page edge. */
		align?: 'start' | 'end';
		/** A hairline secondary trigger, or a filled one in the accent. */
		variant?: 'secondary' | 'primary';
		/** The panel's own words. Partial: anything left out keeps its English default. */
		messages?: Partial<ShareButtonMessages>;
		/** Reports each attempt: the share sheet, a copy or a destination link. */
		onShare?: (result: ShareResult) => void;
		/** Extra classes on the outer wrapper, for placement. */
		class?: string;
	}

	let {
		url,
		title,
		text,
		label = 'Share',
		targets = [],
		preferNative = true,
		iconOnly = false,
		align = 'start',
		variant = 'secondary',
		messages,
		onShare,
		class: className
	}: Props = $props();

	const uid = $props.id();
	const m = $derived({ ...defaultMessages, ...messages });

	let root = $state<HTMLElement | null>(null);
	let trigger = $state<HTMLButtonElement | null>(null);
	let field = $state<HTMLInputElement | null>(null);
	let copyButton = $state<HTMLButtonElement | null>(null);

	let open = $state(false);
	/* While the share sheet is up, further presses are ignored (a second share() would throw). */
	let sharing = $state(false);
	let copyState = $state<'idle' | 'copied' | 'failed'>('idle');
	let announcement = $state('');
	let direction = $state<'ltr' | 'rtl'>('ltr');

	/*
	 * The server renders the trigger alone. Once mounted, the trigger only claims a popup when the
	 * panel is what a press will open: the share sheet is not ours to describe. If the sheet ever
	 * hands over to the panel, the claim stays from then on.
	 */
	let mounted = $state(false);
	let nativeLikely = $state(false);
	let usedPanel = $state(false);
	const claimsPopup = $derived(mounted && (!nativeLikely || usedPanel || open));

	$effect(() => {
		mounted = true;
		nativeLikely = preferNative && typeof navigator.share === 'function';
	});

	let resetTimer: ReturnType<typeof setTimeout> | undefined;
	/* Each copy, close and teardown bumps this, so a clipboard that answers late changes nothing. */
	let copyRun = 0;
	$effect(() => () => {
		copyRun += 1;
		clearTimeout(resetTimer);
	});

	function shareData(): ShareData {
		return text ? { url, title, text } : { url, title };
	}

	/** Whether this press should go to the share sheet, checked at the moment of the press. */
	function nativeAvailable(data: ShareData): boolean {
		if (!preferNative || typeof navigator === 'undefined') return false;
		if (typeof navigator.share !== 'function') return false;
		return typeof navigator.canShare === 'function' ? navigator.canShare(data) : true;
	}

	/* The panel lines up with a logical edge of the trigger, so it needs the page's direction. */
	function preparePanel() {
		if (root) direction = getComputedStyle(root).direction === 'rtl' ? 'rtl' : 'ltr';
		usedPanel = true;
	}

	function openPanel() {
		preparePanel();
		open = true;
	}

	/*
	 * Runs before Bits UI's own trigger handler. Going native, it prevents the default so the
	 * panel stays shut; share() is called inside the press so it keeps the user activation.
	 */
	function activate(event: Event) {
		// A sheet is already up: a second share() would throw, and the panel must not open under it.
		if (sharing) {
			event.preventDefault();
			return;
		}
		if (open) return;
		const data = shareData();
		if (!nativeAvailable(data)) {
			preparePanel();
			return;
		}
		event.preventDefault();
		sharing = true;
		navigator
			.share(data)
			.then(() => onShare?.({ method: 'native', ok: true }))
			.catch((error: unknown) => {
				// DOMException is not an Error subclass in every engine, so read the name directly.
				const name = (error as { name?: unknown } | null)?.name;
				onShare?.({ method: 'native', ok: false });
				// Cancelling the sheet is a choice, not a failure: nothing is shown.
				if (name === 'AbortError') return;
				// Refused (no activation, blocked in a frame, unsupported data): offer the panel.
				openPanel();
			})
			.finally(() => (sharing = false));
	}

	function onTriggerKeydown(event: KeyboardEvent) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		if (event.repeat) {
			event.preventDefault();
			return;
		}
		activate(event);
	}

	/* Closing resets the panel, so it always reopens on "Copy" with nothing announced. */
	function resetPanel() {
		copyRun += 1;
		clearTimeout(resetTimer);
		copyState = 'idle';
		announcement = '';
	}

	function onOpenChange(next: boolean) {
		if (!next) resetPanel();
	}

	function closePanel() {
		open = false;
		resetPanel();
	}

	/*
	 * Focus goes back to the trigger whenever it would otherwise be lost (Escape, the close button,
	 * a followed link), however the panel was opened. A press outside that focused something else
	 * keeps that focus.
	 */
	function onCloseAutoFocus(event: Event) {
		event.preventDefault();
		const active = document.activeElement;
		const lost = !active || active === document.body || Boolean(root?.contains(active));
		if (lost) trigger?.focus({ preventScroll: true });
	}

	/* Focus lands on Copy, the action most people opened the panel for. */
	function onOpenAutoFocus(event: Event) {
		if (!copyButton) return;
		event.preventDefault();
		copyButton.focus({ preventScroll: true });
	}

	/** The pre-Clipboard-API path, for insecure pages and older WebViews. */
	function legacyCopy(): boolean {
		if (!field) return false;
		field.select();
		try {
			return document.execCommand('copy');
		} catch {
			return false;
		}
	}

	async function copy() {
		const run = ++copyRun;
		clearTimeout(resetTimer);
		announcement = '';
		let ok = false;
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(url);
				ok = true;
			}
		} catch {
			ok = false;
		}
		if (run !== copyRun || !open) return;
		if (!ok) ok = legacyCopy();
		copyState = ok ? 'copied' : 'failed';
		announcement = ok ? m.copiedAnnouncement : m.copyFailed;
		onShare?.({ method: 'copy', ok });
		if (ok) {
			window.getSelection()?.removeAllRanges();
			resetTimer = setTimeout(() => {
				copyState = 'idle';
				announcement = '';
			}, COPIED_MS);
		} else if (field) {
			// Leave the link selected in its field so Ctrl+C or a long press finishes the job.
			field.focus();
			field.select();
		}
	}

	function followTarget() {
		onShare?.({ method: 'link', ok: true });
		closePanel();
	}

	/* 36 px under a mouse, 44 px for a finger; the label never wraps. */
	const triggerClass = [
		'share-button__trigger inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm leading-5 font-medium whitespace-nowrap select-none',
		'bg-(--_fill) text-(--_label) shadow-(--_edge) hover:bg-(--_fill-hover) data-[state=open]:bg-(--_fill-hover) data-sharing:bg-(--_fill-hover)',
		'transition-[color,background-color,box-shadow,scale] duration-150 ease-(--_ease) active:scale-[.98] active:duration-[80ms] motion-reduce:transition-[color,background-color,box-shadow] motion-reduce:active:scale-100',
		'outline-offset-2 outline-(--_accent) focus-visible:outline-2'
	];

	/* Opening settles in over 200 ms from the trigger; closing is quicker, on the exit curve. */
	const panelClass =
		'share-button__panel z-50 w-80 max-w-[calc(100vw-2rem)] origin-(--bits-popover-content-transform-origin) rounded-2xl bg-(--_surface) p-2 text-(--_ink) shadow-(--_shadow-panel) outline-none transition-[opacity,scale] duration-200 ease-[cubic-bezier(.16,1,.3,1)] data-[ending-style]:scale-[.98] data-[ending-style]:opacity-0 data-[ending-style]:duration-150 data-[ending-style]:ease-[cubic-bezier(.4,0,1,1)] data-[starting-style]:scale-[.96] data-[starting-style]:opacity-0 motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100';

	const rowClass =
		'flex h-10 items-center gap-3 rounded-lg px-2 text-sm leading-5 font-medium text-(--_ink) transition-colors duration-150 ease-(--_ease) hover:bg-(--_row-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:bg-(--_row-pressed) active:duration-[80ms] pointer-coarse:h-11';
</script>

{#snippet shareIcon()}
	<svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
		<path
			d="M8 10V2M5 5l3-3 3 3M3 8v4.5A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5V8"
			stroke="currentColor"
			stroke-width="1.75"
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	</svg>
{/snippet}

{#snippet markIcon(mark: Mark)}
	<svg class="size-4 shrink-0 text-(--_muted)" viewBox="0 0 16 16" fill="none" aria-hidden="true">
		{#if mark === 'mail'}
			<path
				d="M3 3.5h10A1.5 1.5 0 0 1 14.5 5v6a1.5 1.5 0 0 1-1.5 1.5H3A1.5 1.5 0 0 1 1.5 11V5A1.5 1.5 0 0 1 3 3.5ZM2 4.5 8 9l6-4.5"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		{:else if mark === 'message'}
			<path
				d="M3.5 2.5h9A1.5 1.5 0 0 1 14 4v6a1.5 1.5 0 0 1-1.5 1.5H7L4 14v-2.5h-.5A1.5 1.5 0 0 1 2 10V4a1.5 1.5 0 0 1 1.5-1.5Z"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		{:else}
			<path
				d="M8 14.5A6.5 6.5 0 1 0 8 1.5a6.5 6.5 0 0 0 0 13ZM1.5 8h13M8 1.5c-1.75 1.75-2.5 4-2.5 6.5s.75 4.75 2.5 6.5c1.75-1.75 2.5-4 2.5-6.5S9.75 3.25 8 1.5Z"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		{/if}
	</svg>
{/snippet}

<span
	bind:this={root}
	class={['share-button inline-flex shrink-0 align-middle', className]}
	data-variant={variant}
>
	<Popover.Root bind:open {onOpenChange}>
		<Popover.Trigger onclick={activate} onkeydown={onTriggerKeydown}>
			{#snippet child({ props })}
				{@const {
					'aria-haspopup': haspopup,
					'aria-expanded': expanded,
					'aria-controls': controls,
					...base
				} = props}
				<button
					{...base}
					bind:this={trigger}
					aria-haspopup={claimsPopup ? (haspopup as 'dialog') : undefined}
					aria-expanded={claimsPopup ? (expanded as 'true' | 'false') : undefined}
					aria-controls={claimsPopup ? (controls as string | undefined) : undefined}
					aria-label={iconOnly ? label : undefined}
					data-sharing={sharing ? '' : undefined}
					class={[
						triggerClass,
						iconOnly ? 'size-9 pointer-coarse:size-11' : 'h-9 px-3 pointer-coarse:h-11'
					]}
				>
					{@render shareIcon()}
					{#if !iconOnly}<span>{label}</span>{/if}
				</button>
			{/snippet}
		</Popover.Trigger>
		<Popover.Content
			side="bottom"
			{align}
			sideOffset={8}
			collisionPadding={16}
			dir={direction}
			trapFocus={false}
			{onOpenAutoFocus}
			{onCloseAutoFocus}
		>
			{#snippet child({ props, wrapperProps })}
				<div {...wrapperProps}>
					<div
						{...props}
						role="dialog"
						aria-modal="false"
						aria-labelledby="{uid}-eyebrow {uid}-title"
						class={panelClass}
					>
						<div class="flex items-start gap-2 ps-2 pt-2 pb-3">
							<div class="min-w-0 flex-1">
								<p
									id="{uid}-eyebrow"
									class="text-[11px] leading-4 font-medium tracking-[0.06em] text-(--_muted) uppercase rtl:tracking-normal rtl:normal-case"
								>
									{label}
								</p>
								<p
									id="{uid}-title"
									class="share-button__title mt-1 line-clamp-2 text-sm leading-5 font-semibold tracking-[-0.006em] text-pretty break-words text-(--_ink) rtl:tracking-normal"
								>
									{title}
								</p>
							</div>
							<!-- One eyebrow-plus-title tall at most; it sits level with the eyebrow. -->
							<Popover.Close>
								{#snippet child({ props: closeProps })}
									<button
										{...closeProps}
										aria-label={m.close}
										class="-me-1 -mt-1 inline-grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-(--_muted) transition-colors duration-150 ease-(--_ease) hover:bg-(--_row-hover) hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:bg-(--_row-pressed) active:duration-[80ms] pointer-coarse:size-11"
									>
										<svg class="size-4" viewBox="0 0 16 16" fill="none" aria-hidden="true">
											<path
												d="M4 4l8 8M12 4l-8 8"
												stroke="currentColor"
												stroke-width="1.75"
												stroke-linecap="round"
											/>
										</svg>
									</button>
								{/snippet}
							</Popover.Close>
						</div>

						<!-- The link and its Copy button are one control: one boundary, one baseline. -->
						<div
							class="share-button__field flex h-11 items-center gap-2 rounded-lg bg-(--_surface) ps-3 pe-1 ring-1 ring-(--_field) ring-inset pointer-coarse:h-13"
						>
							<input
								bind:this={field}
								id="{uid}-link"
								type="text"
								readonly
								dir="ltr"
								value={url}
								aria-label={m.linkLabel}
								aria-describedby={copyState === 'failed' ? `${uid}-failed` : undefined}
								class="min-w-0 flex-1 self-stretch truncate bg-transparent text-sm leading-5 text-(--_muted) outline-none selection:bg-(--_selection)"
								onfocus={(event) => event.currentTarget.select()}
							/>
							<button
								bind:this={copyButton}
								type="button"
								class="share-button__copy grid h-9 shrink-0 cursor-pointer rounded-sm bg-(--_accent) px-3 text-sm leading-5 font-medium text-(--_on-accent) transition-[background-color,scale] duration-150 ease-(--_ease) hover:bg-(--_accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-[80ms] motion-reduce:transition-colors motion-reduce:active:scale-100 pointer-coarse:h-11"
								onclick={copy}
							>
								<!-- Both labels share one cell, so the button is as wide as the longer one. -->
								<span
									class={[
										'col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-(--_ease)',
										copyState === 'copied' && 'opacity-0'
									]}
									aria-hidden={copyState === 'copied' ? 'true' : undefined}
								>
									<svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
										<path
											d="M5.5 5.5V3.5A1.5 1.5 0 0 1 7 2h5.5A1.5 1.5 0 0 1 14 3.5V9a1.5 1.5 0 0 1-1.5 1.5h-2M3.5 5.5H9A1.5 1.5 0 0 1 10.5 7v5.5A1.5 1.5 0 0 1 9 14H3.5A1.5 1.5 0 0 1 2 12.5V7a1.5 1.5 0 0 1 1.5-1.5Z"
											stroke="currentColor"
											stroke-width="1.75"
											stroke-linejoin="round"
										/>
									</svg>
									{m.copy}
								</span>
								<span
									class={[
										'col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-opacity duration-150 ease-(--_ease)',
										copyState !== 'copied' && 'opacity-0'
									]}
									aria-hidden={copyState === 'copied' ? undefined : 'true'}
								>
									<svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
										<path
											d="M3 8.5l3 3 7-7"
											stroke="currentColor"
											stroke-width="1.75"
											stroke-linecap="round"
											stroke-linejoin="round"
										/>
									</svg>
									{m.copied}
								</span>
							</button>
						</div>

						{#if copyState === 'failed'}
							<p
								id="{uid}-failed"
								class="mt-2 flex gap-2 px-2 text-xs leading-4 text-pretty text-(--_danger)"
							>
								<span class="flex h-4 shrink-0 items-center" aria-hidden="true">
									<svg class="size-3" viewBox="0 0 12 12" fill="none">
										<circle cx="6" cy="6" r="5" stroke="currentColor" stroke-width="1.5" />
										<path
											d="M6 3.5v3M6 8.5v.01"
											stroke="currentColor"
											stroke-width="1.5"
											stroke-linecap="round"
										/>
									</svg>
								</span>
								<span>{m.copyFailed}</span>
							</p>
						{/if}

						{#if targets.length}
							<ul class="-mx-2 mt-2 border-t border-(--_hairline) px-2 pt-2">
								{#each targets as target, index (index)}
									{@const newTab = opensNewTab(target.href)}
									<li>
										<a
											href={target.href}
											target={newTab ? '_blank' : undefined}
											rel={newTab ? 'noopener noreferrer' : undefined}
											class={rowClass}
											onclick={followTarget}
										>
											{@render markIcon(markFor(target.href))}
											<span class="min-w-0 flex-1 truncate">{target.label}</span>
											{#if newTab}
												<span class="sr-only">({m.newTab})</span>
												<svg
													class="size-4 shrink-0 text-(--_muted) rtl:-scale-x-100"
													viewBox="0 0 16 16"
													fill="none"
													aria-hidden="true"
												>
													<path
														d="M5.5 10.5l5-5M6.5 5.5h4v4"
														stroke="currentColor"
														stroke-width="1.75"
														stroke-linecap="round"
														stroke-linejoin="round"
													/>
												</svg>
											{:else}
												<!-- Holds the arrow's column, so every label truncates at the same edge. -->
												<span class="size-4 shrink-0" aria-hidden="true"></span>
											{/if}
										</a>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				</div>
			{/snippet}
		</Popover.Content>
	</Popover.Root>
	<!-- Outside the panel, so it exists before anything is announced into it. -->
	<span class="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</span>
</span>

<style>
	/* Public tokens: set --share-button-* on the button or any ancestor to retone it. */
	.share-button {
		--_accent: var(--share-button-accent, #18181b);
		--_on-accent: var(--share-button-on-accent, #ffffff);
		--_ink: var(--share-button-ink, #18181b);
		--_muted: var(--share-button-muted, #52525b);
		--_hairline: var(--share-button-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--share-button-surface, #ffffff);
		--_field: var(--share-button-field, #d4d4d8);
		--_danger: var(--share-button-danger, #b91c1c);

		/* Formulas: the popover elevation from DESIGN §3.5, and tints that follow any retone. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_shadow-panel:
			0 0 0 1px rgb(0 0 0 / 0.05), 0 4px 6px -1px rgb(0 0 0 / 0.07),
			0 10px 15px -3px rgb(0 0 0 / 0.05);
		--_accent-hover: color-mix(in oklab, var(--_accent) 88%, var(--_on-accent));
		--_row-hover: color-mix(in oklab, var(--_ink) 5%, transparent);
		--_row-pressed: color-mix(in oklab, var(--_ink) 8%, transparent);
		--_selection: color-mix(in oklab, var(--_accent) 18%, transparent);
	}

	/* The trigger's variants fill these in; the utilities on the button only read them. */
	.share-button[data-variant='secondary'] {
		--_fill: var(--_surface);
		--_fill-hover: color-mix(in oklab, var(--_surface) 95%, var(--_ink));
		--_label: var(--_ink);
		/* Inset, so the secondary is exactly as large as a filled button beside it. */
		--_edge: inset 0 0 0 1px var(--_field);
	}

	.share-button[data-variant='primary'] {
		--_fill: var(--_accent);
		--_fill-hover: var(--_accent-hover);
		--_label: var(--_on-accent);
		--_edge: inset 0 1px 0 rgb(255 255 255 / 0.12);
	}

	/*
	 * While its panel is open, a filled trigger steps back to the hairline look, so Copy is the
	 * one filled action in view. Same box, so nothing moves.
	 */
	.share-button[data-variant='primary'] .share-button__trigger[data-state='open'] {
		--_fill: var(--_surface);
		--_fill-hover: color-mix(in oklab, var(--_surface) 95%, var(--_ink));
		--_label: var(--_ink);
		--_edge: inset 0 0 0 1px var(--_field);
	}

	/*
	 * The field's focus ring belongs to the whole joined control, not the bare input, so it is
	 * drawn on the shape when the input inside it has keyboard focus.
	 */
	.share-button__field:has(> input:focus-visible) {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
	}

	/* Japanese titles break at phrase boundaries; Korean keeps its spaced words whole. */
	.share-button__title:lang(ja) {
		word-break: auto-phrase;
	}

	.share-button__title:lang(ko) {
		word-break: keep-all;
	}
</style>
