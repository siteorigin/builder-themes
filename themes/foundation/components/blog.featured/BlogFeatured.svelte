<script>
	import { has } from "../runtime/util.js";
	import { isDate } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		category = "",
		collection = "",
		eyebrow = "",
		heading = "",
		headingLevel = "h2",
		items = [],
		lead = "",
		tag = "",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-blog-featured__root", so_o?.["root"], `so-foundation-blog-featured--tone-${variant_tone}`, `so-foundation-blog-featured--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-blog-featured__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-blog-featured__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-blog-featured__eyebrow", `so-foundation-blog-featured--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-blog-featured__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-blog-featured__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-blog-featured__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-blog-featured__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-blog-featured__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-blog-featured__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-blog-featured__lead", `so-foundation-blog-featured--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#each items ?? [] as item (item.id)}
			{#if has(item.pageLink)}
				<article class={["so-foundation-blog-featured__card", so_o?.["card"], `so-foundation-blog-featured--layout-${variant_layout}`]}>
					{#if has(item.image)}
						<SoImage image={item.image} class={["so-foundation-blog-featured__card-image", so_o?.["cardImage"]]} />
					{/if}
					<div class={["so-foundation-blog-featured__card-body"]}>
						{#if has(item.category)}
							<p class={["so-foundation-blog-featured__card-category", so_o?.["cardCategory"], `so-foundation-blog-featured--tone-${variant_tone}`]}>{item.category}</p>
						{/if}
						<SoLink link={item.pageLink} appearance={"plain"} class={["so-foundation-blog-featured__card-title", so_o?.["cardTitle"]]}>{item.title}</SoLink>
						{#if has(item.dateLabel) || has(item.byline)}
							<p class={["so-foundation-blog-featured__card-meta", so_o?.["cardMeta"], `so-foundation-blog-featured--tone-${variant_tone}`]}>
								{#if has(item.dateLabel)}
									<span class={["so-foundation-blog-featured__card-meta-date"]}>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
								{/if}
								{#if has(item.byline)}
									<span class={["so-foundation-blog-featured__card-meta-byline"]}>{item.byline}</span>
								{/if}
							</p>
						{/if}
						{#if has(item.excerpt)}
							<p class={["so-foundation-blog-featured__card-text", so_o?.["cardText"], `so-foundation-blog-featured--tone-${variant_tone}`]}>{item.excerpt}</p>
						{/if}
					</div>
				</article>
			{/if}
		{/each}
	</div>
</section>

<style>
	:global(.so-foundation-blog-featured__card) {
		gap: var(--so-space-xl);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-blog-featured__card-body) {
		gap: var(--so-space-md);
		display: flex;
		flex-direction: column;
		width: 100%;
	}
	:global(.so-foundation-blog-featured__card-category) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-blog-featured__card-image) {
		aspect-ratio: 3/2;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
		width: 100%;
	}
	:global(.so-foundation-blog-featured__card-meta) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		column-gap: var(--so-space-md);
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
	}
	:global(.so-foundation-blog-featured__card-text) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-blog-featured__card-title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-blog-featured__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-blog-featured__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-blog-featured__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-blog-featured__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-blog-featured__lead) {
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
	:global(.so-foundation-blog-featured__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-blog-featured--tone-inverse.so-foundation-blog-featured__card-category) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-blog-featured--tone-inverse.so-foundation-blog-featured__card-meta) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-blog-featured--tone-inverse.so-foundation-blog-featured__card-text) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-blog-featured--tone-inverse.so-foundation-blog-featured__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-blog-featured--tone-inverse.so-foundation-blog-featured__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-blog-featured--tone-inverse.so-foundation-blog-featured__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-blog-featured--tone-muted.so-foundation-blog-featured__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-blog-featured__card) {
			align-items: center;
			display: flex;
			flex-direction: row;
		}
		:global(.so-foundation-blog-featured--layout-stacked.so-foundation-blog-featured__card) {
			display: flex;
			flex-direction: column;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-blog-featured__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-blog-featured--layout-stacked.so-foundation-blog-featured__card) {
			display: flex;
			flex-direction: column;
		}
	}
</style>
