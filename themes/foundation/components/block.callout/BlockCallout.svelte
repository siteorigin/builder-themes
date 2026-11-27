<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		actionLabel = "Book a call",
		actionLink = null,
		eyebrow = "",
		heading = "Free first consultation",
		headingLevel = "h3",
		icon = "calendar",
		text = "Tell us about the rooms you have in mind and we will suggest a sensible next step, with no obligation.",
		variant_tone = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<div class={["so-foundation-block-callout__root", so_o?.["root"], `so-foundation-block-callout--tone-${variant_tone}`, className]} id={so_id}>
	{#if has(eyebrow)}
		<p class={["so-foundation-block-callout__eyebrow", `so-foundation-block-callout--tone-${variant_tone}`]}>{eyebrow}</p>
	{/if}
	<div class={["so-foundation-block-callout__gutter", so_o?.["icon"], `so-foundation-block-callout--tone-${variant_tone}`]}>
		{#if has(icon)}
			<div class={["so-foundation-block-callout__icon-line"]}>
				<SoIcon name={icon} class={["so-foundation-block-callout__icon"]} />
			</div>
		{/if}
		<div class={["so-foundation-block-callout__rail"]}></div>
	</div>
	{#if has(heading) || has(text) || has(actionLabel)}
		<div class={["so-foundation-block-callout__content"]}>
			{#if has(heading)}
				{#if headingLevel === "h1"}
					<h1 class={["so-foundation-block-callout__heading", so_o?.["heading"]]}>{heading}</h1>
				{:else if headingLevel === "h2"}
					<h2 class={["so-foundation-block-callout__heading", so_o?.["heading"]]}>{heading}</h2>
				{:else if headingLevel === "h4"}
					<h4 class={["so-foundation-block-callout__heading", so_o?.["heading"]]}>{heading}</h4>
				{:else if headingLevel === "h5"}
					<h5 class={["so-foundation-block-callout__heading", so_o?.["heading"]]}>{heading}</h5>
				{:else if headingLevel === "h6"}
					<h6 class={["so-foundation-block-callout__heading", so_o?.["heading"]]}>{heading}</h6>
				{:else}
					<h3 class={["so-foundation-block-callout__heading", so_o?.["heading"]]}>{heading}</h3>
				{/if}
			{/if}
			{#if has(text)}
				<p class={["so-foundation-block-callout__text", so_o?.["text"], `so-foundation-block-callout--tone-${variant_tone}`]}>{text}</p>
			{/if}
			{#if has(actionLabel)}
				<SoLink link={actionLink} appearance={"primary"} class={["so-foundation-block-callout__action", so_o?.["action"]]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
</div>

<style>
	:global(.so-foundation-block-callout__action) {
		margin-block-start: var(--so-space-md);
	}
	:global(.so-foundation-block-callout__content) {
		gap: var(--so-space-xs);
		align-items: start;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:global(.so-foundation-block-callout__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		grid-column: 2;
	}
	:global(.so-foundation-block-callout__gutter) {
		gap: var(--so-space-2xs);
		align-items: center;
		color: var(--so-color-brand);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-block-callout__heading) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-block-callout__icon-line) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		align-items: center;
		flex-shrink: 0;
		justify-content: center;
		display: flex;
		flex-direction: row;
		height: 1lh;
	}
	:global(.so-foundation-block-callout__rail) {
		background: color-mix(in srgb, currentColor 18%, transparent);
		flex-grow: 1;
		margin-block-end: var(--so-space-2xs);
		border-radius: var(--so-radius-pill);
		width: 1px;
	}
	:global(.so-foundation-block-callout__root) {
		gap: var(--so-space-md);
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
		border: 0;
		color: var(--so-color-text);
		column-gap: var(--so-space-sm);
		container-type: inline-size;
		display: grid;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		row-gap: var(--so-space-xs);
		width: 100%;
	}
	:global(.so-foundation-block-callout__text) {
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:global(.so-foundation-block-callout--tone-inverse.so-foundation-block-callout__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-block-callout--tone-inverse.so-foundation-block-callout__gutter) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-block-callout--tone-inverse.so-foundation-block-callout__root) {
		background: var(--so-color-inverse);
		border: 0;
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-block-callout--tone-inverse.so-foundation-block-callout__text) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-callout--tone-muted.so-foundation-block-callout__root) {
		background: var(--so-color-surface-alt);
		border: 0;
	}
	@media (min-width: 768px) {
		:global(.so-foundation-block-callout__root) {
			grid-template-columns: auto minmax(0, 1fr);
		}
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-block-callout__root) {
			grid-template-columns: auto minmax(0, 1fr);
		}
	}
	@container (width < 480px) {
		:global(.so-foundation-block-callout__action) {
			width: 100%;
		}
	}
</style>
