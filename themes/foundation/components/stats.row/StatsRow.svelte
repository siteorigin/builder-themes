<script>
	import { has } from "../runtime/util.js";

	let {
		eyebrow = "The studio in numbers",
		heading = "A small studio with a long record",
		headingLevel = "h2",
		items = [{"id":"item-1","value":"15","unit":"years","label":"In practice","context":"Since the studio opened in 2011"},{"id":"item-2","value":"2","unit":"hours","label":"First site visit","context":"At a fixed fee, before any design work"},{"id":"item-3","value":"6–10","unit":"weeks","label":"Design phase","context":"First meeting to final drawings, typically"},{"id":"item-4","value":"2","unit":"years","label":"Workmanship guarantee","context":"On every build we manage"}],
		lead = "",
		note = "Typical figures, not promises: your schedule and fee are agreed in writing before work begins.",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-stats-row__root", so_o?.["root"], `so-foundation-stats-row--tone-${variant_tone}`, `so-foundation-stats-row--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-stats-row__inner", `so-foundation-stats-row--layout-${variant_layout}`]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-stats-row__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-stats-row__eyebrow", `so-foundation-stats-row--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-stats-row__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-stats-row__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-stats-row__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-stats-row__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-stats-row__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-stats-row__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-stats-row__lead", `so-foundation-stats-row--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<div class={["so-foundation-stats-row__body"]}>
			<dl class={["so-foundation-stats-row__grid", so_o?.["grid"], `so-foundation-stats-row--layout-${variant_layout}`]}>
				{#each items ?? [] as item (item.id)}
					<div class={["so-foundation-stats-row__figure"]}>
						<dt class={["so-foundation-stats-row__label", so_o?.["label"], so_oi?.[item.id]?.["label"]]}>{item.label}</dt>
						<dd class={["so-foundation-stats-row__value-row"]}>
							<span class={["so-foundation-stats-row__value", so_o?.["value"], so_oi?.[item.id]?.["value"]]}>{item.value}</span>
							{#if has(item.unit)}
								<span class={["so-foundation-stats-row__unit"]}>{item.unit}</span>
							{/if}
						</dd>
						{#if has(item.context)}
							<dd class={["so-foundation-stats-row__context", `so-foundation-stats-row--tone-${variant_tone}`]}>{item.context}</dd>
						{/if}
					</div>
				{/each}
			</dl>
			{#if has(note)}
				<p class={["so-foundation-stats-row__note", `so-foundation-stats-row--tone-${variant_tone}`]}>{note}</p>
			{/if}
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-stats-row__body) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		min-width: 0px;
	}
	:global(.so-foundation-stats-row__context) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
	}
	:global(.so-foundation-stats-row__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-stats-row__figure) {
		align-items: start;
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		margin-block-end: var(--so-space-2xl);
		min-width: 0px;
		padding-block-start: var(--so-space-lg);
		row-gap: 0;
		grid-template-rows: subgrid;
		grid-row: span 3;
	}
	:global(.so-foundation-stats-row__grid) {
		column-gap: var(--so-space-lg);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		margin-block-end: calc(-1 * var(--so-space-2xl));
	}
	:global(.so-foundation-stats-row__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-stats-row__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-stats-row__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-stats-row__label) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		margin-block-start: var(--so-space-md);
	}
	:global(.so-foundation-stats-row__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
	}
	:global(.so-foundation-stats-row__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		max-width: 40em;
	}
	:global(.so-foundation-stats-row__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-stats-row__unit) {
		font-size: 0.5em;
		white-space: nowrap;
	}
	:global(.so-foundation-stats-row__value) {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-stats-row__value-row) {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		align-items: baseline;
		column-gap: var(--so-space-xs);
		display: flex;
		flex-direction: row;
		order: -1;
		flex-wrap: wrap;
	}
	:global(.so-foundation-stats-row--tone-inverse.so-foundation-stats-row__context) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-stats-row--tone-inverse.so-foundation-stats-row__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-stats-row--tone-inverse.so-foundation-stats-row__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-stats-row--tone-inverse.so-foundation-stats-row__note) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-stats-row--tone-inverse.so-foundation-stats-row__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-stats-row--tone-muted.so-foundation-stats-row__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-stats-row__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-stats-row--layout-three-columns.so-foundation-stats-row__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-stats-row__grid) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:global(.so-foundation-stats-row__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-stats-row--layout-split.so-foundation-stats-row__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-stats-row--layout-split.so-foundation-stats-row__inner) {
			align-items: start;
			column-gap: var(--so-space-3xl);
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			display: grid;
		}
		:global(.so-foundation-stats-row--layout-three-columns.so-foundation-stats-row__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
