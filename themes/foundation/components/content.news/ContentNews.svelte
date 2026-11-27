<script>
	import { has } from "../runtime/util.js";
	import { isDate } from "../runtime/util.js";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "",
		heading = "Latest news",
		headingLevel = "h2",
		items = [],
		lead = "",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-content-news__root", so_o?.["root"], `so-foundation-content-news--tone-${variant_tone}`, `so-foundation-content-news--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-content-news__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-content-news__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-content-news__eyebrow", `so-foundation-content-news--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-content-news__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-content-news__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-content-news__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-content-news__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-content-news__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-content-news__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-content-news__lead", `so-foundation-content-news--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={["so-foundation-content-news__grid", so_o?.["grid"], `so-foundation-content-news--layout-${variant_layout}`]}>
				{#each items ?? [] as item (item.id)}
					{#if has(item.pageLink)}
						<li class={["so-foundation-content-news__card-item"]}>
							<article class={["so-foundation-content-news__card", so_o?.["card"]]}>
								<SoLink link={item.pageLink} appearance={"plain"} class={["so-foundation-content-news__card-title", so_o?.["cardTitle"]]}>{item.title}</SoLink>
								<p class={["so-foundation-content-news__card-meta", so_o?.["cardMeta"], `so-foundation-content-news--tone-${variant_tone}`]}>
									{#if has(item.dateLabel)}
										<span class={["so-foundation-content-news__card-date"]}>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
									{/if}
									{#if has(item.byline)}
										<span class={["so-foundation-content-news__card-byline"]}>{item.byline}</span>
									{/if}
								</p>
								{#if has(item.excerpt)}
									<p class={["so-foundation-content-news__card-text", so_o?.["cardText"], `so-foundation-content-news--tone-${variant_tone}`]}>{item.excerpt}</p>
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
	:global(.so-foundation-content-news__card) {
		gap: var(--so-space-sm);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-content-news__card-meta) {
		gap: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
	}
	:global(.so-foundation-content-news__card-text) {
		color: var(--so-color-muted);
	}
	:global(.so-foundation-content-news__card-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-content-news__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-content-news__grid) {
		gap: var(--so-space-xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-content-news__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-content-news__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-content-news__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-content-news__lead) {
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
	:global(.so-foundation-content-news__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-content-news--tone-inverse.so-foundation-content-news__card-meta) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-news--tone-inverse.so-foundation-content-news__card-text) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-news--tone-inverse.so-foundation-content-news__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-news--tone-inverse.so-foundation-content-news__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-news--tone-inverse.so-foundation-content-news__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-content-news--tone-muted.so-foundation-content-news__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-content-news__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-content-news--layout-one-column.so-foundation-content-news__grid) {
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-content-news__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:global(.so-foundation-content-news__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-content-news--layout-one-column.so-foundation-content-news__grid) {
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}
		:global(.so-foundation-content-news--layout-two-columns.so-foundation-content-news__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
