<script>
	import { has } from "../runtime/util.js";

	let {
		footnote = "For most projects. We agree your schedule with you at the start.",
		label = "First meeting to final drawings",
		unit = "weeks",
		value = "6–10",
		variant_tone = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<div class={["so-foundation-block-stat__root", so_o?.["root"], `so-foundation-block-stat--tone-${variant_tone}`, className]} id={so_id}>
	<dl class={["so-foundation-block-stat__figure"]}>
		<dt class={["so-foundation-block-stat__label", so_o?.["label"], `so-foundation-block-stat--tone-${variant_tone}`]}>{label}</dt>
		<dd class={["so-foundation-block-stat__figure-value"]}>
			<span class={["so-foundation-block-stat__value", so_o?.["value"]]}>{value}</span>
			{#if has(unit)}
				<span class={["so-foundation-block-stat__unit", so_o?.["unit"], `so-foundation-block-stat--tone-${variant_tone}`]}>{unit}</span>
			{/if}
		</dd>
	</dl>
	{#if has(footnote)}
		<p class={["so-foundation-block-stat__footnote", so_o?.["footnote"], `so-foundation-block-stat--tone-${variant_tone}`]}>{footnote}</p>
	{/if}
</div>

<style>
	:global(.so-foundation-block-stat__figure) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-block-stat__figure-value) {
		align-items: baseline;
		column-gap: var(--so-space-xs);
		display: flex;
		flex-direction: row;
		order: -1;
		flex-wrap: wrap;
	}
	:global(.so-foundation-block-stat__footnote) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: auto;
		max-width: 34em;
	}
	:global(.so-foundation-block-stat__label) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		max-width: 28em;
		text-wrap: pretty;
	}
	:global(.so-foundation-block-stat__root) {
		gap: var(--so-space-lg);
		background: var(--so-color-surface);
		border: var(--so-border-default);
		color: var(--so-color-text);
		flex-grow: 1;
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		border-radius: var(--so-radius-lg);
		width: 100%;
	}
	:global(.so-foundation-block-stat__unit) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-block-stat__value) {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-block-stat--tone-inverse.so-foundation-block-stat__footnote) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-stat--tone-inverse.so-foundation-block-stat__label) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-stat--tone-inverse.so-foundation-block-stat__root) {
		background: var(--so-color-inverse);
		border: 0;
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-block-stat--tone-inverse.so-foundation-block-stat__unit) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-stat--tone-muted.so-foundation-block-stat__root) {
		background: var(--so-color-surface-alt);
		border: 0;
	}
</style>
