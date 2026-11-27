<script>
	import { has } from "../runtime/util.js";
	import SoCarousel from "../runtime/Carousel.svelte";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "",
		heading = "Featured projects",
		headingLevel = "h2",
		lead = "",
		slides = [],
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-media-carousel__root", so_o?.["root"], `so-foundation-media-carousel--tone-${variant_tone}`, `so-foundation-media-carousel--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-media-carousel__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-media-carousel__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-media-carousel__eyebrow", `so-foundation-media-carousel--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-media-carousel__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-media-carousel__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-media-carousel__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-media-carousel__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-media-carousel__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-media-carousel__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-media-carousel__lead", `so-foundation-media-carousel--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(slides)}
			<SoCarousel class={["so-foundation-media-carousel__track"]} aria-label={has(heading) ? heading : undefined}>
				{#each slides ?? [] as item (item.id)}
					<li class={["so-foundation-media-carousel__slide", `so-foundation-media-carousel--layout-${variant_layout}`]}>
						<SoLink link={item.link} card={"div"} class={["so-foundation-media-carousel__slide-card", so_o?.["slide"], so_oi?.[item.id]?.["slide"]]}>
							<figure class={["so-foundation-media-carousel__figure"]}>
								<SoImage image={item.image} fallbackAlt={"Slide"} class={["so-foundation-media-carousel__image", so_o?.["image"], so_oi?.[item.id]?.["image"]]} />
								{#if has(item.caption)}
									<figcaption class={["so-foundation-media-carousel__caption", so_o?.["caption"], so_oi?.[item.id]?.["caption"], `so-foundation-media-carousel--tone-${variant_tone}`]}>{item.caption}</figcaption>
								{/if}
							</figure>
						</SoLink>
					</li>
				{/each}
			</SoCarousel>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-media-carousel__caption) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-media-carousel__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-media-carousel__figure) {
		gap: var(--so-space-sm);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-media-carousel__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-media-carousel__image) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:global(.so-foundation-media-carousel__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-media-carousel__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-media-carousel__lead) {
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
	:global(.so-foundation-media-carousel__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-media-carousel__slide) {
		width: 85%;
	}
	:global(.so-foundation-media-carousel__slide-card) {
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-media-carousel__track) {
		gap: var(--so-space-lg);
		display: flex;
		flex-direction: row;
	}
	:global(.so-foundation-media-carousel--tone-inverse.so-foundation-media-carousel__caption) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-media-carousel--tone-inverse.so-foundation-media-carousel__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-media-carousel--tone-inverse.so-foundation-media-carousel__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-media-carousel--tone-inverse.so-foundation-media-carousel__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-media-carousel--tone-muted.so-foundation-media-carousel__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-media-carousel__slide) {
			width: calc((100% - 1 * var(--so-space-lg)) / 2);
		}
		:global(.so-foundation-media-carousel--layout-one-column.so-foundation-media-carousel__slide) {
			width: 100%;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-media-carousel__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-media-carousel__slide) {
			width: calc((100% - 2 * var(--so-space-lg)) / 3);
		}
		:global(.so-foundation-media-carousel--layout-one-column.so-foundation-media-carousel__slide) {
			width: 100%;
		}
		:global(.so-foundation-media-carousel--layout-two-columns.so-foundation-media-carousel__slide) {
			width: calc((100% - 1 * var(--so-space-lg)) / 2);
		}
	}
</style>
