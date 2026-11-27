<script>
	import { has } from "../runtime/util.js";

	let {
		eyebrow = "About us",
		heading = "A small team with a long view",
		headingLevel = "h1",
		lead = "Learn how we work, what we value and the people behind every project.",
		variant_tone = "muted",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-intro-page__root", so_o?.["root"], `so-foundation-intro-page--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-intro-page__inner"]}>
		<div class={["so-foundation-intro-page__content"]}>
			{#if has(eyebrow)}
				<p class={["so-foundation-intro-page__eyebrow", so_o?.["eyebrow"], `so-foundation-intro-page--tone-${variant_tone}`]}>{eyebrow}</p>
			{/if}
			{#if has(heading)}
				{#if headingLevel === "h2"}
					<h2 class={["so-foundation-intro-page__heading", so_o?.["heading"]]}>{heading}</h2>
				{:else if headingLevel === "h3"}
					<h3 class={["so-foundation-intro-page__heading", so_o?.["heading"]]}>{heading}</h3>
				{:else if headingLevel === "h4"}
					<h4 class={["so-foundation-intro-page__heading", so_o?.["heading"]]}>{heading}</h4>
				{:else if headingLevel === "h5"}
					<h5 class={["so-foundation-intro-page__heading", so_o?.["heading"]]}>{heading}</h5>
				{:else if headingLevel === "h6"}
					<h6 class={["so-foundation-intro-page__heading", so_o?.["heading"]]}>{heading}</h6>
				{:else}
					<h1 class={["so-foundation-intro-page__heading", so_o?.["heading"]]}>{heading}</h1>
				{/if}
			{/if}
			{#if has(lead)}
				<p class={["so-foundation-intro-page__lead", so_o?.["lead"], `so-foundation-intro-page--tone-${variant_tone}`]}>{lead}</p>
			{/if}
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-intro-page__content) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 780px;
	}
	:global(.so-foundation-intro-page__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-intro-page__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:global(.so-foundation-intro-page__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-intro-page__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 640px;
	}
	:global(.so-foundation-intro-page__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: clamp(3.5rem, 2.5rem + 4vw, 6rem);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-intro-page--tone-inverse.so-foundation-intro-page__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-intro-page--tone-inverse.so-foundation-intro-page__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-intro-page--tone-inverse.so-foundation-intro-page__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-intro-page--tone-muted.so-foundation-intro-page__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-intro-page__lead) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
