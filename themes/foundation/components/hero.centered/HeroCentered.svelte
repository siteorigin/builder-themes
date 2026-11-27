<script>
	import { has } from "../runtime/util.js";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "Interior design studio",
		heading = "Designed for living in, not just for photographs",
		headingLevel = "h1",
		lead = "We plan homes and small workplaces around the way you use them, with fixed fees and drawings your builder can price.",
		note = "The first consultation is free, at the studio or on site.",
		primaryLabel = "Book a consultation",
		primaryLink = null,
		secondaryLabel = "See recent projects",
		secondaryLink = null,
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-hero-centered__root", so_o?.["root"], `so-foundation-hero-centered--tone-${variant_tone}`, `so-foundation-hero-centered--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-hero-centered__inner", so_o?.["container"]]}>
		{#if has(eyebrow) || has(heading) || has(lead) || (has(primaryLabel) || has(secondaryLabel)) || has(note)}
			<div class={["so-foundation-hero-centered__content", `so-foundation-hero-centered--layout-${variant_layout}`]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-hero-centered__eyebrow", so_o?.["eyebrow"], `so-foundation-hero-centered--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h2"}
						<h2 class={["so-foundation-hero-centered__heading", so_o?.["heading"]]}>{heading}</h2>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-hero-centered__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-hero-centered__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-hero-centered__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-hero-centered__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h1 class={["so-foundation-hero-centered__heading", so_o?.["heading"]]}>{heading}</h1>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-hero-centered__lead", so_o?.["lead"], `so-foundation-hero-centered--tone-${variant_tone}`]}>{lead}</p>
				{/if}
				{#if has(primaryLabel) || has(secondaryLabel)}
					<div class={["so-foundation-hero-centered__actions", so_o?.["actions"], `so-foundation-hero-centered--layout-${variant_layout}`]}>
						{#if has(primaryLabel)}
							<SoLink link={primaryLink} appearance={"primary"} class={["so-foundation-hero-centered__primary"]}>{primaryLabel}</SoLink>
						{/if}
						{#if has(secondaryLabel)}
							<SoLink link={secondaryLink} appearance={"secondary"} class={["so-foundation-hero-centered__secondary"]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}
					<p class={["so-foundation-hero-centered__note", so_o?.["note"], `so-foundation-hero-centered--tone-${variant_tone}`]}>{note}</p>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-hero-centered__actions) {
		gap: var(--so-space-sm);
		align-items: stretch;
		display: flex;
		flex-direction: column;
		margin-block-start: var(--so-space-xl);
		width: 100%;
	}
	:global(.so-foundation-hero-centered__content) {
		gap: var(--so-space-xs);
		align-items: center;
		display: flex;
		flex-direction: column;
		text-align: center;
	}
	:global(.so-foundation-hero-centered__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-hero-centered__heading) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		max-width: 15em;
	}
	:global(.so-foundation-hero-centered__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-hero-centered__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 32em;
	}
	:global(.so-foundation-hero-centered__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-md);
		max-width: 34em;
	}
	:global(.so-foundation-hero-centered__primary) {
		width: 100%;
	}
	:global(.so-foundation-hero-centered__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: clamp(5rem, 3.5rem + 7vw, 10rem);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-hero-centered__secondary) {
		width: 100%;
	}
	:global(.so-foundation-hero-centered--tone-brand.so-foundation-hero-centered__eyebrow) {
		color: var(--so-color-on-brand);
	}
	:global(.so-foundation-hero-centered--tone-brand.so-foundation-hero-centered__lead) {
		color: var(--so-color-on-brand);
	}
	:global(.so-foundation-hero-centered--tone-brand.so-foundation-hero-centered__note) {
		color: var(--so-color-on-brand);
	}
	:global(.so-foundation-hero-centered--tone-brand.so-foundation-hero-centered__root) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:global(.so-foundation-hero-centered--tone-inverse.so-foundation-hero-centered__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-hero-centered--tone-inverse.so-foundation-hero-centered__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-hero-centered--tone-inverse.so-foundation-hero-centered__note) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-hero-centered--tone-inverse.so-foundation-hero-centered__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-hero-centered--tone-muted.so-foundation-hero-centered__root) {
		background: var(--so-color-surface-alt);
	}
	:global(.so-foundation-hero-centered--layout-start.so-foundation-hero-centered__content) {
		align-items: start;
		text-align: start;
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-hero-centered__actions) {
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-hero-centered__primary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-centered__secondary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-centered--layout-start.so-foundation-hero-centered__actions) {
			justify-content: start;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-hero-centered__actions) {
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-hero-centered__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-hero-centered__primary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-centered__secondary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-centered--layout-start.so-foundation-hero-centered__actions) {
			justify-content: start;
		}
	}
</style>
