<script>
	import { has } from "../runtime/util.js";
	import SoLink from "../runtime/Link.svelte";
	import SoRichText from "../runtime/RichText.svelte";

	let {
		eyebrow = "Packages",
		heading = "Clear packages, fixed fees",
		headingLevel = "h2",
		lead = "Every fee is agreed in writing before work begins, and nothing is added without your say-so.",
		plans = [{"id":"item-1","name":"Consultation","pricePrefix":"","price":"$350","period":"one visit","priceNote":"","description":"Two hours in your home to explore ideas and priorities.","badge":"","features":[{"type":"check","items":[[{"text":"Two-hour site visit"}],[{"text":"Written summary"}],[{"text":"Budget guidance"}]]}],"actionLabel":"Book a visit","actionLink":{"href":"mailto:hello@example.com"}},{"id":"item-2","name":"Design","pricePrefix":"","price":"$4,800","period":"fixed fee","priceNote":"","description":"A complete design package, ready for builders to quote.","badge":"Recommended","features":[{"type":"check","items":[[{"text":"Concept and detailed design"}],[{"text":"Materials and finishes"}],[{"text":"Drawings for tender"}],[{"text":"Three review meetings"}]]}],"actionLabel":"Start a project","actionLink":{"href":"mailto:hello@example.com"}},{"id":"item-3","name":"Full service","pricePrefix":"","price":"By quote","period":"fixed after a visit","priceNote":"","description":"Design plus coordination through to handover.","badge":"","features":[{"type":"check","items":[[{"text":"Everything in Design"}],[{"text":"Contractor coordination"}],[{"text":"Weekly site reports"}]]}],"actionLabel":"Talk to us","actionLink":{"href":"mailto:hello@example.com"}}],
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-pricing-plans__root", so_o?.["root"], `so-foundation-pricing-plans--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-pricing-plans__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-pricing-plans__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-pricing-plans__eyebrow", `so-foundation-pricing-plans--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-pricing-plans__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-pricing-plans__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-pricing-plans__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-pricing-plans__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-pricing-plans__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-pricing-plans__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-pricing-plans__lead", `so-foundation-pricing-plans--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<ul class={["so-foundation-pricing-plans__grid", so_o?.["grid"]]}>
			{#each plans ?? [] as item (item.id)}
				<li class={["so-foundation-pricing-plans__plan", so_o?.["plan"], so_oi?.[item.id]?.["plan"]]}>
					{#if has(item.badge)}
						<span class={["so-foundation-pricing-plans__plan-lift"]}></span>
					{/if}
					<div class={["so-foundation-pricing-plans__plan-head"]}>
						<div class={["so-foundation-pricing-plans__plan-title-row"]}>
							<h3 class={["so-foundation-pricing-plans__plan-name"]}>{item.name}</h3>
							{#if has(item.badge)}
								<span class={["so-foundation-pricing-plans__badge"]}>{item.badge}</span>
							{/if}
						</div>
						{#if has(item.description)}
							<p class={["so-foundation-pricing-plans__plan-text"]}>{item.description}</p>
						{/if}
					</div>
					<p class={["so-foundation-pricing-plans__price-row"]}>
						{#if has(item.pricePrefix)}
							<span class={["so-foundation-pricing-plans__price-prefix"]}>{item.pricePrefix}</span>
						{/if}
						<span class={["so-foundation-pricing-plans__price", so_o?.["price"], so_oi?.[item.id]?.["price"]]}>{item.price}</span>
						{#if has(item.period)}
							<span class={["so-foundation-pricing-plans__period"]}>{item.period}</span>
						{/if}
						{#if has(item.priceNote)}
							<span class={["so-foundation-pricing-plans__price-note"]}>{item.priceNote}</span>
						{/if}
					</p>
					{#if has(item.features)}
						<SoRichText value={item.features} class={["so-foundation-pricing-plans__features"]} />
					{/if}
					{#if has(item.actionLabel)}
						<div class={["so-foundation-pricing-plans__plan-actions"]}>
							{#if has(item.badge)}
								<SoLink link={item.actionLink} appearance={"primary"} class={["so-foundation-pricing-plans__plan-action"]}>{item.actionLabel}</SoLink>
							{/if}
							{#if !has(item.badge)}
								<SoLink link={item.actionLink} appearance={"secondary"} class={["so-foundation-pricing-plans__plan-action-secondary"]}>{item.actionLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	:global(.so-foundation-pricing-plans__badge) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		border: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		color: var(--so-color-brand);
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-pill);
	}
	:global(.so-foundation-pricing-plans__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-pricing-plans__features) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		margin-block-start: var(--so-space-xs);
	}
	:global(.so-foundation-pricing-plans__grid) {
		gap: var(--so-space-lg);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-pricing-plans__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-pricing-plans__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-pricing-plans__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-pricing-plans__lead) {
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
	:global(.so-foundation-pricing-plans__period) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		min-width: 0;
		text-wrap: pretty;
		word-break: auto-phrase;
	}
	:global(.so-foundation-pricing-plans__plan) {
		gap: var(--so-space-lg);
		background: var(--so-color-surface);
		border: var(--so-border-default);
		color: var(--so-color-text);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		position: relative;
		border-radius: var(--so-radius-lg);
		isolation: isolate;
	}
	:global(.so-foundation-pricing-plans__plan-action) {
		width: 100%;
	}
	:global(.so-foundation-pricing-plans__plan-action-secondary) {
		width: 100%;
	}
	:global(.so-foundation-pricing-plans__plan-actions) {
		align-items: stretch;
		display: flex;
		flex-direction: column;
		margin-block-start: var(--so-space-xs);
	}
	:global(.so-foundation-pricing-plans__plan-head) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-plans__plan-lift) {
		border: 1px solid var(--so-color-brand);
		inset: -1px;
		position: absolute;
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
		z-index: -1;
	}
	:global(.so-foundation-pricing-plans__plan-name) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-pricing-plans__plan-text) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-pricing-plans__plan-title-row) {
		gap: var(--so-space-xs);
		align-items: center;
		justify-content: space-between;
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
	}
	:global(.so-foundation-pricing-plans__price) {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-plans__price-note) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		min-width: 0;
		text-wrap: pretty;
		word-break: auto-phrase;
	}
	:global(.so-foundation-pricing-plans__price-prefix) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
		min-width: 0;
		text-wrap: pretty;
		word-break: auto-phrase;
	}
	:global(.so-foundation-pricing-plans__price-row) {
		align-items: baseline;
		column-gap: var(--so-space-xs);
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-2xs);
		flex-wrap: wrap;
	}
	:global(.so-foundation-pricing-plans__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-pricing-plans--tone-inverse.so-foundation-pricing-plans__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-plans--tone-inverse.so-foundation-pricing-plans__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-plans--tone-inverse.so-foundation-pricing-plans__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-pricing-plans--tone-muted.so-foundation-pricing-plans__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-pricing-plans__plan) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-pricing-plans__plan-action) {
			width: fit-content;
		}
		:global(.so-foundation-pricing-plans__plan-action-secondary) {
			width: fit-content;
		}
		:global(.so-foundation-pricing-plans__plan-actions) {
			align-items: start;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-pricing-plans__grid) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		}
		:global(.so-foundation-pricing-plans__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-pricing-plans__plan) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
			grid-row: span 4;
			grid-template-rows: subgrid;
			isolation: isolate;
		}
		:global(.so-foundation-pricing-plans__plan-actions) {
			grid-row: 4;
		}
	}
</style>
