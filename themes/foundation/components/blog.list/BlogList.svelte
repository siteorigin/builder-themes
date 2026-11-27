<script>
	import { has } from "../runtime/util.js";
	import { isDate } from "../runtime/util.js";
	import SoLink from "../runtime/Link.svelte";

	let {
		category = "",
		collection = "",
		count = 5,
		eyebrow = "",
		heading = "Recent posts",
		headingLevel = "h2",
		items = [],
		lead = "",
		tag = "",
		variant_tone = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-blog-list__root", so_o?.["root"], `so-foundation-blog-list--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-blog-list__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-blog-list__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-blog-list__eyebrow", `so-foundation-blog-list--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-blog-list__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-blog-list__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-blog-list__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-blog-list__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-blog-list__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-blog-list__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-blog-list__lead", `so-foundation-blog-list--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={["so-foundation-blog-list__list", so_o?.["list"]]}>
				{#each items ?? [] as item (item.id)}
					{#if has(item.pageLink)}
						<li class={["so-foundation-blog-list__row-item"]}>
							<article class={["so-foundation-blog-list__row", so_o?.["row"]]}>
								{#if has(item.category)}
									<p class={["so-foundation-blog-list__row-category", so_o?.["rowCategory"], `so-foundation-blog-list--tone-${variant_tone}`]}>{item.category}</p>
								{/if}
								<SoLink link={item.pageLink} appearance={"plain"} class={["so-foundation-blog-list__row-title", so_o?.["rowTitle"]]}>{item.title}</SoLink>
								{#if has(item.dateLabel) || has(item.byline)}
									<p class={["so-foundation-blog-list__row-meta", so_o?.["rowMeta"], `so-foundation-blog-list--tone-${variant_tone}`]}>
										{#if has(item.dateLabel)}
											<span class={["so-foundation-blog-list__row-meta-date"]}>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
										{/if}
										{#if has(item.byline)}
											<span class={["so-foundation-blog-list__row-meta-byline"]}>{item.byline}</span>
										{/if}
									</p>
								{/if}
								{#if has(item.excerpt)}
									<p class={["so-foundation-blog-list__row-text", so_o?.["rowText"], `so-foundation-blog-list--tone-${variant_tone}`]}>{item.excerpt}</p>
								{/if}
							</article>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-blog-list__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-blog-list__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-blog-list__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-blog-list__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-blog-list__lead) {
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
	:global(.so-foundation-blog-list__list) {
		gap: 0;
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-reading);
	}
	:global(.so-foundation-blog-list__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-blog-list__row) {
		gap: var(--so-space-xs);
		border-block-end: var(--so-border-default);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg);
	}
	:global(.so-foundation-blog-list__row-category) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-blog-list__row-meta) {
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
	:global(.so-foundation-blog-list__row-text) {
		color: var(--so-color-muted);
	}
	:global(.so-foundation-blog-list__row-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-blog-list--tone-inverse.so-foundation-blog-list__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-blog-list--tone-inverse.so-foundation-blog-list__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-blog-list--tone-inverse.so-foundation-blog-list__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-blog-list--tone-inverse.so-foundation-blog-list__row-category) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-blog-list--tone-inverse.so-foundation-blog-list__row-meta) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-blog-list--tone-inverse.so-foundation-blog-list__row-text) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-blog-list--tone-muted.so-foundation-blog-list__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-blog-list__lead) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
