<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoImage from "../runtime/Image.svelte";

	let {
		eyebrow = "Client notes",
		heading = "What clients say once the builders have gone",
		headingLevel = "h2",
		items = [{"id":"item-1","quote":"We had three builders price the drawings, and their figures came back within two per cent of each other. That is what the design fee paid for.","name":"Amelia Hart","role":"Homeowner, Ashford","source":"","portrait":{"src":null,"alt":""},"featured":true},{"id":"item-2","quote":"The fee we agreed at the first meeting was the fee on the final invoice.","name":"Daniel Okafor","role":"Owner, Copperline Café","source":"","portrait":{"src":null,"alt":""},"featured":false},{"id":"item-3","quote":"Eight weeks from the first site visit to final drawings, which is what they told us at the start.","name":"Priya Raman","role":"Founder, Fernhill Yoga","source":"","portrait":{"src":null,"alt":""},"featured":false},{"id":"item-4","quote":"They asked how we actually cook before drawing a single cupboard. The kitchen works because of it.","name":"Ruth Avery","role":"Homeowner, Millbrook","source":"","portrait":{"src":null,"alt":""},"featured":false},{"id":"item-5","quote":"Calm, organised and honest about what our budget could and could not do.","name":"Sofia Brennan","role":"Practice manager, Old Mill Physio","source":"","portrait":{"src":null,"alt":""},"featured":false}],
		lead = "Illustrative quotes for a sample studio. Replace them with your clients’ own words, and say where each one came from.",
		variant_tone = "muted",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-testimonials-grid__root", so_o?.["root"], `so-foundation-testimonials-grid--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-testimonials-grid__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-testimonials-grid__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-testimonials-grid__eyebrow", `so-foundation-testimonials-grid--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-testimonials-grid__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-testimonials-grid__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-testimonials-grid__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-testimonials-grid__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-testimonials-grid__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-testimonials-grid__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-testimonials-grid__lead", `so-foundation-testimonials-grid--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<ul class={["so-foundation-testimonials-grid__grid", so_o?.["grid"]]}>
			{#each items ?? [] as item (item.id)}
				{#if has(item.featured)}
					<li class={["so-foundation-testimonials-grid__card-featured", so_o?.["featuredCard"], so_oi?.[item.id]?.["featuredCard"]]}>
						<blockquote class={["so-foundation-testimonials-grid__quote-block-featured"]}>
							<SoIcon name={"quote"} class={["so-foundation-testimonials-grid__quote-mark-featured"]} />
							<p class={["so-foundation-testimonials-grid__quote-featured", so_o?.["featuredQuote"], so_oi?.[item.id]?.["featuredQuote"]]}>{item.quote}</p>
						</blockquote>
						<div class={["so-foundation-testimonials-grid__person-featured"]}>
							{#if has(item.portrait)}
								<SoImage image={item.portrait} class={["so-foundation-testimonials-grid__portrait-featured"]} />
							{/if}
							<div class={["so-foundation-testimonials-grid__person-text-featured"]}>
								<cite class={["so-foundation-testimonials-grid__name-featured"]}>{item.name}</cite>
								{#if has(item.role)}
									<span class={["so-foundation-testimonials-grid__role-featured", `so-foundation-testimonials-grid--tone-${variant_tone}`]}>{item.role}</span>
								{/if}
								{#if has(item.source)}
									<span class={["so-foundation-testimonials-grid__source-featured", `so-foundation-testimonials-grid--tone-${variant_tone}`]}>{item.source}</span>
								{/if}
							</div>
						</div>
					</li>
				{/if}
				{#if !has(item.featured)}
					<li class={["so-foundation-testimonials-grid__card", so_o?.["card"], so_oi?.[item.id]?.["card"]]}>
						<blockquote class={["so-foundation-testimonials-grid__quote-block"]}>
							<SoIcon name={"quote"} class={["so-foundation-testimonials-grid__quote-mark"]} />
							<p class={["so-foundation-testimonials-grid__quote", so_o?.["quote"], so_oi?.[item.id]?.["quote"]]}>{item.quote}</p>
						</blockquote>
						<div class={["so-foundation-testimonials-grid__person"]}>
							{#if has(item.portrait)}
								<SoImage image={item.portrait} class={["so-foundation-testimonials-grid__portrait"]} />
							{/if}
							<div class={["so-foundation-testimonials-grid__person-text"]}>
								<cite class={["so-foundation-testimonials-grid__name"]}>{item.name}</cite>
								{#if has(item.role)}
									<span class={["so-foundation-testimonials-grid__role", `so-foundation-testimonials-grid--tone-${variant_tone}`]}>{item.role}</span>
								{/if}
								{#if has(item.source)}
									<span class={["so-foundation-testimonials-grid__source", `so-foundation-testimonials-grid--tone-${variant_tone}`]}>{item.source}</span>
								{/if}
							</div>
						</div>
					</li>
				{/if}
			{/each}
		</ul>
	</div>
</section>

<style>
	:global(.so-foundation-testimonials-grid__card) {
		gap: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block-start: var(--so-space-lg);
	}
	:global(.so-foundation-testimonials-grid__card-featured) {
		gap: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block-start: var(--so-space-lg);
	}
	:global(.so-foundation-testimonials-grid__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-testimonials-grid__grid) {
		column-gap: var(--so-space-xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		row-gap: var(--so-space-2xl);
	}
	:global(.so-foundation-testimonials-grid__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-testimonials-grid__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-testimonials-grid__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-testimonials-grid__lead) {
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
	:global(.so-foundation-testimonials-grid__name) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: normal;
		font-weight: 600;
	}
	:global(.so-foundation-testimonials-grid__name-featured) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: normal;
		font-weight: 600;
	}
	:global(.so-foundation-testimonials-grid__person) {
		gap: var(--so-space-sm);
		align-items: start;
		align-self: start;
		display: flex;
		flex-direction: row;
		min-width: 0;
		flex-wrap: nowrap;
	}
	:global(.so-foundation-testimonials-grid__person-featured) {
		gap: var(--so-space-sm);
		align-items: start;
		align-self: start;
		display: flex;
		flex-direction: row;
		min-width: 0;
		flex-wrap: nowrap;
	}
	:global(.so-foundation-testimonials-grid__person-text) {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:global(.so-foundation-testimonials-grid__person-text-featured) {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:global(.so-foundation-testimonials-grid__portrait) {
		aspect-ratio: 1/1;
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		min-height: 0;
		min-width: 44px;
		object-fit: cover;
		border-radius: var(--so-radius-pill);
		width: 44px;
	}
	:global(.so-foundation-testimonials-grid__portrait-featured) {
		aspect-ratio: 1/1;
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		min-height: 0;
		min-width: 44px;
		object-fit: cover;
		border-radius: var(--so-radius-pill);
		width: 44px;
	}
	:global(.so-foundation-testimonials-grid__quote) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 34em;
	}
	:global(.so-foundation-testimonials-grid__quote-block) {
		gap: var(--so-space-sm);
		align-items: start;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:global(.so-foundation-testimonials-grid__quote-block-featured) {
		gap: var(--so-space-sm);
		align-items: start;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:global(.so-foundation-testimonials-grid__quote-featured) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-size: calc(var(--so-text-h2-size) * 0.75);
		line-height: 1.3;
		max-width: 24em;
	}
	:global(.so-foundation-testimonials-grid__quote-mark) {
		color: var(--so-color-accent);
		font-size: 1.375rem;
	}
	:global(.so-foundation-testimonials-grid__quote-mark-featured) {
		color: var(--so-color-accent);
		font-size: 1.75rem;
	}
	:global(.so-foundation-testimonials-grid__role) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-testimonials-grid__role-featured) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-testimonials-grid__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-testimonials-grid__source) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-testimonials-grid__source-featured) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-testimonials-grid--tone-inverse.so-foundation-testimonials-grid__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-testimonials-grid--tone-inverse.so-foundation-testimonials-grid__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-testimonials-grid--tone-inverse.so-foundation-testimonials-grid__role) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-testimonials-grid--tone-inverse.so-foundation-testimonials-grid__role-featured) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-testimonials-grid--tone-inverse.so-foundation-testimonials-grid__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-testimonials-grid--tone-inverse.so-foundation-testimonials-grid__source) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-testimonials-grid--tone-inverse.so-foundation-testimonials-grid__source-featured) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-testimonials-grid--tone-muted.so-foundation-testimonials-grid__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-testimonials-grid__card) {
			display: grid;
			grid-row: span 2 / span 2;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-testimonials-grid__card-featured) {
			grid-column: span 2 / span 2;
			display: grid;
			grid-row: span 2 / span 2;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-testimonials-grid__grid) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-testimonials-grid__card) {
			display: grid;
			grid-row: span 2 / span 2;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-testimonials-grid__card-featured) {
			grid-column: span 2 / span 2;
			display: grid;
			grid-row: span 2 / span 2;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-testimonials-grid__grid) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		}
		:global(.so-foundation-testimonials-grid__lead) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
