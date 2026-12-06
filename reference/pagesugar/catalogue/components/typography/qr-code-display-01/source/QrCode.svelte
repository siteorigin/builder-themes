<!--
	QR code display. Encodes `value` while the page renders, so server HTML carries the whole
	code, and always offers the destination as text beside it. The code is dark on a fixed white
	tile in every theme: scanners read dark modules on a light field, never the reverse.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { encode } from 'uqr';

	type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

	interface Props {
		/** The data to encode: a URL, a ticket code, a Wi-Fi string. */
		value: string;
		/** Accessible name for the code, e.g. "QR code linking to your ticket". */
		label: string;
		/** Visible instruction beside the code, e.g. "Scan with your phone camera to open your ticket." */
		caption?: string;
		/** Show the value as text, or as a link when it is an http(s) URL. */
		showValue?: boolean;
		/** Width and height of the code's tile in CSS pixels. */
		size?: number;
		/** How much of the code can be damaged and still scan: L 7%, M 15%, Q 25%, H 30%. */
		errorCorrection?: ErrorCorrection;
		/** Offer a button that copies the value. It appears once the page has JavaScript. */
		copyable?: boolean;
		/** Copy button label. */
		copyLabel?: string;
		/** Copy button label, and the announcement, after a successful copy. */
		copiedLabel?: string;
		/** Copy button label, and the announcement, when the browser refuses the copy. */
		copyFailedLabel?: string;
		/** Shown instead of the caption when the value is too long to encode. */
		errorMessage?: string;
		/** Extra classes on the root figure. */
		class?: string;
	}

	let {
		value,
		label,
		caption,
		showValue = true,
		size = 160,
		errorCorrection = 'M',
		copyable = false,
		copyLabel = 'Copy',
		copiedLabel = 'Copied',
		copyFailedLabel = "Couldn't copy",
		errorMessage,
		class: className
	}: Props = $props();

	const uid = $props.id();

	/** Light modules around the code. The QR specification asks for four. */
	const QUIET = 4;

	/**
	 * The dark modules as one path, a horizontal run per command, offset by the quiet zone.
	 * One path has no seams between modules, unlike a rect per module. Null when the value
	 * does not fit in a version 40 code at this error correction level.
	 */
	const code = $derived.by(() => {
		try {
			const { data, size: modules } = encode(value, { ecc: errorCorrection, border: 0 });
			let d = '';
			data.forEach((row, y) => {
				for (let x = 0; x < modules; x++) {
					if (!row[x]) continue;
					let run = 1;
					while (row[x + run]) run++;
					d += `M${x + QUIET} ${y + QUIET}h${run}v1h-${run}z`;
					x += run - 1;
				}
			});
			return { d, extent: modules + QUIET * 2 };
		} catch {
			return null;
		}
	});

	/** The tile's side, a whole number of pixels from 48 up. */
	const tile = $derived(Math.max(48, Math.round(size)));

	/**
	 * Whole-pixel modules where they fit: the code is drawn at the largest multiple of its
	 * module count inside the tile, and the white tile pads the rest as extra quiet zone.
	 */
	const drawn = $derived(
		code && tile >= code.extent ? Math.floor(tile / code.extent) * code.extent : tile
	);

	/** An http(s) URL with a host becomes a link; anything else, malformed URLs included, is text. */
	const isLink = $derived.by(() => {
		const trimmed = value.trim();
		if (!/^https?:\/\/\S+$/i.test(trimmed)) return false;
		try {
			return new URL(trimmed).hostname !== '';
		} catch {
			return false;
		}
	});
	const shown = $derived(isLink ? value.trim().replace(/^https?:\/\//i, '') : value);
	const error = $derived(
		errorMessage ??
			(showValue
				? 'This is too long for a QR code. Scroll to read the full text below.'
				: 'This is too long to fit in a QR code.')
	);

	/* The copy button needs the Clipboard API, so it only appears once the page is mounted. */
	let clipboard = $state(false);
	let mounted = false;
	let timer: ReturnType<typeof setTimeout> | undefined;

	onMount(() => {
		mounted = true;
		clipboard = !!navigator.clipboard?.writeText;
		return () => {
			mounted = false;
			clearTimeout(timer);
		};
	});

	const canCopy = $derived(copyable && clipboard);

	/* Remember which value the last copy was for, so a new value never reads as already copied. */
	let result = $state<{ value: string; ok: boolean } | null>(null);
	const copied = $derived(result?.value === value && result.ok);
	const failed = $derived(result?.value === value && !result.ok);

	async function copy() {
		const copying = value;
		let ok = true;
		try {
			await navigator.clipboard.writeText(copying);
		} catch {
			ok = false;
		}
		if (!mounted) return;
		result = { value: copying, ok };
		clearTimeout(timer);
		timer = setTimeout(() => (result = null), ok ? 2000 : 4000);
	}
</script>

{#snippet destination()}
	{#if isLink}
		<a
			href={value.trim()}
			dir="ltr"
			class="rounded-sm wrap-anywhere underline-offset-2 transition-colors duration-150 ease-(--_ease) hover:text-(--_ink) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) motion-reduce:transition-none pointer-coarse:-my-3 pointer-coarse:inline-block pointer-coarse:py-3"
			>{shown}&#8288;<svg
				viewBox="0 0 16 16"
				width="14"
				height="14"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="ms-1 inline-block align-[-0.125em]"
				aria-hidden="true"><path d="M5.5 10.5l5-5M6.5 5.5h4v4" /></svg
			></a
		>
	{:else}
		<span class="wrap-anywhere whitespace-pre-line" dir="auto">{shown}</span>
	{/if}
{/snippet}

<figure class={['qr-code-display flex flex-wrap items-start gap-5', className]}>
	{#if code}
		<div
			class="grid shrink-0 place-items-center overflow-hidden rounded-xl bg-white ring-1 ring-(--_hairline)"
			style:width="{tile}px"
			style:height="{tile}px"
		>
			<svg
				role="img"
				aria-label={label}
				width={drawn}
				height={drawn}
				viewBox="0 0 {code.extent} {code.extent}"
				shape-rendering="crispEdges"
				class="block"
			>
				<rect width={code.extent} height={code.extent} fill="#ffffff" />
				<path d={code.d} fill="var(--_foreground)" />
			</svg>
		</div>
	{:else}
		<div
			class="grid shrink-0 place-items-center rounded-xl border border-dashed border-(--_frame) text-(--_muted)"
			style:width="{tile}px"
			style:height="{tile}px"
		>
			<svg
				viewBox="0 0 20 20"
				width="20"
				height="20"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<rect x="3.5" y="3.5" width="13" height="13" rx="2.5" />
				<path d="M4.5 15.5l11-11" />
			</svg>
		</div>
	{/if}

	{#if !code || caption || showValue || copyable}
		<figcaption class="max-w-[30em] min-w-0 flex-1 basis-56 text-sm/5">
			{#if !code}
				<p
					id="{uid}-error"
					class="flex gap-2 text-base leading-6 font-semibold tracking-[-0.011em] text-pretty text-(--_ink) rtl:tracking-normal"
				>
					<span class="flex h-lh shrink-0 items-center" aria-hidden="true">
						<svg
							viewBox="0 0 16 16"
							width="16"
							height="16"
							fill="none"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
						>
							<circle cx="8" cy="8" r="6.25" />
							<path d="M8 4.75v3.5M8 11.1v.15" />
						</svg>
					</span>
					{error}
				</p>
			{:else if caption}
				<p
					class="text-base leading-6 font-semibold tracking-[-0.011em] text-pretty text-(--_ink) rtl:tracking-normal"
				>
					{caption}
				</p>
			{/if}

			{#if showValue && !code}
				<!-- Too long for a code: the text stays whole, in a region that scrolls instead of running on. Print shows all of it. -->
				<!-- A scrolling region has to take focus so keyboard users can scroll it. -->
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<div
					role="region"
					aria-labelledby="{uid}-error"
					tabindex="0"
					class="mt-1 max-h-64 overflow-y-auto rounded-sm text-(--_muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) print:max-h-none print:overflow-visible"
				>
					{@render destination()}
				</div>
			{:else if showValue}
				<p class={['text-(--_muted)', caption && 'mt-1']}>
					{@render destination()}
				</p>
			{/if}

			{#if copyable}
				<div class={['flex h-8 pointer-coarse:h-11', (!code || caption || showValue) && 'mt-3']}>
					{#if canCopy}
						<button
							type="button"
							onclick={copy}
							class="-ms-3 inline-flex items-center gap-2 rounded-md px-3 text-[13px] font-medium text-(--_ink) transition-[color,background-color,scale] duration-150 ease-(--_ease) hover:bg-(--_fill-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-[.98] active:duration-80 motion-reduce:transition-none motion-reduce:active:scale-100"
						>
							<svg
								viewBox="0 0 16 16"
								width="14"
								height="14"
								fill="none"
								stroke="currentColor"
								stroke-width="1.75"
								stroke-linecap="round"
								stroke-linejoin="round"
								aria-hidden="true"
							>
								{#if copied}
									<path d="M3.5 8.5l3 3 6-7" />
								{:else if failed}
									<circle cx="8" cy="8" r="6.25" />
									<path d="M8 4.75v3.5M8 11.1v.15" />
								{:else}
									<rect x="5.5" y="5.5" width="8" height="8" rx="1.5" />
									<path
										d="M10.5 3.5v-.25A.75.75 0 0 0 9.75 2.5h-6.5a.75.75 0 0 0-.75.75v6.5c0 .41.34.75.75.75h.25"
									/>
								{/if}
							</svg>
							<!-- Three labels share one cell, so the button holds the width of the longest. -->
							<span class="grid text-start">
								<span class={['col-start-1 row-start-1', (copied || failed) && 'opacity-0']}
									>{copyLabel}</span
								>
								<span class={['col-start-1 row-start-1', !copied && 'invisible']} aria-hidden="true"
									>{copiedLabel}</span
								>
								<span class={['col-start-1 row-start-1', !failed && 'invisible']} aria-hidden="true"
									>{copyFailedLabel}</span
								>
							</span>
						</button>
						<span class="sr-only" aria-live="polite"
							>{copied ? copiedLabel : failed ? copyFailedLabel : ''}</span
						>
					{/if}
				</div>
			{/if}
		</figcaption>
	{/if}
</figure>

<style>
	/*
	 * Public tokens: set --qr-code-display-* on the figure or any ancestor. The tile stays white
	 * on purpose; a foreground lighter than about #595959 on white loses the contrast phone
	 * cameras need, so retone it only to a dark colour.
	 */
	.qr-code-display {
		--_accent: var(--qr-code-display-accent, #18181b);
		--_ink: var(--qr-code-display-ink, #18181b);
		--_muted: var(--qr-code-display-muted, #52525b);
		--_hairline: var(--qr-code-display-hairline, rgb(0 0 0 / 0.08));
		--_foreground: var(--qr-code-display-foreground, #09090b);
		/* Formulas read by utilities. */
		--_fill-hover: color-mix(in srgb, var(--_ink) 6%, transparent);
		--_frame: color-mix(in srgb, var(--_ink) 24%, transparent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}
</style>
