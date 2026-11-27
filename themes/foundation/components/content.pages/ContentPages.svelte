<script>
	import { fill as so_fill } from "../runtime/visitor-text.js";
	import { filterCategories } from "../runtime/util.js";
	import { filterKey } from "../runtime/util.js";
	import { has } from "../runtime/util.js";
	import { visitorText as so_visitorText } from "../runtime/visitor-text.js";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "",
		heading = "Selected work",
		headingLevel = "h2",
		items = [],
		lead = "",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
	let so_filter_0 = $state(null);
	const so_filter_0_rows = $derived(has(items) ? (items ?? []).filter((item) => has(item.pageLink) && (has(item.title))) : []);
	const so_filter_0_options = $derived(filterCategories(so_filter_0_rows, "group"));
	const so_filter_0_on = $derived(so_filter_0_options.length > 1);
	const so_filter_0_active = $derived(so_filter_0_on && so_filter_0_options.some((o) => o.key === so_filter_0) ? so_filter_0 : null);
	const so_filter_0_count = $derived(so_filter_0_active === null ? so_filter_0_rows.length : so_filter_0_rows.filter((item) => filterKey(item.group) === so_filter_0_active).length);
	const so_text = so_visitorText();
	let so_filter_ready = $state(false);
	$effect(() => {
		so_filter_ready = true;
	});
</script>

<section class={["so-foundation-content-pages__root", so_o?.["root"], `so-foundation-content-pages--tone-${variant_tone}`, `so-foundation-content-pages--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-content-pages__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-content-pages__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-content-pages__eyebrow", `so-foundation-content-pages--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-content-pages__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-content-pages__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-content-pages__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-content-pages__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-content-pages__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-content-pages__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-content-pages__lead", `so-foundation-content-pages--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(items)}
			{#if so_filter_0_on}
				<div class="so-filter" role="group" aria-label={so_text().filterLabel}>
					<button type="button" class="so-filter__pill" aria-pressed={so_filter_0_active === null} disabled={!so_filter_ready} onclick={() => (so_filter_0 = null)}>{so_text().filterAll}</button>
					{#each so_filter_0_options as so_filter_0_option (so_filter_0_option.key)}
						<button type="button" class="so-filter__pill" aria-pressed={so_filter_0_active === so_filter_0_option.key} disabled={!so_filter_ready} onclick={() => (so_filter_0 = so_filter_0_option.key)}>{so_filter_0_option.label}</button>
					{/each}
					<p class="so-filter__status so-visually-hidden" role="status">{so_fill(so_filter_0_count === 1 ? so_text().filterOne : so_text().filterMany, { count: so_filter_0_count })}</p>
				</div>
			{/if}
			<ul class={["so-foundation-content-pages__grid", so_o?.["grid"], `so-foundation-content-pages--layout-${variant_layout}`]}>
				{#each items ?? [] as item (item.id)}
					{#if has(item.pageLink)}
						{#if has(item.title)}
							<li class={["so-foundation-content-pages__card-item", so_filter_0_active !== null && filterKey(item.group) !== so_filter_0_active && "so-filter-off"]}>
								{#if has(item.title)}
									<div class={["so-foundation-content-pages__card", so_o?.["card"], so_oi?.[item.id]?.["card"]]}>
										{#if has(item.image)}
											<SoImage image={item.image} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={["so-foundation-content-pages__card-image", so_o?.["cardImage"], so_oi?.[item.id]?.["cardImage"]]} />
										{/if}
										<SoLink link={item.pageLink} appearance={"plain"} class={["so-foundation-content-pages__card-title", so_o?.["cardTitle"], so_oi?.[item.id]?.["cardTitle"]]}>{item.title}</SoLink>
										{#if has(item.description)}
											<p class={["so-foundation-content-pages__card-text", so_o?.["cardText"], so_oi?.[item.id]?.["cardText"], `so-foundation-content-pages--tone-${variant_tone}`]}>{item.description}</p>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-content-pages__card) {
		gap: var(--so-space-sm);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-content-pages__card-image) {
		aspect-ratio: 4/3;
		margin-block-end: var(--so-space-xs);
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:global(.so-foundation-content-pages__card-text) {
		color: var(--so-color-muted);
	}
	:global(.so-foundation-content-pages__card-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-content-pages__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-content-pages__grid) {
		gap: var(--so-space-xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-content-pages__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-content-pages__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-content-pages__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-content-pages__lead) {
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
	:global(.so-foundation-content-pages__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-content-pages--tone-inverse.so-foundation-content-pages__card-text) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-pages--tone-inverse.so-foundation-content-pages__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-pages--tone-inverse.so-foundation-content-pages__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-pages--tone-inverse.so-foundation-content-pages__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-content-pages--tone-muted.so-foundation-content-pages__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-content-pages__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-content-pages__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:global(.so-foundation-content-pages__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-content-pages--layout-two-columns.so-foundation-content-pages__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Items a list's category filter hides on screen, its buttons, which print leaves out, and its status, read out only. */
	@media not print {
		:global(.so-filter-off:not(#so-print)) { display: none !important; }
	}
	@media print {
		:global(.so-filter:not(#so-print)) { display: none !important; }
	}
	:global(.so-filter__status) { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
</style>
