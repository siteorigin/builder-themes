<script>
	import { has } from "../runtime/util.js";
	import SoRichText from "../runtime/RichText.svelte";

	let {
		body = [{"type":"p","spans":[{"text":"We keep the studio deliberately small, so the designer you meet at the first visit is the one who sees your project through to handover."}]},{"type":"p","spans":[{"text":"Every project follows the same rhythm: listen, plan, design, deliver. Along the way you will always know what happens next, "},{"text":"what it costs","strong":true},{"text":" and why."}]},{"type":"p","spans":[{"text":"Most homes take six to ten weeks from the first visit to final drawings."}]}],
		eyebrow = "The studio",
		heading = "How we work",
		headingLevel = "h2",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-content-text__root", so_o?.["root"], `so-foundation-content-text--tone-${variant_tone}`, `so-foundation-content-text--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-content-text__inner", `so-foundation-content-text--layout-${variant_layout}`]}>
		{#if has(eyebrow) || has(heading)}
			<div class={["so-foundation-content-text__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-content-text__eyebrow", `so-foundation-content-text--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-content-text__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-content-text__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-content-text__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-content-text__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-content-text__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-content-text__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
			</div>
		{/if}
		<SoRichText value={body} class={["so-foundation-content-text__body", so_o?.["body"]]} />
	</div>
</section>

<style>
	:global(.so-foundation-content-text__body) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		max-width: 30em;
	}
	:global(.so-foundation-content-text__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-content-text__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-content-text__inner) {
		gap: var(--so-space-lg);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-content-text__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-content-text__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-content-text--tone-inverse.so-foundation-content-text__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-text--tone-inverse.so-foundation-content-text__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-content-text--tone-muted.so-foundation-content-text__root) {
		background: var(--so-color-surface-alt);
	}
	:global(.so-foundation-content-text--layout-stacked.so-foundation-content-text__inner) {
		max-width: 30rem;
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-content-text__body) {
			grid-column: 2;
		}
		:global(.so-foundation-content-text__inner) {
			align-items: start;
			column-gap: var(--so-space-3xl);
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			display: grid;
		}
		:global(.so-foundation-content-text--layout-stacked.so-foundation-content-text__inner) {
			display: flex;
			flex-direction: column;
		}
	}
</style>
