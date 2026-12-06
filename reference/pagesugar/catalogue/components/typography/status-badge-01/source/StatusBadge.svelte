<script lang="ts">
	import {
		DEFAULT_STATUSES,
		TONE_ICONS,
		type StatusIcon,
		type StatusMap,
		type StatusTone
	} from './statuses';

	interface Props {
		/** The status key from your data, such as "operational" or "paid". */
		status: string;
		/** Map from key to label, tone and icon. Replaces the defaults; spread them in to extend. */
		statuses?: StatusMap;
		/** Indicator style: a 14 px icon, or a compact 10 px mark. Both keep one shape per tone. */
		indicator?: 'icon' | 'dot';
		/** Visually hidden text read before the label, such as "Order status:". */
		prefix?: string;
		/** Pulse the indicator for a live state. Still under prefers-reduced-motion. */
		pulse?: boolean;
		/** Label for a key the map does not know. Defaults to the key itself. */
		fallbackLabel?: string;
		/** Extra classes on the badge, for margins or a tighter max-width. */
		class?: string;
	}

	let {
		status,
		statuses = DEFAULT_STATUSES,
		indicator = 'icon',
		prefix,
		pulse = false,
		fallbackLabel,
		class: className
	}: Props = $props();

	/*
	 * Each tone sets one ink, --_tone, for the label, and one for the mark. The tint and ring
	 * are mixed from the ink in the style block, so a single token retones the whole badge.
	 * Complete class names, never interpolated.
	 */
	const TONES: Record<StatusTone, string> = {
		neutral: 'status-badge--neutral [--_tone:var(--_muted)] [--_mark:var(--_muted)]',
		info: '[--_tone:var(--_info)] [--_mark:var(--_info)]',
		success: '[--_tone:var(--_success)] [--_mark:var(--_success)]',
		warning: '[--_tone:var(--_warning)] [--_mark:var(--_warning)]',
		danger: '[--_tone:var(--_danger)] [--_mark:var(--_danger)]'
	};

	const SHAPES = new Set<string>(['dot', 'check', 'clock', 'alert', 'cross']);

	const known = $derived(Object.hasOwn(statuses, status) ? statuses[status] : undefined);
	const tone = $derived<StatusTone>(
		known && Object.hasOwn(TONES, known.tone) ? known.tone : 'neutral'
	);
	const icon = $derived<StatusIcon>(
		known?.icon && SHAPES.has(known.icon) ? known.icon : TONE_ICONS[tone]
	);
	// The first candidate with visible text wins, so a blank label or key never renders empty.
	const label = $derived(
		[known?.label, fallbackLabel, status].find((text) => text?.trim()) ?? 'Unknown'
	);

	// An unmapped key still renders, neutral and labelled; the warning is for the developer.
	$effect(() => {
		if (!known && (import.meta as { env?: { DEV?: boolean } }).env?.DEV) {
			console.warn(`StatusBadge: no entry for status "${status}" in the statuses map.`);
		}
	});
</script>

<!--
	Shapes, not just colours: each icon is a different silhouette, and the compact dot set keeps
	the same distinction (disc, half disc, triangle, diamond, ring), so a column of statuses reads
	in greyscale. Glyphs that knock a mark out of a filled shape paint it in --_surface.
-->
<span
	class={[
		'status-badge inline-flex h-6 max-w-full min-w-0 items-center gap-1 rounded-md bg-(--_tint) pe-2 text-[0.8125rem] leading-6 font-medium tracking-normal whitespace-nowrap text-(--_tone) inset-ring inset-ring-(--_ring)',
		indicator === 'dot' ? 'ps-2' : 'ps-1',
		TONES[tone],
		className
	]}
	data-status={status}
	data-tone={tone}
>
	<span
		class={[
			'status-badge__mark relative inline-flex shrink-0 items-center justify-center text-(--_mark)',
			indicator === 'dot' ? 'size-2.5' : 'size-3.5'
		]}
		aria-hidden="true"
	>
		{#if pulse}
			<span class="status-badge__pulse absolute inset-0 rounded-full bg-current"></span>
		{/if}
		{#if indicator === 'dot'}
			<svg class="relative size-full" viewBox="0 0 8 8" fill="currentColor">
				{#if icon === 'check'}
					<circle cx="4" cy="4" r="3.5" />
				{:else if icon === 'clock'}
					<circle cx="4" cy="4" r="3.25" fill="none" stroke="currentColor" stroke-width="1" />
					<path d="M4 .75a3.25 3.25 0 0 0 0 6.5Z" />
				{:else if icon === 'alert'}
					<path
						d="M4 .75 7.5 7H.5Z"
						stroke="currentColor"
						stroke-width="1"
						stroke-linejoin="round"
					/>
				{:else if icon === 'cross'}
					<path d="M4 0 8 4 4 8 0 4Z" />
				{:else}
					<circle cx="4" cy="4" r="2.75" fill="none" stroke="currentColor" stroke-width="1.5" />
				{/if}
			</svg>
		{:else}
			<svg
				class="relative size-full"
				viewBox="0 0 16 16"
				fill="none"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				{#if icon === 'check'}
					<circle cx="8" cy="8" r="6.75" fill="currentColor" />
					<path d="M5.25 8.25 7.1 10l3.65-4" stroke="var(--_surface)" stroke-width="1.5" />
				{:else if icon === 'clock'}
					<circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5" />
					<path d="M8 5v3l2 1.25" stroke="currentColor" stroke-width="1.5" />
				{:else if icon === 'alert'}
					<path
						d="M8 1.75 14.5 13.5h-13Z"
						fill="currentColor"
						stroke="currentColor"
						stroke-width="1.5"
					/>
					<path d="M8 6.25v3" stroke="var(--_surface)" stroke-width="1.5" />
					<circle cx="8" cy="11.4" r=".85" fill="var(--_surface)" />
				{:else if icon === 'cross'}
					<rect x="1.5" y="1.5" width="13" height="13" rx="2.5" fill="currentColor" />
					<path d="m5.75 5.75 4.5 4.5m0-4.5-4.5 4.5" stroke="var(--_surface)" stroke-width="1.5" />
				{:else}
					<circle cx="8" cy="8" r="4" stroke="currentColor" stroke-width="1.75" />
				{/if}
			</svg>
		{/if}
	</span>
	<span class="status-badge__label min-w-0 self-baseline truncate"
		>{#if prefix}<span class="sr-only">{`${prefix} `}</span>{/if}{label}</span
	>
</span>

<style>
	/*
	 * Public tokens: set --status-badge-* on the badge or any ancestor to retone it. Each tone is
	 * one colour; its tint and ring are mixed from it below. The defaults clear 4.5:1 for the
	 * label against its own tint on white, zinc-50 and zinc-100 pages. --status-badge-surface is
	 * the colour knocked out of the filled glyphs: set it to your page colour on a dark page.
	 */
	.status-badge {
		--_muted: var(--status-badge-muted, #52525b);
		--_hairline: var(--status-badge-hairline, rgb(0 0 0 / 0.1));
		--_surface: var(--status-badge-surface, #ffffff);
		--_info: var(--status-badge-info, #0369a1);
		--_success: var(--status-badge-success, #046c4e);
		--_warning: var(--status-badge-warning, #9a4a00);
		--_danger: var(--status-badge-danger, #b91c1c);

		/* Formulas: the soft tint and its ring, from the tone's one ink. */
		--_tint: color-mix(in srgb, var(--_tone) 8%, transparent);
		--_ring: color-mix(in srgb, var(--_tone) 16%, transparent);
	}

	/*
	 * Neutral is the quietest tone: the secondary text colour, not ink, so a draft or refunded
	 * row never outweighs a coloured one. Its grey tint needs the hairline token as its ring.
	 */
	.status-badge--neutral {
		--_ring: var(--_hairline);
	}

	/*
	 * Keyframes have no utility spelling. The pulse is a ring of the mark's colour easing out
	 * behind it; without motion permission it never paints, so the mark stands still.
	 */
	.status-badge__pulse {
		opacity: 0;
	}

	@media (prefers-reduced-motion: no-preference) {
		.status-badge__pulse {
			animation: status-badge-pulse 2s cubic-bezier(0.16, 1, 0.3, 1) infinite;
		}
	}

	@keyframes status-badge-pulse {
		from {
			opacity: 0.4;
			transform: scale(1);
		}
		to {
			opacity: 0;
			transform: scale(2.25);
		}
	}
</style>
