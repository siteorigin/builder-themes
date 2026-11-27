<script>
	import { has } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "How we work",
		heading = "From the first visit to the last cushion",
		headingLevel = "h2",
		items = [{"id":"item-1","eyebrow":"First visit","title":"Two hours in your home, at a fixed fee","text":"We measure every room, photograph what is there and talk through how you use the space. Within the week you get a written summary and honest budget guidance, for $350.","image":{"src":null,"alt":""},"side":"end","linkLabel":"What the visit covers","link":null},{"id":"item-2","eyebrow":"Design","title":"Drawings any builder can price","text":"Measured plans, elevations and a schedule of finishes, revised with you until they are right. They are yours to keep, whether or not we manage the build.","image":{"src":null,"alt":""},"side":"start","linkLabel":"","link":null},{"id":"item-3","eyebrow":"The build","title":"Samples at home, and a note every Friday","text":"Take fabrics, tiles and timber home for a week and choose them in your own light. Once work starts, a short note each Friday says what was done and what comes next.","image":{"src":null,"alt":""},"side":"end","linkLabel":"","link":null}],
		lead = "Most projects take six to ten weeks from the first meeting to final drawings. This is what happens along the way.",
		variant_tone = "default",
		variant_shape = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-features-alternating__root", so_o?.["root"], `so-foundation-features-alternating--tone-${variant_tone}`, `so-foundation-features-alternating--shape-${variant_shape}`, className]} id={so_id}>
	<div class={["so-foundation-features-alternating__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-features-alternating__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-features-alternating__eyebrow", `so-foundation-features-alternating--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-features-alternating__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-features-alternating__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-features-alternating__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-features-alternating__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-features-alternating__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-features-alternating__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-features-alternating__lead", `so-foundation-features-alternating--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<ul class={["so-foundation-features-alternating__rows", so_o?.["rows"]]}>
			{#each items ?? [] as item (item.id)}
				<li class={["so-foundation-features-alternating__row"]}>
					<div class={["so-foundation-features-alternating__row-copy"]}>
						{#if has(item.eyebrow)}
							<p class={["so-foundation-features-alternating__row-eyebrow", `so-foundation-features-alternating--tone-${variant_tone}`]}>{item.eyebrow}</p>
						{/if}
						<h3 class={["so-foundation-features-alternating__row-title", so_o?.["rowTitle"], so_oi?.[item.id]?.["rowTitle"]]}>{item.title}</h3>
						{#if has(item.text)}
							<p class={["so-foundation-features-alternating__row-text", so_o?.["rowText"], so_oi?.[item.id]?.["rowText"], `so-foundation-features-alternating--tone-${variant_tone}`]}>{item.text}</p>
						{/if}
						{#if has(item.linkLabel)}
							<SoLink link={item.link} appearance={"text"} class={["so-foundation-features-alternating__row-link"]}>{item.linkLabel}</SoLink>
						{/if}
					</div>
					{#if item.side === "start"}
						<figure class={["so-foundation-features-alternating__frame-start"]}>
							<SoImage image={item.image} sizes="(min-width: 1024px) 700px, (min-width: 768px) 100vw, 100vw" fallbackAlt={""} class={["so-foundation-features-alternating__picture-start", `so-foundation-features-alternating--shape-${variant_shape}`]} />
						</figure>
					{/if}
					{#if item.side !== "start"}
						<figure class={["so-foundation-features-alternating__frame-end"]}>
							<SoImage image={item.image} sizes="(min-width: 1024px) 700px, (min-width: 768px) 100vw, 100vw" fallbackAlt={""} class={["so-foundation-features-alternating__picture-end", `so-foundation-features-alternating--shape-${variant_shape}`]} />
						</figure>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	:global(.so-foundation-features-alternating__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-features-alternating__frame-end) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		min-width: 0px;
		overflow: clip;
		border-radius: var(--so-radius-lg);
	}
	:global(.so-foundation-features-alternating__frame-start) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		min-width: 0px;
		overflow: clip;
		border-radius: var(--so-radius-lg);
	}
	:global(.so-foundation-features-alternating__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:global(.so-foundation-features-alternating__inner) {
		gap: var(--so-space-3xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-features-alternating__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-features-alternating__lead) {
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
	:global(.so-foundation-features-alternating__picture-end) {
		aspect-ratio: 3/2;
		object-fit: cover;
		width: 100%;
	}
	:global(.so-foundation-features-alternating__picture-start) {
		aspect-ratio: 3/2;
		object-fit: cover;
		width: 100%;
	}
	:global(.so-foundation-features-alternating__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-features-alternating__row) {
		align-items: center;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		row-gap: var(--so-space-lg);
	}
	:global(.so-foundation-features-alternating__row-copy) {
		gap: 0;
		align-items: start;
		display: flex;
		flex-direction: column;
		min-width: 0px;
	}
	:global(.so-foundation-features-alternating__row-eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		margin-block-end: var(--so-space-xs);
	}
	:global(.so-foundation-features-alternating__row-link) {
		justify-content: start;
		margin-block-start: var(--so-space-sm);
		min-height: 44px;
		text-align: start;
		width: fit-content;
	}
	:global(.so-foundation-features-alternating__row-text) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-sm);
		max-width: 30em;
		white-space: pre-line;
	}
	:global(.so-foundation-features-alternating__row-title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 16em;
		text-wrap: balance;
	}
	:global(.so-foundation-features-alternating__rows) {
		gap: var(--so-space-3xl);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-features-alternating--tone-inverse.so-foundation-features-alternating__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-features-alternating--tone-inverse.so-foundation-features-alternating__lead) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-features-alternating--tone-inverse.so-foundation-features-alternating__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-features-alternating--tone-inverse.so-foundation-features-alternating__row-eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-features-alternating--tone-inverse.so-foundation-features-alternating__row-text) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-features-alternating--tone-muted.so-foundation-features-alternating__root) {
		background: var(--so-color-surface-alt);
	}
	:global(.so-foundation-features-alternating--shape-square.so-foundation-features-alternating__picture-end) {
		aspect-ratio: 1/1;
	}
	:global(.so-foundation-features-alternating--shape-square.so-foundation-features-alternating__picture-start) {
		aspect-ratio: 1/1;
	}
	:global(.so-foundation-features-alternating--shape-wide.so-foundation-features-alternating__picture-end) {
		aspect-ratio: 16/9;
	}
	:global(.so-foundation-features-alternating--shape-wide.so-foundation-features-alternating__picture-start) {
		aspect-ratio: 16/9;
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-features-alternating__row) {
			row-gap: var(--so-space-xl);
		}
		:global(.so-foundation-features-alternating__rows) {
			gap: var(--so-space-section);
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-features-alternating__frame-end) {
			grid-column: span 7 / span 7;
		}
		:global(.so-foundation-features-alternating__frame-start) {
			grid-column: span 7 / span 7;
			order: -1;
		}
		:global(.so-foundation-features-alternating__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-features-alternating__row) {
			column-gap: var(--so-space-3xl);
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:global(.so-foundation-features-alternating__row-copy) {
			grid-column: span 5 / span 5;
		}
		:global(.so-foundation-features-alternating__rows) {
			gap: var(--so-space-section);
		}
	}
</style>
