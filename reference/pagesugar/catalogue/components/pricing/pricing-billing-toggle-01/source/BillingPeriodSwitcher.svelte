<!--
	A billing-period switcher for a pricing section: a native radio group styled as one pill
	track, with a filled thumb that slides under the chosen period and that period's payment
	commitment set beneath it. It changes which display prices a parent shows, nothing else.
-->
<script module lang="ts">
	export interface BillingPeriod {
		/** Value bound to `value` and submitted with a form, e.g. "monthly". */
		id: string;
		/** Segment label, e.g. "Monthly". */
		label: string;
		/** Short saving note set inside the segment and read as part of its label, e.g. "Save 20%". */
		note?: string;
		/** What paying this way commits to, shown under the track while selected. */
		commitment?: string;
		/** Announced politely after a visitor picks this period, when `announce` is on. */
		announcement?: string;
		/** Shown but not selectable, e.g. monthly billing a plan does not offer. */
		disabled?: boolean;
	}
</script>

<script lang="ts">
	interface Props {
		/** Periods in display order, each with a unique id; two to four fit the track. */
		periods: BillingPeriod[];
		/** Selected period id. Bind it and pick each plan's price string from it. */
		value: string;
		/** Group label, e.g. "Billing period". */
		label: string;
		/** Called after a visitor picks a period, e.g. to update a checkout link's query. */
		onChange?: (id: string) => void;
		/** Form field name, so the choice submits with a native form. */
		name?: string;
		/** Hide the label visually; it stays the group's accessible name. */
		hideLabel?: boolean;
		/** Announce the picked period's announcement (or commitment) in a polite live region. */
		announce?: boolean;
		/** Line the label, track and commitment up on the start edge or centre them. */
		align?: 'start' | 'center';
	}

	let {
		periods,
		value = $bindable(),
		label,
		onChange,
		name,
		hideLabel = false,
		announce = false,
		align = 'start'
	}: Props = $props();

	const uid = $props.id();
	const group = $derived(name || `${uid}-period`);
	const selectedIndex = $derived(periods.findIndex((period) => period.id === value));
	const hasCommitment = $derived(periods.some((period) => period.commitment));
	const hasNote = $derived(periods.some((period) => period.note));

	/* Written only after a visitor's choice, so the region stays silent on load. */
	let announcement = $state('');

	function choose(period: BillingPeriod) {
		value = period.id;
		if (announce) announcement = period.announcement ?? period.commitment ?? period.label;
		onChange?.(period.id);
	}
</script>

{#if periods.length > 0}
	<fieldset class="pricing-billing-toggle m-0 max-w-full min-w-0 border-0 p-0">
		<legend
			class={hideLabel
				? 'sr-only'
				: [
						'float-start mb-2 w-full p-0 text-sm/5 font-medium text-balance text-(--_ink)',
						align === 'center' ? 'text-center' : 'text-start'
					]}
		>
			{label}
		</legend>
		<div
			class={[
				'pricing-billing-toggle__layout clear-both flex min-w-0 flex-col',
				align === 'center' ? 'items-center' : 'items-start'
			]}
		>
			<!-- Equal columns sized by the widest segment, so the thumb can travel by its own width.
			     Two rows: a name row and a note row, shared by every segment through subgrid. -->
			<div
				class="pricing-billing-toggle__track relative inline-grid max-w-full auto-cols-fr grid-flow-col rounded-3xl p-1"
				style:--_count={periods.length}
				style:--_index={Math.max(selectedIndex, 0)}
				data-count={periods.length}
				data-notes={hasNote ? '' : undefined}
				data-empty={selectedIndex < 0 ? '' : undefined}
			>
				<span class="pricing-billing-toggle__thumb" aria-hidden="true"></span>
				{#each periods as period, index (period.id)}
					<!-- Content hangs from the top, and one line is 40 px (44 on touch screens) from its
					     line height alone, so names share a row however the notes fall. -->
					<label
						class="pricing-billing-toggle__segment relative min-w-0 items-start justify-items-center rounded-[20px] px-2 py-2 text-center text-sm/6 font-medium sm:px-4 pointer-coarse:leading-7"
					>
						<input
							type="radio"
							class="absolute inset-0 m-0 cursor-[inherit] appearance-none rounded-[inherit] opacity-0"
							name={group}
							value={period.id}
							checked={index === selectedIndex}
							defaultChecked={index === selectedIndex}
							disabled={period.disabled}
							aria-describedby={period.commitment ? `${uid}-commitment-${index}` : undefined}
							onchange={() => choose(period)}
						/>
						<span
							class="pricing-billing-toggle__content flex min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1"
						>
							<span class="min-w-0 break-words hyphens-auto">{period.label}</span>
							{#if period.note}
								<span
									class="pricing-billing-toggle__note max-w-full rounded-full px-2 py-0.5 text-xs/4 break-words tabular-nums"
									>{period.note}</span
								>
							{/if}
						</span>
					</label>
				{/each}
			</div>

			{#if hasCommitment}
				<!-- Every commitment shares one grid cell, so the line holds the height of the longest
				     and nothing below it moves when the period changes. -->
				<div
					class={[
						'mt-2 grid max-w-[30em] text-[13px]/5 text-(--_muted) tabular-nums',
						align === 'center' ? 'text-center text-balance' : 'text-start text-pretty'
					]}
				>
					{#each periods as period, index (period.id)}
						<p
							id="{uid}-commitment-{index}"
							class={['col-start-1 row-start-1 m-0', index !== selectedIndex && 'invisible']}
						>
							{period.commitment ?? ''}
						</p>
					{/each}
				</div>
			{/if}
		</div>

		{#if announce}
			<p class="sr-only" role="status" aria-live="polite">{announcement}</p>
		{/if}
	</fieldset>
{/if}

<style>
	/* Public tokens: set --pricing-billing-toggle-* on the switcher or any ancestor to retone it. */
	.pricing-billing-toggle {
		--_accent: var(--pricing-billing-toggle-accent, #18181b);
		--_on-accent: var(--pricing-billing-toggle-on-accent, #ffffff);
		--_ink: var(--pricing-billing-toggle-ink, #18181b);
		--_muted: var(--pricing-billing-toggle-muted, #52525b);
		--_hairline: var(--pricing-billing-toggle-hairline, rgb(0 0 0 / 0.08));
		--_dir: 1;
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}
	.pricing-billing-toggle:dir(rtl) {
		--_dir: -1;
	}

	/*
	 * Radii are 24 px outside and 20 px inside rather than pills: a one-line track is 48 px tall,
	 * so it reads as a pill, and when narrow segments wrap to two lines the corners stay
	 * concentric instead of the thumb swelling into a circle.
	 */

	/* The track is one quiet object: a one-step fill mixed from the ink, and a hairline. */
	.pricing-billing-toggle__track {
		background-color: color-mix(in oklab, var(--_ink) 4%, transparent);
		box-shadow: inset 0 0 0 1px var(--_hairline);
	}

	/* The one elevation: the thumb, lit from above, one column wide, moved by its own width. */
	.pricing-billing-toggle__thumb {
		position: absolute;
		inset-block: 4px;
		inset-inline-start: 4px;
		width: calc((100% - 8px) / var(--_count));
		border-radius: 20px;
		background-color: var(--_accent);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.12),
			0 1px 2px rgb(0 0 0 / 0.1),
			0 2px 6px rgb(0 0 0 / 0.08);
		translate: calc(var(--_index) * 100% * var(--_dir)) 0;
		transition: translate 220ms var(--_ease);
	}
	.pricing-billing-toggle__track[data-empty] .pricing-billing-toggle__thumb {
		opacity: 0;
	}

	/*
	 * Each segment and its content are subgrids of the track's two rows. Inline, the content is
	 * one wrapping row and the note row is empty. When the switcher is too narrow for its period
	 * count, every segment stacks at once: names on the first row, notes on the second, so a
	 * two-line name or a lone inline note can never put the notes on different lines.
	 */
	.pricing-billing-toggle__layout {
		container: billing-period / inline-size;
	}
	.pricing-billing-toggle__track {
		grid-template-rows: auto auto;
	}
	.pricing-billing-toggle__segment {
		display: grid;
		grid-row: span 2;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
	}
	.pricing-billing-toggle__content {
		grid-row: 1 / -1;
		justify-self: stretch;
	}
	@container billing-period (width < 18rem) {
		.pricing-billing-toggle__track[data-count='2'][data-notes] {
			width: 100%;
			row-gap: 4px;
		}
		.pricing-billing-toggle__track[data-count='2'][data-notes] .pricing-billing-toggle__content {
			display: grid;
			grid-template-rows: subgrid;
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
			justify-items: center;
		}
	}
	@container billing-period (width < 40rem) {
		.pricing-billing-toggle__track[data-count='3'][data-notes] {
			width: 100%;
			row-gap: 4px;
		}
		.pricing-billing-toggle__track[data-count='3'][data-notes] .pricing-billing-toggle__content {
			display: grid;
			grid-template-rows: subgrid;
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
			justify-items: center;
		}
	}
	@container billing-period (width < 48rem) {
		.pricing-billing-toggle__track[data-count='4'][data-notes] {
			width: 100%;
			row-gap: 4px;
		}
		.pricing-billing-toggle__track[data-count='4'][data-notes] .pricing-billing-toggle__content {
			display: grid;
			grid-template-rows: subgrid;
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
			justify-items: center;
		}
	}

	.pricing-billing-toggle__segment {
		cursor: pointer;
		color: var(--_muted);
		transition-property: color, background-color;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}
	.pricing-billing-toggle__segment:has(:checked) {
		color: var(--_on-accent);
	}
	/* Hover only on a segment a click would change. */
	@media (hover: hover) {
		.pricing-billing-toggle__segment:hover:not(:has(:checked, :disabled)) {
			color: var(--_ink);
			background-color: color-mix(in oklab, var(--_ink) 5%, transparent);
		}
	}
	.pricing-billing-toggle__segment:has(:disabled) {
		cursor: not-allowed;
		opacity: 0.5;
	}
	.pricing-billing-toggle__segment:has(:focus-visible) {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
	}

	.pricing-billing-toggle__content {
		transition: scale 80ms var(--_ease);
	}
	.pricing-billing-toggle__segment:active:not(:has(:checked, :disabled)) {
		background-color: color-mix(in oklab, var(--_ink) 9%, transparent);
		transition-duration: 80ms;
	}
	.pricing-billing-toggle__segment:active:not(:has(:disabled)) .pricing-billing-toggle__content {
		scale: 0.97;
	}

	/* The note's ring follows the segment's text, so it reads on the track and on the thumb. */
	.pricing-billing-toggle__note {
		box-shadow: inset 0 0 0 1px color-mix(in oklab, currentColor 35%, transparent);
	}

	/* Forced colours drop fills and shadows: outline the track and paint the thumb as Highlight. */
	@media (forced-colors: active) {
		.pricing-billing-toggle__track {
			outline: 1px solid CanvasText;
		}
		.pricing-billing-toggle__thumb {
			forced-color-adjust: none;
			background-color: Highlight;
		}
		.pricing-billing-toggle__segment:has(:checked) {
			forced-color-adjust: none;
			color: HighlightText;
		}
		.pricing-billing-toggle__segment:has(:disabled) {
			color: GrayText;
		}
		.pricing-billing-toggle__segment:has(:focus-visible) {
			outline-color: CanvasText;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.pricing-billing-toggle__thumb {
			transition: none;
		}
		.pricing-billing-toggle__segment:active:not(:has(:disabled)) .pricing-billing-toggle__content {
			scale: 1;
		}
	}
</style>
