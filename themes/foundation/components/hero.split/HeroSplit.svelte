<script>
	import { has } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "Interior design studio",
		heading = "Calm, considered rooms for the way you actually live",
		headingLevel = "h1",
		image = {"src":null,"alt":"A calm, light-filled studio workspace"},
		lead = "We plan, design and furnish homes and small workplaces, from the first measured drawing to the last cushion.",
		primaryLabel = "Book a consultation",
		primaryLink = null,
		secondaryLabel = "See recent projects",
		secondaryLink = null,
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-hero-split__root", so_o?.["root"], `so-foundation-hero-split--tone-${variant_tone}`, `so-foundation-hero-split--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-hero-split__inner", so_o?.["container"]]}>
		<div class={["so-foundation-hero-split__grid", `so-foundation-hero-split--layout-${variant_layout}`]}>
			{#if has(eyebrow) || has(heading) || has(lead) || (has(primaryLabel) || has(secondaryLabel))}
				<div class={["so-foundation-hero-split__content"]}>
					{#if has(eyebrow)}
						<p class={["so-foundation-hero-split__eyebrow", so_o?.["eyebrow"], `so-foundation-hero-split--tone-${variant_tone}`]}>{eyebrow}</p>
					{/if}
					{#if has(heading)}
						{#if headingLevel === "h2"}
							<h2 class={["so-foundation-hero-split__heading", so_o?.["heading"]]}>{heading}</h2>
						{:else if headingLevel === "h3"}
							<h3 class={["so-foundation-hero-split__heading", so_o?.["heading"]]}>{heading}</h3>
						{:else if headingLevel === "h4"}
							<h4 class={["so-foundation-hero-split__heading", so_o?.["heading"]]}>{heading}</h4>
						{:else if headingLevel === "h5"}
							<h5 class={["so-foundation-hero-split__heading", so_o?.["heading"]]}>{heading}</h5>
						{:else if headingLevel === "h6"}
							<h6 class={["so-foundation-hero-split__heading", so_o?.["heading"]]}>{heading}</h6>
						{:else}
							<h1 class={["so-foundation-hero-split__heading", so_o?.["heading"]]}>{heading}</h1>
						{/if}
					{/if}
					{#if has(lead)}
						<p class={["so-foundation-hero-split__lead", so_o?.["lead"], `so-foundation-hero-split--tone-${variant_tone}`]}>{lead}</p>
					{/if}
					{#if has(primaryLabel) || has(secondaryLabel)}
						<div class={["so-foundation-hero-split__actions", so_o?.["actions"]]}>
							{#if has(primaryLabel)}
								<SoLink link={primaryLink} appearance={"primary"} class={["so-foundation-hero-split__primary"]}>{primaryLabel}</SoLink>
							{/if}
							{#if has(secondaryLabel)}
								<SoLink link={secondaryLink} appearance={"secondary"} class={["so-foundation-hero-split__secondary"]}>{secondaryLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			<figure class={["so-foundation-hero-split__media-wrap", `so-foundation-hero-split--layout-${variant_layout}`]}>
				<SoImage image={image} eager={so_eager} class={["so-foundation-hero-split__media", so_o?.["media"]]} />
			</figure>
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-hero-split__actions) {
		gap: var(--so-space-sm);
		align-items: stretch;
		display: flex;
		flex-direction: column;
		margin-block-start: var(--so-space-lg);
		width: 100%;
	}
	:global(.so-foundation-hero-split__content) {
		gap: var(--so-space-xs);
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-hero-split__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-hero-split__grid) {
		gap: var(--so-space-2xl);
		align-items: center;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-hero-split__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:global(.so-foundation-hero-split__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-hero-split__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 560px;
	}
	:global(.so-foundation-hero-split__media) {
		aspect-ratio: 4/3;
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 9%, transparent);
		object-fit: cover;
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-hero-split__primary) {
		width: 100%;
	}
	:global(.so-foundation-hero-split__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-hero-split__secondary) {
		width: 100%;
	}
	:global(.so-foundation-hero-split--tone-inverse.so-foundation-hero-split__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-hero-split--tone-inverse.so-foundation-hero-split__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-hero-split--tone-inverse.so-foundation-hero-split__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-hero-split--tone-muted.so-foundation-hero-split__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-hero-split__actions) {
			align-items: center;
			justify-content: start;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-hero-split__primary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-split__secondary) {
			width: fit-content;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-hero-split__actions) {
			align-items: center;
			justify-content: start;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-hero-split__grid) {
			gap: var(--so-space-3xl);
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-hero-split__lead) {
			margin-block-start: var(--so-space-sm);
		}
		:global(.so-foundation-hero-split__primary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-split__secondary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-split--layout-media-start.so-foundation-hero-split__grid) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		:global(.so-foundation-hero-split--layout-media-start.so-foundation-hero-split__media-wrap) {
			order: -1;
		}
	}
</style>
