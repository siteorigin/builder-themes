<script>
	import { has } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "Working with us",
		featured = {"title":"One designer, start to finish","description":"The designer who walks your rooms on the first visit draws the plans, chooses the finishes with you and is there on handover day.","image":{"src":null,"alt":"A designer laying fabric and tile samples out on a table"},"linkLabel":"","link":null},
		heading = "One studio, from first sketch to last cushion",
		headingLevel = "h2",
		items = [{"id":"item-1","title":"Fixed fees","description":"Each stage is priced before it starts, so the figure you agree is the figure you pay.","image":{"src":null,"alt":""},"linkLabel":"","link":null},{"id":"item-2","title":"Drawings any builder can price","description":"Measured plans and elevations that are yours to keep, whether or not we manage the build.","image":{"src":null,"alt":""},"linkLabel":"","link":null},{"id":"item-3","title":"Samples at home","description":"Take fabrics, tiles and timber home for a week and choose them in your own light.","image":{"src":null,"alt":""},"linkLabel":"","link":null},{"id":"item-4","title":"Trade prices","description":"Furniture and lighting ordered at trade prices, with every delivery tracked for you.","image":{"src":null,"alt":""},"linkLabel":"","link":null},{"id":"item-5","title":"A note every Friday","description":"Through the build: what was done, what comes next and anything we need from you.","image":{"src":null,"alt":""},"linkLabel":"","link":null}],
		lead = "What every project with us includes, whichever rooms you start with.",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-features-bento__root", so_o?.["root"], `so-foundation-features-bento--tone-${variant_tone}`, `so-foundation-features-bento--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-features-bento__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-features-bento__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-features-bento__eyebrow", `so-foundation-features-bento--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-features-bento__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-features-bento__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-features-bento__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-features-bento__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-features-bento__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-features-bento__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-features-bento__lead", `so-foundation-features-bento--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<ul class={["so-foundation-features-bento__grid", so_o?.["grid"]]}>
			<li class={["so-foundation-features-bento__feature", so_o?.["featured"], `so-foundation-features-bento--tone-${variant_tone}`, `so-foundation-features-bento--layout-${variant_layout}`]}>
				<div class={["so-foundation-features-bento__feature-body"]}>
					<h3 class={["so-foundation-features-bento__feature-title"]}>{featured?.["title"]}</h3>
					{#if has(featured?.["description"])}
						<p class={["so-foundation-features-bento__feature-text", `so-foundation-features-bento--tone-${variant_tone}`]}>{featured?.["description"]}</p>
					{/if}
					{#if has(featured?.["linkLabel"])}
						<SoLink link={featured?.["link"]} appearance={"text"} class={["so-foundation-features-bento__feature-link"]}>{featured?.["linkLabel"]}</SoLink>
					{/if}
				</div>
				<SoImage image={featured?.["image"]} eager={so_eager} class={["so-foundation-features-bento__feature-image", so_o?.["featuredImage"]]} />
			</li>
			{#each items ?? [] as item (item.id)}
				<li class={["so-foundation-features-bento__cell", so_o?.["card"], so_oi?.[item.id]?.["card"], `so-foundation-features-bento--tone-${variant_tone}`]}>
					<div class={["so-foundation-features-bento__cell-body"]}>
						<h3 class={["so-foundation-features-bento__cell-title", so_o?.["cardTitle"], so_oi?.[item.id]?.["cardTitle"]]}>{item.title}</h3>
						{#if has(item.description)}
							<p class={["so-foundation-features-bento__cell-text", `so-foundation-features-bento--tone-${variant_tone}`]}>{item.description}</p>
						{/if}
						{#if has(item.linkLabel)}
							<SoLink link={item.link} appearance={"text"} class={["so-foundation-features-bento__cell-link"]}>{item.linkLabel}</SoLink>
						{/if}
					</div>
					{#if has(item.image)}
						<SoImage image={item.image} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={["so-foundation-features-bento__cell-image", so_o?.["cardImage"], so_oi?.[item.id]?.["cardImage"]]} />
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	:global(.so-foundation-features-bento__cell) {
		background: var(--so-color-surface);
		border: var(--so-border-default);
		display: flex;
		flex-direction: column;
		min-width: 0px;
		overflow: hidden;
		border-radius: var(--so-radius-md);
	}
	:global(.so-foundation-features-bento__cell-body) {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
	}
	:global(.so-foundation-features-bento__cell-image) {
		aspect-ratio: 16/9;
		margin-block-start: auto;
		object-fit: cover;
		width: 100%;
	}
	:global(.so-foundation-features-bento__cell-link) {
		justify-content: start;
		margin-block-start: var(--so-space-xs);
		min-height: 44px;
		text-align: start;
		width: fit-content;
	}
	:global(.so-foundation-features-bento__cell-text) {
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
	}
	:global(.so-foundation-features-bento__cell-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-features-bento__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-features-bento__feature) {
		background: var(--so-color-surface);
		border: var(--so-border-default);
		display: flex;
		flex-direction: column;
		min-width: 0px;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	:global(.so-foundation-features-bento__feature-body) {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
	}
	:global(.so-foundation-features-bento__feature-image) {
		aspect-ratio: 4/3;
		object-fit: cover;
		width: 100%;
	}
	:global(.so-foundation-features-bento__feature-link) {
		justify-content: start;
		margin-block-start: var(--so-space-xs);
		min-height: 44px;
		text-align: start;
		width: fit-content;
	}
	:global(.so-foundation-features-bento__feature-text) {
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 32em;
	}
	:global(.so-foundation-features-bento__feature-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-features-bento__grid) {
		gap: var(--so-space-md);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-features-bento__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-features-bento__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-features-bento__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-features-bento__lead) {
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
	:global(.so-foundation-features-bento__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-features-bento--tone-inverse.so-foundation-features-bento__cell) {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:global(.so-foundation-features-bento--tone-inverse.so-foundation-features-bento__cell-text) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-features-bento--tone-inverse.so-foundation-features-bento__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-features-bento--tone-inverse.so-foundation-features-bento__feature) {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:global(.so-foundation-features-bento--tone-inverse.so-foundation-features-bento__feature-text) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-features-bento--tone-inverse.so-foundation-features-bento__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-features-bento--tone-inverse.so-foundation-features-bento__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-features-bento--tone-muted.so-foundation-features-bento__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) {
		:global(.so-foundation-features-bento__feature) {
			grid-column: span 2 / span 2;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-features-bento__cell-body) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-features-bento__feature-body) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-features-bento__feature-image) {
			aspect-ratio: 16/9;
		}
		:global(.so-foundation-features-bento__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-features-bento__cell-body) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-features-bento__feature) {
			grid-row: span 2 / span 2;
		}
		:global(.so-foundation-features-bento__feature-body) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-features-bento__feature-image) {
			aspect-ratio: auto;
			min-height: 280px;
			flex: 1 1 0;
		}
		:global(.so-foundation-features-bento__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:global(.so-foundation-features-bento__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-features-bento--layout-featured-end.so-foundation-features-bento__feature) {
			grid-column: 2 / span 2;
			grid-row: 1 / span 2;
		}
	}
</style>
