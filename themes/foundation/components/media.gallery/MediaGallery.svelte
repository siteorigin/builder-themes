<script>
	import { has } from "../runtime/util.js";
	import { thumbnail } from "../runtime/util.js";
	import SoAction from "../runtime/Action.svelte";
	import SoImage from "../runtime/Image.svelte";

	let {
		eyebrow = "Selected work",
		heading = "Recent projects",
		headingLevel = "h2",
		images = [],
		lead = "",
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
	const uid = $props.id();
</script>

<section class={["so-foundation-media-gallery__root", so_o?.["root"], `so-foundation-media-gallery--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-media-gallery__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-media-gallery__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-media-gallery__eyebrow", `so-foundation-media-gallery--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-media-gallery__heading"]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-media-gallery__heading"]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-media-gallery__heading"]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-media-gallery__heading"]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-media-gallery__heading"]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-media-gallery__heading"]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-media-gallery__lead", `so-foundation-media-gallery--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(images)}
			<ul class={["so-foundation-media-gallery__grid", so_o?.["grid"]]}>
				{#each images ?? [] as item (item.id)}
					<li class={["so-foundation-media-gallery__photo"]}>
						<SoAction mode={item.action} link={item.link} image={item.image} group={[uid, "photos"]}>
							<figure class={["so-foundation-media-gallery__photo-figure"]}>
								<SoImage image={item.action === 'image' ? thumbnail(item.image) : item.image} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={["so-foundation-media-gallery__image", so_o?.["image"], so_oi?.[item.id]?.["image"]]} />
								{#if has(item.caption)}
									<figcaption class={["so-foundation-media-gallery__caption", so_o?.["caption"], so_oi?.[item.id]?.["caption"], `so-foundation-media-gallery--tone-${variant_tone}`]}>{item.caption}</figcaption>
								{/if}
							</figure>
						</SoAction>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-media-gallery__caption) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-media-gallery__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-media-gallery__grid) {
		gap: var(--so-space-lg);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-media-gallery__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-media-gallery__image) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:global(.so-foundation-media-gallery__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-media-gallery__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-media-gallery__lead) {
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
	:global(.so-foundation-media-gallery__photo-figure) {
		gap: var(--so-space-sm);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-media-gallery__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-media-gallery--tone-inverse.so-foundation-media-gallery__caption) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-media-gallery--tone-inverse.so-foundation-media-gallery__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-media-gallery--tone-inverse.so-foundation-media-gallery__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-media-gallery--tone-inverse.so-foundation-media-gallery__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-media-gallery--tone-muted.so-foundation-media-gallery__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-media-gallery__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-media-gallery__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:global(.so-foundation-media-gallery__lead) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
