<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		files = [{"id":"item-1","title":"Fees and stages, 2026","format":"PDF","size":"180 KB","description":"What each stage costs, what it includes and when it is invoiced.","file":null},{"id":"item-2","title":"Room-by-room brief","format":"DOCX","size":"64 KB","description":"Fill it in before the visit, or bring it with you.","file":null},{"id":"item-3","title":"A sample set of drawings","format":"PDF","size":"2.4 MB","description":"","file":null}],
		heading = "Before your first visit",
		headingLevel = "h3",
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<div class={["so-foundation-block-download__root", so_o?.["root"], `so-foundation-block-download--tone-${variant_tone}`, className]} id={so_id}>
	{#if has(heading)}
		{#if headingLevel === "h1"}
			<h1 class={["so-foundation-block-download__heading", so_o?.["heading"]]}>{heading}</h1>
		{:else if headingLevel === "h2"}
			<h2 class={["so-foundation-block-download__heading", so_o?.["heading"]]}>{heading}</h2>
		{:else if headingLevel === "h4"}
			<h4 class={["so-foundation-block-download__heading", so_o?.["heading"]]}>{heading}</h4>
		{:else if headingLevel === "h5"}
			<h5 class={["so-foundation-block-download__heading", so_o?.["heading"]]}>{heading}</h5>
		{:else if headingLevel === "h6"}
			<h6 class={["so-foundation-block-download__heading", so_o?.["heading"]]}>{heading}</h6>
		{:else}
			<h3 class={["so-foundation-block-download__heading", so_o?.["heading"]]}>{heading}</h3>
		{/if}
	{/if}
	{#if has(files)}
		<ul class={["so-foundation-block-download__list", so_o?.["list"]]}>
			{#each files ?? [] as item (item.id)}
				<li class={["so-foundation-block-download__file-item"]}>
					<SoLink link={item.file} card={"div"} class={["so-foundation-block-download__row", "so-group"]}>
						<div class={["so-foundation-block-download__tile", so_o?.["tile"], so_oi?.[item.id]?.["tile"]]}>
							{#if has(item.format)}
								<span class={["so-foundation-block-download__format", `so-foundation-block-download--tone-${variant_tone}`]}>{item.format}</span>
							{/if}
							{#if !has(item.format)}
								<span class={["so-foundation-block-download__tile-lines"]}>
									<span class={["so-foundation-block-download__tile-line-1"]}></span>
									<span class={["so-foundation-block-download__tile-line-2"]}></span>
									<span class={["so-foundation-block-download__tile-line-3"]}></span>
								</span>
							{/if}
						</div>
						<div class={["so-foundation-block-download__file-text"]}>
							<p class={["so-foundation-block-download__file-title", so_o?.["title"], so_oi?.[item.id]?.["title"], `so-foundation-block-download--tone-${variant_tone}`]}>{item.title}</p>
							{#if has(item.size)}
								<p class={["so-foundation-block-download__file-size", `so-foundation-block-download--tone-${variant_tone}`]}>{item.size}</p>
							{/if}
							{#if has(item.description)}
								<p class={["so-foundation-block-download__file-description", `so-foundation-block-download--tone-${variant_tone}`]}>{item.description}</p>
							{/if}
						</div>
						{#if has(item.file)}
							<div class={["so-foundation-block-download__glyph-line"]}>
								<SoIcon name={"arrow-right"} class={["so-foundation-block-download__glyph", `so-foundation-block-download--tone-${variant_tone}`]} />
							</div>
						{/if}
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	:global(.so-foundation-block-download__file-description) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-2xs);
		max-width: 30em;
	}
	:global(.so-foundation-block-download__file-size) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-block-download__file-text) {
		gap: 0;
		flex-grow: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:global(:where(.so-foundation-block-download__file-title)) {
		transition-duration: 200ms;
	}
	:global(.so-foundation-block-download__file-title) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-weight: 600;
		transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
	}
	:global(.so-foundation-block-download__format) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(:where(.so-foundation-block-download__glyph)) {
		transition-duration: 200ms;
	}
	:global(.so-foundation-block-download__glyph) {
		color: var(--so-color-muted);
		height: 20px;
		rotate: 90deg;
		transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
		transition-duration: 150ms;
		transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
		width: 20px;
	}
	:global(.so-foundation-block-download__glyph-line) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		align-items: center;
		flex-shrink: 0;
		display: flex;
		flex-direction: row;
		height: 1lh;
	}
	:global(.so-foundation-block-download__heading) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-block-download__list) {
		column-gap: var(--so-space-xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		row-gap: var(--so-space-xs);
	}
	:global(.so-foundation-block-download__root) {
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
	:global(.so-foundation-block-download__row) {
		gap: var(--so-space-md);
		align-items: start;
		display: flex;
		flex-direction: row;
		max-width: 36rem;
		min-height: 44px;
		padding-block: var(--so-space-xs);
	}
	:global(.so-foundation-block-download__tile) {
		align-items: center;
		background: color-mix(in srgb, currentColor 3%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		flex-shrink: 0;
		height: 52px;
		justify-content: end;
		display: flex;
		flex-direction: column;
		padding-block-end: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		width: 44px;
	}
	:global(.so-foundation-block-download__tile-line-1) {
		background: color-mix(in srgb, currentColor 22%, transparent);
		height: 1px;
		width: 100%;
	}
	:global(.so-foundation-block-download__tile-line-2) {
		background: color-mix(in srgb, currentColor 22%, transparent);
		height: 1px;
		width: 100%;
	}
	:global(.so-foundation-block-download__tile-line-3) {
		background: color-mix(in srgb, currentColor 22%, transparent);
		height: 1px;
		width: 60%;
	}
	:global(.so-foundation-block-download__tile-lines) {
		gap: var(--so-space-2xs);
		align-items: start;
		display: flex;
		flex-direction: column;
		margin-block-end: var(--so-space-2xs);
		width: 24px;
	}
	:global(.so-foundation-block-download--tone-inverse.so-foundation-block-download__file-description) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-download--tone-inverse.so-foundation-block-download__file-size) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-download--tone-inverse.so-foundation-block-download__format) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-block-download--tone-inverse.so-foundation-block-download__glyph) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-download--tone-inverse.so-foundation-block-download__root) {
		background: var(--so-color-inverse);
		border: 1px solid transparent;
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-block-download--tone-muted.so-foundation-block-download__root) {
		background: var(--so-color-surface-alt);
		border: 1px solid transparent;
	}
	@container (width < 480px) {
		:global(.so-foundation-block-download__row) {
			gap: var(--so-space-sm);
		}
	}
	@container (min-width: 720px) {
		:global(.so-foundation-block-download__list) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (hover: hover) {
		:global(:where(.so-group:is(:hover, .so-action:hover > *)) .so-foundation-block-download__file-title:not(:where(.so-group:is(:hover, .so-action:hover > *) .so-group:not(:hover, .so-action:hover > *) *))) {
			color: var(--so-color-brand);
		}
		:global(:where(.so-group:is(:hover, .so-action:hover > *)) .so-foundation-block-download__glyph:not(:where(.so-group:is(:hover, .so-action:hover > *) .so-group:not(:hover, .so-action:hover > *) *))) {
			color: var(--so-color-brand);
		}
		:global(:where(.so-group:is(:hover, .so-action:hover > *)) .so-foundation-block-download--tone-inverse.so-foundation-block-download__file-title:not(:where(.so-group:is(:hover, .so-action:hover > *) .so-group:not(:hover, .so-action:hover > *) *))) {
			color: var(--so-color-accent);
		}
		:global(:where(.so-group:is(:hover, .so-action:hover > *)) .so-foundation-block-download--tone-inverse.so-foundation-block-download__glyph:not(:where(.so-group:is(:hover, .so-action:hover > *) .so-group:not(:hover, .so-action:hover > *) *))) {
			color: var(--so-color-accent);
		}
	}
	:global(:where(.so-group:is(:focus-within, .so-action:focus-within > *)) .so-foundation-block-download__file-title:not(:where(.so-group:is(:focus-within, .so-action:focus-within > *) .so-group:not(:focus-within, .so-action:focus-within > *) *))) {
		color: var(--so-color-brand);
	}
	:global(:where(.so-group:is(:focus-within, .so-action:focus-within > *)) .so-foundation-block-download__glyph:not(:where(.so-group:is(:focus-within, .so-action:focus-within > *) .so-group:not(:focus-within, .so-action:focus-within > *) *))) {
		color: var(--so-color-brand);
	}
	:global(:where(.so-group:is(:focus-within, .so-action:focus-within > *)) .so-foundation-block-download--tone-inverse.so-foundation-block-download__file-title:not(:where(.so-group:is(:focus-within, .so-action:focus-within > *) .so-group:not(:focus-within, .so-action:focus-within > *) *))) {
		color: var(--so-color-accent);
	}
	:global(:where(.so-group:is(:focus-within, .so-action:focus-within > *)) .so-foundation-block-download--tone-inverse.so-foundation-block-download__glyph:not(:where(.so-group:is(:focus-within, .so-action:focus-within > *) .so-group:not(:focus-within, .so-action:focus-within > *) *))) {
		color: var(--so-color-accent);
	}
	@media (prefers-reduced-motion: reduce) {
		:global(:where(.so-foundation-block-download__file-title)) {
			transition-duration: 0.01ms !important;
			transition-delay: 0s !important;
		}
		:global(:where(.so-foundation-block-download__glyph)) {
			transition-duration: 0.01ms !important;
			transition-delay: 0s !important;
		}
	}
</style>
