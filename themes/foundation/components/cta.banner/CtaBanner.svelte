<script>
	import { has } from "../runtime/util.js";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "Consultations",
		heading = "Bring us the room that isn’t working",
		headingLevel = "h2",
		lead = "A two-hour visit, a written summary and honest budget guidance, for a fixed $350. We reply within two working days.",
		primaryLabel = "Book a consultation",
		primaryLink = {"href":"mailto:hello@example.com"},
		secondaryLabel = "See our packages",
		secondaryLink = null,
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-cta-banner__root", so_o?.["root"], `so-foundation-cta-banner--tone-${variant_tone}`, `so-foundation-cta-banner--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-cta-banner__inner"]}>
		<div class={["so-foundation-cta-banner__panel", so_o?.["panel"], `so-foundation-cta-banner--tone-${variant_tone}`, `so-foundation-cta-banner--layout-${variant_layout}`]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={["so-foundation-cta-banner__copy", `so-foundation-cta-banner--layout-${variant_layout}`]}>
					{#if has(eyebrow)}
						<p class={["so-foundation-cta-banner__eyebrow", `so-foundation-cta-banner--tone-${variant_tone}`]}>{eyebrow}</p>
					{/if}
					{#if has(heading)}
						{#if headingLevel === "h1"}
							<h1 class={["so-foundation-cta-banner__heading", so_o?.["heading"]]}>{heading}</h1>
						{:else if headingLevel === "h3"}
							<h3 class={["so-foundation-cta-banner__heading", so_o?.["heading"]]}>{heading}</h3>
						{:else if headingLevel === "h4"}
							<h4 class={["so-foundation-cta-banner__heading", so_o?.["heading"]]}>{heading}</h4>
						{:else if headingLevel === "h5"}
							<h5 class={["so-foundation-cta-banner__heading", so_o?.["heading"]]}>{heading}</h5>
						{:else if headingLevel === "h6"}
							<h6 class={["so-foundation-cta-banner__heading", so_o?.["heading"]]}>{heading}</h6>
						{:else}
							<h2 class={["so-foundation-cta-banner__heading", so_o?.["heading"]]}>{heading}</h2>
						{/if}
					{/if}
					{#if has(lead)}
						<p class={["so-foundation-cta-banner__lead", so_o?.["lead"], `so-foundation-cta-banner--tone-${variant_tone}`]}>{lead}</p>
					{/if}
				</div>
			{/if}
			{#if has(primaryLabel) || has(secondaryLabel)}
				<div class={["so-foundation-cta-banner__actions", `so-foundation-cta-banner--layout-${variant_layout}`]}>
					{#if has(primaryLabel)}
						<SoLink link={primaryLink} appearance={"light"} class={["so-foundation-cta-banner__primary", `so-foundation-cta-banner--tone-${variant_tone}`]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink link={secondaryLink} appearance={"text"} class={["so-foundation-cta-banner__secondary", `so-foundation-cta-banner--tone-${variant_tone}`]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-cta-banner__actions) {
		gap: var(--so-space-xs);
		align-items: stretch;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-cta-banner__copy) {
		gap: var(--so-space-xs);
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-cta-banner__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:global(.so-foundation-cta-banner__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		max-width: 15em;
	}
	:global(.so-foundation-cta-banner__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-cta-banner__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
	}
	:global(.so-foundation-cta-banner__panel) {
		gap: var(--so-space-xl);
		align-items: stretch;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-space-lg);
		border-radius: var(--so-radius-lg);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 8%, transparent);
		text-align: start;
	}
	:global(.so-foundation-cta-banner__primary) {
		width: 100%;
	}
	:global(.so-foundation-cta-banner__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-cta-banner__secondary) {
		min-height: 44px;
		width: 100%;
	}
	:global(.so-foundation-cta-banner--tone-inverse.so-foundation-cta-banner__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-cta-banner--tone-inverse.so-foundation-cta-banner__panel) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-cta-banner--tone-muted.so-foundation-cta-banner__eyebrow) {
		color: var(--so-color-brand);
	}
	:global(.so-foundation-cta-banner--tone-muted.so-foundation-cta-banner__lead) {
		color: var(--so-color-muted);
	}
	:global(.so-foundation-cta-banner--tone-muted.so-foundation-cta-banner__panel) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:global(.so-foundation-cta-banner--tone-muted.so-foundation-cta-banner__primary) {
		--so-btn-bg: var(--so-color-brand);
		--so-btn-bg-hover: initial;
		color: var(--so-color-on-brand);
		--so-btn-fg: var(--so-color-on-brand);
	}
	:global(.so-foundation-cta-banner--tone-muted.so-foundation-cta-banner__secondary) {
		color: var(--so-color-text);
		--so-btn-fg: var(--so-color-text);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-cta-banner__actions) {
			gap: var(--so-space-xl);
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-cta-banner__copy) {
			align-items: center;
		}
		:global(.so-foundation-cta-banner__panel) {
			align-items: center;
			padding-block: var(--so-space-3xl);
			padding-inline: var(--so-space-2xl);
			text-align: center;
		}
		:global(.so-foundation-cta-banner__primary) {
			width: fit-content;
		}
		:global(.so-foundation-cta-banner__secondary) {
			width: fit-content;
		}
		:global(.so-foundation-cta-banner--layout-start.so-foundation-cta-banner__actions) {
			justify-content: start;
		}
		:global(.so-foundation-cta-banner--layout-start.so-foundation-cta-banner__copy) {
			align-items: start;
		}
		:global(.so-foundation-cta-banner--layout-start.so-foundation-cta-banner__panel) {
			align-items: start;
			text-align: start;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-cta-banner__actions) {
			gap: var(--so-space-xl);
			align-items: center;
			justify-content: center;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-cta-banner__copy) {
			align-items: center;
		}
		:global(.so-foundation-cta-banner__panel) {
			align-items: center;
			padding-block: var(--so-space-3xl);
			padding-inline: var(--so-space-3xl);
			text-align: center;
		}
		:global(.so-foundation-cta-banner__primary) {
			width: fit-content;
		}
		:global(.so-foundation-cta-banner__secondary) {
			width: fit-content;
		}
		:global(.so-foundation-cta-banner--layout-start.so-foundation-cta-banner__actions) {
			flex-shrink: 0;
			justify-content: start;
		}
		:global(.so-foundation-cta-banner--layout-start.so-foundation-cta-banner__copy) {
			align-items: start;
			flex-grow: 1;
			max-width: 38rem;
			width: 28rem;
		}
		:global(.so-foundation-cta-banner--layout-start.so-foundation-cta-banner__panel) {
			align-items: end;
			justify-content: space-between;
			display: flex;
			flex-direction: row;
			padding-inline: var(--so-space-2xl);
			text-align: start;
			flex-wrap: wrap;
		}
	}
	@media (hover: hover) {
		:global(.so-foundation-cta-banner--tone-muted.so-foundation-cta-banner__primary:where(:hover)) {
			--so-btn-bg: var(--so-color-brand-strong);
			--so-btn-bg-hover: var(--so-color-brand-strong);
			background: var(--so-btn-bg);
		}
	}
</style>
