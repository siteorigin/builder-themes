<script module lang="ts">
	export interface CustomerLogo {
		/** Company name; it becomes the image's alt text and, when linked, the link's name. */
		name: string;
		/** Image URL. An SVG trimmed to the mark's edges sizes most accurately. */
		src: string;
		/** Intrinsic width of the image, in any unit that matches height. */
		width: number;
		/** Intrinsic height of the image. Only the ratio of width to height is used. */
		height: number;
		/** Optional destination, opened in the same tab. */
		href?: string;
		/** Optical nudge on top of the automatic sizing, e.g. 0.9 for a dense mark. Default 1. */
		scale?: number;
	}
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	interface Props {
		/** Logos you have permission to display, in display order. */
		logos: CustomerLogo[];
		/** Short line introducing the row, e.g. "Trusted by teams at". It also names the list. */
		label?: string;
		/** Accessible name for the list when there is no visible label. */
		listLabel?: string;
		/** 'static' wraps into rows; 'marquee' scrolls slowly and can be paused. */
		motion?: 'static' | 'marquee';
		/** 'original' shows each logo as supplied; 'mono' greys them through --customer-logo-strip-filter. */
		tone?: 'original' | 'mono';
		/** 'center' clusters the row under a centred label; 'between' spreads it edge to edge. */
		align?: 'center' | 'between';
		/** Accessible name of the marquee's pause button while it runs. */
		pauseLabel?: string;
		/** Accessible name of the same button while it is paused. */
		playLabel?: string;
	}

	let {
		logos,
		label,
		listLabel = 'Customers',
		motion = 'static',
		tone = 'original',
		align = 'center',
		pauseLabel = 'Pause scrolling logos',
		playLabel = 'Play scrolling logos'
	}: Props = $props();

	const uid = $props.id();

	/*
	 * Optical sizing. A fixed height makes a square monogram shout and a long wordmark whisper, so
	 * each logo's height is the base size times ratio^-0.4 (ratio = width / height), then the
	 * logo's own scale. Constant area would be ^-0.5, which starves wordmarks: the space between
	 * letters carries no weight. Clamped so no mark is taller than the base or under 40% of it.
	 */
	const factor = (logo: CustomerLogo) => {
		const ratio = logo.width > 0 && logo.height > 0 ? logo.width / logo.height : 1;
		const k = Math.pow(ratio, -0.4) * (logo.scale ?? 1);
		return Math.min(1, Math.max(0.4, k)).toFixed(3);
	};

	/*
	 * Below lg each logo takes an equal cell and rows centre, so no count leaves one logo alone
	 * on a row: phones run two a row (three past six logos, closing on two pairs when three
	 * would strand one), sm runs three or four, whichever divides the list better.
	 */
	const cell = (index: number) => {
		const n = logos.length;
		const phone = n <= 6 ? 'w-1/2' : n % 3 === 1 && index >= n - 4 ? 'w-1/2' : 'w-1/3';
		const small = n === 4 || (n > 6 && n % 4 !== 1) ? 'sm:w-1/4' : 'sm:w-1/3';
		return [phone, small];
	};

	/*
	 * From lg, at most six logos a row. Longer lists balance their rows: eight run four and four,
	 * sixteen run six, six and four, never a stranded pair.
	 */
	const perRow = $derived(
		logos.length <= 6 ? logos.length : Math.ceil(logos.length / Math.ceil(logos.length / 6))
	);
	/*
	 * 'between': logos start on the label's edge (the list pulls back the 12 px padding that
	 * gives each logo its target), and from lg auto-sized grid columns spread them edge to edge.
	 */
	const COLUMNS = [
		'',
		'lg:grid-cols-[repeat(1,minmax(0,auto))]',
		'lg:grid-cols-[repeat(2,minmax(0,auto))]',
		'lg:grid-cols-[repeat(3,minmax(0,auto))]',
		'lg:grid-cols-[repeat(4,minmax(0,auto))]',
		'lg:grid-cols-[repeat(5,minmax(0,auto))]',
		'lg:grid-cols-[repeat(6,minmax(0,auto))]'
	];
	/* 'center' past six logos: equal cells, so the last row centres under the others. */
	const WIDTHS = ['', '', '', '', 'lg:w-1/4', 'lg:w-1/5', 'lg:w-1/6'];

	/* A label long enough to wrap reads as a sentence: regular weight, and on phones it starts on the edge. */
	const longLabel = $derived((label?.length ?? 0) > 72);

	/*
	 * The marquee loops by sliding one copy of the list, so enough copies must lie end to end to
	 * cover the row plus one copy. The server estimates 120 px a logo; once mounted, the real
	 * widths are measured and followed on resize. Speed holds at 40 px a second.
	 */
	const SPEED = 40;
	let viewport = $state<HTMLElement>();
	let first = $state<HTMLElement>();
	let measured = $state<{ copies: number; seconds: number }>();
	$effect(() => {
		if (!viewport || !first || typeof ResizeObserver === 'undefined') return;
		const row = viewport;
		const copy = first;
		const measure = () => {
			const width = copy.getBoundingClientRect().width;
			if (width <= 0) return;
			measured = {
				copies: Math.max(2, Math.ceil(row.clientWidth / width) + 1),
				seconds: Math.round((width / SPEED) * 100) / 100
			};
		};
		const observer = new ResizeObserver(measure);
		observer.observe(row);
		observer.observe(copy);
		return () => observer.disconnect();
	});
	const copies = $derived(
		measured?.copies ?? Math.max(2, Math.ceil(1152 / Math.max(1, logos.length * 120)) + 1)
	);
	const duration = $derived(`${measured?.seconds ?? (logos.length * 120) / SPEED}s`);

	let paused = $state(false);
	/* Motion starts after hydration, so the pause button always works while anything moves. */
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});
</script>

{#snippet mark(logo: CustomerLogo, index: number, hidden: boolean)}
	{#if logo.href}
		<a
			href={logo.href}
			tabindex={hidden ? -1 : undefined}
			class="customer-logo-strip__link flex min-h-11 max-w-full min-w-0 items-center justify-center rounded-lg px-3 transition-[background-color,scale] duration-150 ease-(--_ease) hover:bg-(--_fill-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) motion-reduce:transition-none"
		>
			<img
				src={logo.src}
				alt={hidden ? '' : logo.name}
				width={logo.width}
				height={logo.height}
				style:--_k={factor(logo)}
				class="customer-logo-strip__mark w-auto max-w-none shrink-0"
				loading={index > 7 ? 'lazy' : undefined}
				decoding="async"
			/>
		</a>
	{:else}
		<span class="flex min-h-11 max-w-full min-w-0 items-center justify-center px-3">
			<img
				src={logo.src}
				alt={hidden ? '' : logo.name}
				width={logo.width}
				height={logo.height}
				style:--_k={factor(logo)}
				class="customer-logo-strip__mark w-auto max-w-none shrink-0"
				loading={index > 7 ? 'lazy' : undefined}
				decoding="async"
			/>
		</span>
	{/if}
{/snippet}

{#snippet rows(fallback: boolean)}
	<ul
		class={[
			'customer-logo-strip__rows flex flex-wrap items-center gap-y-4 sm:gap-y-6',
			fallback && 'customer-logo-strip__fallback',
			label && 'mt-6 sm:mt-8',
			align === 'between'
				? ['-mx-3 justify-start lg:grid lg:items-center lg:justify-between', COLUMNS[perRow]]
				: ['justify-center', logos.length <= 6 && 'lg:gap-x-12']
		]}
		role="list"
		aria-labelledby={label ? `${uid}-label` : undefined}
		aria-label={label ? undefined : listLabel}
	>
		{#each logos as logo, index (index)}
			<li
				class={[
					align === 'between'
						? 'flex min-w-0 justify-start lg:justify-center'
						: 'flex min-w-0 justify-center',
					cell(index),
					align === 'center' && logos.length > 6 ? WIDTHS[perRow] : 'lg:w-auto'
				]}
			>
				{@render mark(logo, index, false)}
			</li>
		{/each}
	</ul>
{/snippet}

{#if logos.length > 0}
	<section
		class={[
			'customer-logo-strip px-4 py-12 [--_size:2rem] sm:px-6 sm:py-16 sm:[--_size:2.25rem] lg:px-8 lg:py-20 lg:[--_size:2.5rem]',
			tone === 'mono' && 'customer-logo-strip--mono'
		]}
	>
		<div class="mx-auto max-w-6xl">
			{#if label}
				<p
					id="{uid}-label"
					class={[
						'text-sm/5 text-balance break-words text-(--_muted)',
						longLabel ? 'font-normal' : 'font-medium',
						align === 'center'
							? ['mx-auto max-w-xl', longLabel ? 'text-start sm:text-center' : 'text-center']
							: 'max-w-xl text-start'
					]}
				>
					{label}
				</p>
			{/if}

			{#if motion === 'marquee'}
				<div
					class={['customer-logo-strip__marquee flex items-center gap-4', label && 'mt-6 sm:mt-8']}
					data-ready={ready || undefined}
					data-paused={paused || undefined}
				>
					<div
						class="customer-logo-strip__viewport min-w-0 flex-1 overflow-hidden"
						bind:this={viewport}
						onfocusin={(event) => {
							// Keyboard focus stops the row (see the CSS); bring a half-hidden logo fully into view.
							const target = event.target as HTMLElement;
							if (target.matches(':focus-visible'))
								target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
						}}
						onfocusout={(event) => {
							// Tabbing may have scrolled the row to a later logo; hand the loop back its start.
							if (!viewport?.contains(event.relatedTarget as Node | null)) viewport!.scrollLeft = 0;
						}}
					>
						<div
							class="customer-logo-strip__track flex w-max"
							style:--_copies={copies}
							style:--_duration={duration}
						>
							<ul
								bind:this={first}
								class="customer-logo-strip__copy flex shrink-0 items-center gap-x-8 pe-8 sm:gap-x-12 sm:pe-12"
								role="list"
								aria-labelledby={label ? `${uid}-label` : undefined}
								aria-label={label ? undefined : listLabel}
							>
								{#each logos as logo, index (index)}
									<li class="shrink-0">{@render mark(logo, index, false)}</li>
								{/each}
							</ul>
							{#each { length: copies - 1 }, copy (copy)}
								<ul
									class="customer-logo-strip__copy customer-logo-strip__copy--hidden flex shrink-0 items-center gap-x-8 pe-8 sm:gap-x-12 sm:pe-12"
									role="list"
									aria-hidden="true"
								>
									{#each logos as logo, index (index)}
										<li class="shrink-0">{@render mark(logo, index, true)}</li>
									{/each}
								</ul>
							{/each}
						</div>
					</div>
					<button
						type="button"
						class="customer-logo-strip__toggle flex size-8 shrink-0 items-center justify-center rounded-full text-(--_ink) ring-1 ring-(--_hairline) transition-[background-color,scale] duration-150 ease-(--_ease) ring-inset hover:bg-(--_fill-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) active:scale-96 active:duration-80 motion-reduce:transition-none motion-reduce:active:scale-100 pointer-coarse:size-11"
						aria-label={paused ? playLabel : pauseLabel}
						onclick={() => (paused = !paused)}
					>
						{#if paused}
							<svg class="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
								<path
									d="M5 3.5v9a.5.5 0 0 0 .77.42l7-4.5a.5.5 0 0 0 0-.84l-7-4.5A.5.5 0 0 0 5 3.5Z"
								/>
							</svg>
						{:else}
							<svg class="size-4" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
								<rect x="4" y="3" width="3" height="10" rx="1" />
								<rect x="9" y="3" width="3" height="10" rx="1" />
							</svg>
						{/if}
					</button>
				</div>
				<!-- Reduced motion shows the static rows instead; only one of the two lists is ever displayed. -->
				{@render rows(true)}
			{:else}
				{@render rows(false)}
			{/if}
		</div>
	</section>
{/if}

<style>
	/* Public tokens: set --customer-logo-strip-* on this section or any ancestor to retone it. */
	.customer-logo-strip {
		--_accent: var(--customer-logo-strip-accent, #18181b);
		--_on-accent: var(--customer-logo-strip-on-accent, #ffffff);
		--_ink: var(--customer-logo-strip-ink, #18181b);
		--_muted: var(--customer-logo-strip-muted, #52525b);
		--_hairline: var(--customer-logo-strip-hairline, rgb(0 0 0 / 0.1));
		--_filter: var(--customer-logo-strip-filter, grayscale(1) contrast(1.15) opacity(0.7));
		/* Formulas read by utilities: the hover wash on links and the button, and the state easing. */
		--_fill-hover: color-mix(in oklab, var(--_ink) 5%, transparent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Optical size: the base --_size times the logo's own factor from the script. */
	.customer-logo-strip__mark {
		height: calc(var(--_size) * var(--_k));
	}

	/* In static rows a mark never outgrows its cell; an over-wide wordmark scales down instead. */
	.customer-logo-strip__rows .customer-logo-strip__mark {
		max-width: 100%;
		object-fit: contain;
	}

	/*
	 * Mono tone. A linked mark returns to its own colours on hover and focus, the one place the
	 * strip answers a pointer. Filter is transitioned alongside colour: it is the mark's tone.
	 * CSS because the link's state styles the image inside it.
	 */
	.customer-logo-strip--mono .customer-logo-strip__mark {
		filter: var(--_filter);
		transition: filter 150ms var(--_ease);
	}
	.customer-logo-strip--mono .customer-logo-strip__link:focus-visible .customer-logo-strip__mark {
		filter: none;
	}
	@media (hover: hover) {
		.customer-logo-strip--mono .customer-logo-strip__link:hover .customer-logo-strip__mark {
			filter: none;
		}
	}

	/* Logos fade out at both ends of the track instead of being cut off. */
	.customer-logo-strip__viewport {
		--_fade: 1.5rem;
		mask-image: linear-gradient(
			to right,
			transparent,
			#000 var(--_fade),
			#000 calc(100% - var(--_fade)),
			transparent
		);
	}
	@media (min-width: 40rem) {
		.customer-logo-strip__viewport {
			--_fade: 3rem;
		}
	}

	/* Inside the clipped row the focus ring sits just inside the link, so nothing cuts it off. */
	.customer-logo-strip__viewport .customer-logo-strip__link:focus-visible {
		outline-offset: -2px;
	}

	/* Each copy ends with the same gap that separates its logos, so the seam is invisible. */
	/* Linear on purpose: a marquee moves at constant speed; eased loops pulse at every seam. */
	.customer-logo-strip__marquee[data-ready] .customer-logo-strip__track {
		animation: customer-logo-strip-scroll var(--_duration) linear infinite;
	}
	/*
	 * Pointer or focus on the logos pauses them; the button's own focus does not, or pressing
	 * Play would leave the row still until focus moved on.
	 */
	.customer-logo-strip__viewport:focus-within .customer-logo-strip__track,
	.customer-logo-strip__marquee[data-paused] .customer-logo-strip__track {
		animation-play-state: paused;
	}
	@media (hover: hover) {
		.customer-logo-strip__viewport:hover .customer-logo-strip__track {
			animation-play-state: paused;
		}
	}
	/*
	 * A keyboard user tabbing through linked logos gets the real row: no motion and no fades, so
	 * the browser can scroll each focused logo fully into view. It resumes when focus leaves.
	 */
	.customer-logo-strip__viewport:has(:focus-visible) {
		mask-image: none;
	}
	.customer-logo-strip__viewport:has(:focus-visible) .customer-logo-strip__track {
		animation: none;
	}
	.customer-logo-strip__track:dir(rtl) {
		--_direction: 1;
	}
	@keyframes customer-logo-strip-scroll {
		to {
			transform: translateX(calc(var(--_direction, -1) * 100% / var(--_copies)));
		}
	}

	/*
	 * The static rows stand in for the marquee under reduced motion. revert-layer hands display
	 * back to the Tailwind utilities (flex, or grid from lg for 'between').
	 */
	.customer-logo-strip__fallback {
		display: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.customer-logo-strip__marquee {
			display: none;
		}
		.customer-logo-strip__fallback {
			display: revert-layer;
		}
		.customer-logo-strip--mono .customer-logo-strip__mark {
			transition: none;
		}
	}
</style>
