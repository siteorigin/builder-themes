<script lang="ts" module>
	/** One label and its value. Extra fields ride along to the value snippet. */
	export interface KeyValueItem {
		/** What the value is: "Plan", "Billing period". */
		label: string;
		/** The value, already formatted. Missing, null or blank renders the empty marker. */
		value?: string | number | null;
		/** Makes the value a link. */
		href?: string;
		/** Set the value in the monospace face: hashes, IDs, codes. */
		mono?: boolean;
	}

	export type KeyValueLayout = 'stacked' | 'inline' | 'grid';
	export type KeyValueLabelWidth = 'narrow' | 'medium' | 'wide';
</script>

<script lang="ts" generics="T extends KeyValueItem">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Rows in order. An empty array renders nothing. */
		items: T[];
		/** Label above value, label and value in two columns, or a multi-column grid of pairs. */
		layout?: KeyValueLayout;
		/** Hairline between rows (inline, stacked) or above each pair (grid). */
		dividers?: boolean;
		/** Width of the label column in the inline layout. */
		labelWidth?: KeyValueLabelWidth;
		/** Visible mark for a missing value. Hidden from assistive technology. */
		emptyValue?: string;
		/** What a screen reader hears for a missing value. */
		emptyLabel?: string;
		/** Custom value renderer for present values; call plain(item) for the default rendering. */
		value?: Snippet<[item: T, plain: Snippet<[KeyValueItem]>]>;
		/** Extra classes on the root, for margins or width. */
		class?: string;
	}

	let {
		items,
		layout = 'inline',
		dividers = true,
		labelWidth = 'medium',
		emptyValue = '—',
		emptyLabel = 'Not provided',
		value,
		class: className
	}: Props = $props();

	/*
	 * Every row shares the list's column tracks (subgrid in inline, a row pair in grid), so all
	 * values start on one edge and each label sits on its value's first baseline however either
	 * side wraps. The container query, not the viewport, decides when inline stacks, because the
	 * list usually sits in a panel or sidebar narrower than the page.
	 */
	const LAYOUTS: Record<KeyValueLayout, { list: string; row: string; rule: string }> = {
		stacked: {
			list: 'grid',
			row: 'grid gap-1',
			rule: 'border-b border-(--_hairline) last:border-b-0'
		},
		inline: {
			list: 'grid grid-cols-1 @md:grid-cols-[var(--_label-width)_minmax(0,1fr)] @md:gap-x-6',
			row: 'col-span-full grid grid-cols-subgrid gap-y-1 @md:items-baseline',
			rule: 'border-b border-(--_hairline) last:border-b-0'
		},
		grid: {
			list: 'grid grid-cols-1 gap-x-6 @md:grid-cols-2 @3xl:grid-cols-3',
			row: 'row-span-2 grid grid-rows-subgrid gap-y-1',
			rule: 'border-t border-(--_hairline)'
		}
	};

	const LABEL_WIDTHS: Record<KeyValueLabelWidth, string> = {
		narrow: '[--_label-width:7rem]',
		medium: '[--_label-width:10rem]',
		wide: '[--_label-width:14rem]'
	};

	const shape = $derived(LAYOUTS[layout] ?? LAYOUTS.inline);

	const missing = (item: KeyValueItem) =>
		item.value === undefined ||
		item.value === null ||
		(typeof item.value === 'string' && item.value.trim() === '');
</script>

<!-- Typed by the base item: a top-level snippet is hoisted outside the generic's scope. -->
{#snippet plain(item: KeyValueItem)}
	{#if item.href}
		<a
			href={item.href}
			class={[
				'key-value-display__link relative rounded-sm font-medium underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 ease-(--_ease) hover:decoration-(--_link-line) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) motion-reduce:transition-none',
				item.mono && 'font-mono text-[0.8125rem]'
			]}
			>{item.value}&#8288;<svg
				class="ms-1 inline-block size-3.5 align-[-0.125em] text-(--_muted) rtl:-scale-x-100"
				viewBox="0 0 16 16"
				fill="none"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5" /></svg
			></a
		>
	{:else if item.mono}
		<span class="font-mono text-[0.8125rem]">{item.value}</span>
	{:else}
		{item.value}
	{/if}
{/snippet}

{#if items.length > 0}
	<div class={['key-value-display @container', LABEL_WIDTHS[labelWidth], className]}>
		<dl class={shape.list}>
			{#each items as item, index (index)}
				<div class={[shape.row, dividers ? ['py-3', shape.rule] : 'py-2']}>
					<dt class="text-sm leading-6 text-pretty break-words text-(--_muted)">
						{item.label}
					</dt>
					<dd
						class="min-w-0 text-sm leading-6 text-pretty wrap-anywhere text-(--_ink) tabular-nums"
					>
						{#if missing(item)}
							<span class="text-(--_muted)" aria-hidden="true">{emptyValue}</span>
							<span class="sr-only">{emptyLabel}</span>
						{:else if value}
							{@render value(item, plain)}
						{:else}
							{@render plain(item)}
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	</div>
{/if}

<style>
	/*
	 * Public tokens: set --key-value-display-* on the list or any ancestor to retone it. Labels
	 * take muted, values ink, rules hairline, and the focus ring on value links takes accent.
	 */
	.key-value-display {
		--_accent: var(--key-value-display-accent, #18181b);
		--_ink: var(--key-value-display-ink, #18181b);
		--_muted: var(--key-value-display-muted, #52525b);
		--_hairline: var(--key-value-display-hairline, rgb(0 0 0 / 0.08));

		/* Formulas: a link's hover underline is the ink at low strength, and the state curve. */
		--_link-line: color-mix(in srgb, var(--_ink) 30%, transparent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/*
	 * A pseudo-element box: value links are one text line tall, so this centres a hit area at
	 * least 44 px each way on the link without moving the row or stretching the focus ring.
	 * Centred on both axes, so it needs no direction-specific offset.
	 */
	.key-value-display__link::before {
		content: '';
		position: absolute;
		top: 50%;
		left: 50%;
		width: max(100%, 44px);
		height: max(100%, 44px);
		translate: -50% -50%;
	}
</style>
