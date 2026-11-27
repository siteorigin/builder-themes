<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		badge = "Fixed fee",
		description = "We measure every room, photograph what is there and talk through how you use the space, then send a written summary within the week.",
		headingLevel = "h3",
		icon = "ruler",
		image = {"src":null,"alt":""},
		link = null,
		linkLabel = "What the visit covers",
		title = "Two-hour site visit",
		variant_tone = "default",
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<div class={["so-foundation-block-feature__root", so_o?.["root"], `so-foundation-block-feature--tone-${variant_tone}`, className]} id={so_id}>
	{#if has(image)}
		<div class={["so-foundation-block-feature__media"]}>
			<SoImage image={image} eager={so_eager} fallbackAlt={""} class={["so-foundation-block-feature__image", so_o?.["image"]]} />
		</div>
	{/if}
	{#if !has(image)}
		{#if has(icon)}
			<SoIcon name={icon} class={["so-foundation-block-feature__icon", so_o?.["icon"]]} />
		{/if}
	{/if}
	{#if has(title) || has(badge)}
		<div class={["so-foundation-block-feature__title-row"]}>
			{#if has(title)}
				{#if headingLevel === "h1"}
					<h1 class={["so-foundation-block-feature__title", so_o?.["title"]]}>{title}</h1>
				{:else if headingLevel === "h2"}
					<h2 class={["so-foundation-block-feature__title", so_o?.["title"]]}>{title}</h2>
				{:else if headingLevel === "h4"}
					<h4 class={["so-foundation-block-feature__title", so_o?.["title"]]}>{title}</h4>
				{:else if headingLevel === "h5"}
					<h5 class={["so-foundation-block-feature__title", so_o?.["title"]]}>{title}</h5>
				{:else if headingLevel === "h6"}
					<h6 class={["so-foundation-block-feature__title", so_o?.["title"]]}>{title}</h6>
				{:else}
					<h3 class={["so-foundation-block-feature__title", so_o?.["title"]]}>{title}</h3>
				{/if}
			{/if}
			{#if has(badge)}
				<p class={["so-foundation-block-feature__badge-line"]}>
					<span class={["so-foundation-block-feature__badge", so_o?.["badge"], `so-foundation-block-feature--tone-${variant_tone}`]}>{badge}</span>
				</p>
			{/if}
		</div>
	{/if}
	{#if has(description)}
		<p class={["so-foundation-block-feature__description", so_o?.["description"], `so-foundation-block-feature--tone-${variant_tone}`]}>{description}</p>
	{/if}
	{#if has(link)}
		{#if has(linkLabel)}
			<div class={["so-foundation-block-feature__foot"]}>
				{#if has(linkLabel)}
					<SoLink link={link} appearance={"text"} class={["so-foundation-block-feature__link", so_o?.["link"]]}>{linkLabel}</SoLink>
				{/if}
			</div>
		{/if}
	{/if}
</div>

<style>
	:global(.so-foundation-block-feature__badge) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
		color: var(--so-color-brand);
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-pill);
	}
	:global(.so-foundation-block-feature__badge-line) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		align-items: center;
		flex-shrink: 0;
		display: flex;
		flex-direction: row;
		height: 1lh;
	}
	:global(.so-foundation-block-feature__description) {
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:global(.so-foundation-block-feature__foot) {
		margin-block-start: auto;
		padding-block-start: var(--so-space-sm);
	}
	:global(.so-foundation-block-feature__icon) {
		height: 24px;
		margin-block-end: var(--so-space-2xs);
		width: 24px;
	}
	:global(.so-foundation-block-feature__image) {
		aspect-ratio: 3/2;
		object-fit: cover;
		width: 100%;
	}
	:global(.so-foundation-block-feature__link) {
		justify-content: start;
		margin-block-end: calc(-1 * var(--so-space-sm));
		margin-block-start: calc(-1 * var(--so-space-sm));
		min-height: 44px;
		padding-block: var(--so-space-sm);
		padding-inline: 0;
		text-align: start;
		align-items: last baseline;
	}
	:global(.so-foundation-block-feature__media) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 9%, transparent);
		container-type: inline-size;
		margin-block-end: var(--so-space-sm);
		margin-block-start: calc(var(--so-space-xs) - var(--so-space-lg));
		margin-inline-end: calc(var(--so-space-xs) - var(--so-space-lg));
		margin-inline-start: calc(var(--so-space-xs) - var(--so-space-lg));
		overflow: clip;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-block-feature__root) {
		gap: var(--so-space-sm);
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
	:global(.so-foundation-block-feature__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		min-width: 0;
	}
	:global(.so-foundation-block-feature__title-row) {
		align-items: start;
		column-gap: var(--so-space-sm);
		justify-content: start;
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-xs);
		flex-wrap: wrap;
	}
	:global(.so-foundation-block-feature--tone-inverse.so-foundation-block-feature__badge) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-block-feature--tone-inverse.so-foundation-block-feature__description) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-feature--tone-inverse.so-foundation-block-feature__root) {
		background: var(--so-color-inverse);
		border: 0;
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-block-feature--tone-muted.so-foundation-block-feature__root) {
		background: var(--so-color-surface-alt);
		border: 0;
	}
	@container (min-width: 720px) {
		:global(.so-foundation-block-feature__image) {
			aspect-ratio: 21/9;
		}
	}
</style>
