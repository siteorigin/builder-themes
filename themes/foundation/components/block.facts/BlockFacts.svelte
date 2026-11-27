<script>
	import { has } from "../runtime/util.js";
	import SoLink from "../runtime/Link.svelte";

	let {
		heading = "A consultation at a glance",
		headingLevel = "h3",
		items = [{"id":"item-1","label":"Fee","value":"$350, fixed","link":null},{"id":"item-2","label":"Time in your home","value":"Two hours","link":null},{"id":"item-3","label":"What you receive","value":"A written summary and budget guidance, within the week","link":null},{"id":"item-4","label":"Studio hours","value":"Monday to Friday, 9am – 5pm","link":null}],
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<div class={["so-foundation-block-facts__root", so_o?.["root"], `so-foundation-block-facts--tone-${variant_tone}`, `so-foundation-block-facts--layout-${variant_layout}`, className]} id={so_id}>
	{#if has(heading)}
		{#if headingLevel === "h1"}
			<h1 class={["so-foundation-block-facts__heading", so_o?.["heading"]]}>{heading}</h1>
		{:else if headingLevel === "h2"}
			<h2 class={["so-foundation-block-facts__heading", so_o?.["heading"]]}>{heading}</h2>
		{:else if headingLevel === "h4"}
			<h4 class={["so-foundation-block-facts__heading", so_o?.["heading"]]}>{heading}</h4>
		{:else if headingLevel === "h5"}
			<h5 class={["so-foundation-block-facts__heading", so_o?.["heading"]]}>{heading}</h5>
		{:else if headingLevel === "h6"}
			<h6 class={["so-foundation-block-facts__heading", so_o?.["heading"]]}>{heading}</h6>
		{:else}
			<h3 class={["so-foundation-block-facts__heading", so_o?.["heading"]]}>{heading}</h3>
		{/if}
	{/if}
	{#if has(items)}
		<dl class={["so-foundation-block-facts__list", `so-foundation-block-facts--layout-${variant_layout}`]}>
			{#each items ?? [] as item (item.id)}
				<div class={["so-foundation-block-facts__row", so_o?.["row"], so_oi?.[item.id]?.["row"], `so-foundation-block-facts--layout-${variant_layout}`]}>
					<dt class={["so-foundation-block-facts__label", so_o?.["label"], so_oi?.[item.id]?.["label"], `so-foundation-block-facts--tone-${variant_tone}`]}>{item.label}</dt>
					<dd class={["so-foundation-block-facts__value-cell"]}>
						{#if !has(item.link)}
							{#if has(item.value)}
								<span class={["so-foundation-block-facts__value", so_o?.["value"], so_oi?.[item.id]?.["value"]]}>{item.value}</span>
							{/if}
						{/if}
						{#if has(item.value)}
							{#if has(item.link)}
								<span class={["so-foundation-block-facts__value-link-wrap"]}>
									{#if has(item.link)}
										<SoLink link={item.link} appearance={"link"} class={["so-foundation-block-facts__value-link"]}>{item.value}</SoLink>
									{/if}
								</span>
							{/if}
						{/if}
						{#if !has(item.value)}
							<span class={["so-foundation-block-facts__empty", `so-foundation-block-facts--tone-${variant_tone}`]}>{"—"}</span>
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>

<style>
	:global(.so-foundation-block-facts__empty) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-block-facts__heading) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-width: 32em;
		text-wrap: balance;
	}
	:global(.so-foundation-block-facts__label) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		min-width: 0;
	}
	:global(.so-foundation-block-facts__list) {
		gap: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-block-facts__root) {
		gap: var(--so-space-md);
		background: var(--so-color-surface);
		border: var(--so-border-default);
		color: var(--so-color-text);
		container-type: inline-size;
		flex-grow: 1;
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		border-radius: var(--so-radius-lg);
		width: 100%;
	}
	:global(.so-foundation-block-facts__row) {
		gap: var(--so-space-2xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-sm);
	}
	:global(.so-foundation-block-facts__value) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		min-width: 0;
		font-variant-numeric: tabular-nums;
		white-space: pre-line;
	}
	:global(.so-foundation-block-facts__value-cell) {
		max-width: 30em;
		min-width: 0;
	}
	:global(.so-foundation-block-facts__value-link) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		min-width: 0;
		padding-block: var(--so-space-sm);
		text-align: start;
		font-variant-numeric: tabular-nums;
		white-space: pre-line;
	}
	:global(.so-foundation-block-facts--tone-inverse.so-foundation-block-facts__empty) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-facts--tone-inverse.so-foundation-block-facts__label) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-facts--tone-inverse.so-foundation-block-facts__root) {
		background: var(--so-color-inverse);
		border: 0;
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-block-facts--tone-muted.so-foundation-block-facts__root) {
		background: var(--so-color-surface-alt);
		border: 0;
	}
	:global(.so-foundation-block-facts--layout-grid.so-foundation-block-facts__list) {
		border-block-end: 0;
		column-gap: var(--so-space-xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-block-facts--layout-grid.so-foundation-block-facts__row) {
		gap: var(--so-space-2xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-block-facts--layout-stacked.so-foundation-block-facts__row) {
		gap: var(--so-space-2xs);
		display: flex;
		flex-direction: column;
	}
	@container (min-width: 480px) and (width < 720px) {
		:global(.so-foundation-block-facts__row) {
			column-gap: var(--so-space-lg);
			grid-template-columns: 10rem minmax(0, 1fr);
			display: grid;
			row-gap: 0;
		}
		:global(.so-foundation-block-facts--layout-grid.so-foundation-block-facts__list) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-block-facts--layout-grid.so-foundation-block-facts__row) {
			grid-template-columns: minmax(0, 1fr);
			display: grid;
			row-gap: var(--so-space-2xs);
			grid-row: span 2;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-block-facts--layout-stacked.so-foundation-block-facts__row) {
			display: flex;
			flex-direction: column;
			row-gap: var(--so-space-2xs);
		}
	}
	@container (min-width: 720px) {
		:global(.so-foundation-block-facts__row) {
			column-gap: var(--so-space-lg);
			grid-template-columns: 10rem minmax(0, 1fr);
			display: grid;
			row-gap: 0;
		}
		:global(.so-foundation-block-facts--layout-grid.so-foundation-block-facts__list) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:global(.so-foundation-block-facts--layout-grid.so-foundation-block-facts__row) {
			grid-template-columns: minmax(0, 1fr);
			display: grid;
			row-gap: var(--so-space-2xs);
			grid-row: span 2;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-block-facts--layout-stacked.so-foundation-block-facts__row) {
			display: flex;
			flex-direction: column;
			row-gap: var(--so-space-2xs);
		}
	}
</style>
