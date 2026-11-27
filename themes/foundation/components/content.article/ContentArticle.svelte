<script>
	import { has } from "../runtime/util.js";
	import { isDate } from "../runtime/util.js";

	let {
		article = [],
		eyebrow = "",
		variant_tone = "muted",
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-content-article__root", so_o?.["root"], `so-foundation-content-article--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-content-article__inner"]}>
		<div class={["so-foundation-content-article__content"]}>
			{#if has(eyebrow)}
				<p class={["so-foundation-content-article__eyebrow", so_o?.["eyebrow"], `so-foundation-content-article--tone-${variant_tone}`]}>{eyebrow}</p>
			{/if}
			{#each article ?? [] as item (item.id)}
				{#if has(item.title)}
					<h1 class={["so-foundation-content-article__heading", so_o?.["heading"]]}>{item.title}</h1>
				{/if}
				{#if has(item.dateLabel) || has(item.byline)}
					<p class={["so-foundation-content-article__meta", so_o?.["meta"], `so-foundation-content-article--tone-${variant_tone}`]}>
						{#if has(item.dateLabel)}
							<span class={["so-foundation-content-article__date"]}>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
						{/if}
						{#if has(item.byline)}
							<span class={["so-foundation-content-article__byline"]}>{item.byline}</span>
						{/if}
					</p>
				{/if}
				{#if has(item.excerpt)}
					<p class={["so-foundation-content-article__lead", so_o?.["lead"], `so-foundation-content-article--tone-${variant_tone}`]}>{item.excerpt}</p>
				{/if}
			{/each}
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-content-article__content) {
		gap: var(--so-space-md);
		display: flex;
		flex-direction: column;
		max-width: 780px;
	}
	:global(.so-foundation-content-article__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-content-article__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:global(.so-foundation-content-article__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-content-article__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-content-article__meta) {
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
	:global(.so-foundation-content-article__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: clamp(3.5rem, 2.5rem + 4vw, 6rem);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-content-article--tone-inverse.so-foundation-content-article__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-article--tone-inverse.so-foundation-content-article__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-article--tone-inverse.so-foundation-content-article__meta) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-article--tone-inverse.so-foundation-content-article__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-content-article--tone-muted.so-foundation-content-article__root) {
		background: var(--so-color-surface-alt);
	}
</style>
