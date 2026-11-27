<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "What we do",
		heading = "Services shaped around your project",
		headingLevel = "h2",
		items = [{"id":"item-1","icon":"compass","title":"Design consultation","description":"A two-hour visit to your home. We walk each room with you and leave a written list of priorities.","linkLabel":"","link":null},{"id":"item-2","icon":"ruler","title":"Space planning","description":"Measured drawings and furniture layouts, so you can see how a room works before anything is moved.","linkLabel":"","link":null},{"id":"item-3","icon":"pen-tool","title":"Interior design","description":"Materials, colour and lighting chosen with you over focused reviews, then set out in one schedule.","linkLabel":"","link":null},{"id":"item-4","icon":"house","title":"Kitchens and bathrooms","description":"Joinery, tiling and fittings drawn to the millimetre and priced by the trades we work with.","linkLabel":"","link":null},{"id":"item-5","icon":"sofa","title":"Sourcing","description":"Furniture, fabrics and lamps ordered at trade prices, with every delivery tracked for you.","linkLabel":"","link":null},{"id":"item-6","icon":"hammer","title":"Project management","description":"We coordinate the builders and makers and send you a short update every week until handover.","linkLabel":"","link":null}],
		lead = "Take one service on its own or the whole project from first visit to handover. Every stage has a fixed fee, agreed before work begins.",
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-features-grid__root", so_o?.["root"], `so-foundation-features-grid--tone-${variant_tone}`, `so-foundation-features-grid--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-features-grid__inner", `so-foundation-features-grid--layout-${variant_layout}`]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-features-grid__intro", `so-foundation-features-grid--layout-${variant_layout}`]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-features-grid__eyebrow", `so-foundation-features-grid--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-features-grid__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-features-grid__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-features-grid__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-features-grid__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-features-grid__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-features-grid__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-features-grid__lead", `so-foundation-features-grid--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={["so-foundation-features-grid__grid", so_o?.["grid"], `so-foundation-features-grid--layout-${variant_layout}`]}>
				{#each items ?? [] as item (item.id)}
					<li class={["so-foundation-features-grid__card", so_o?.["card"], so_oi?.[item.id]?.["card"], `so-foundation-features-grid--layout-${variant_layout}`]}>
						<div class={["so-foundation-features-grid__card-icon-wrap"]}>
							<SoIcon name={item.icon} class={["so-foundation-features-grid__card-icon", so_o?.["cardIcon"], so_oi?.[item.id]?.["cardIcon"]]} />
						</div>
						<h3 class={["so-foundation-features-grid__card-title", so_o?.["cardTitle"], so_oi?.[item.id]?.["cardTitle"]]}>{item.title}</h3>
						<p class={["so-foundation-features-grid__card-text"]}>{item.description}</p>
						{#if has(item.linkLabel)}
							<SoLink link={item.link} appearance={"text"} class={["so-foundation-features-grid__card-link"]}>{item.linkLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-features-grid__card) {
		align-items: start;
		border-block-end: var(--so-border-default);
		border-inline-end: var(--so-border-default);
		color: var(--so-color-text);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		margin-block-end: -1px;
		margin-inline-end: -1px;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		grid-template-rows: subgrid;
		grid-row: span 4;
	}
	:global(.so-foundation-features-grid__card-icon-wrap) {
		align-items: center;
		color: var(--so-color-brand);
		font-size: 1.2rem;
		display: flex;
		flex-direction: row;
		margin-block-end: var(--so-space-md);
	}
	:global(.so-foundation-features-grid__card-link) {
		justify-content: start;
		margin-block-start: var(--so-space-md);
		min-height: 44px;
		text-align: start;
		width: fit-content;
	}
	:global(.so-foundation-features-grid__card-text) {
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
	}
	:global(.so-foundation-features-grid__card-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-features-grid__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-features-grid__grid) {
		background: var(--so-color-surface);
		border: var(--so-border-default);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	:global(.so-foundation-features-grid__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-features-grid__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-features-grid__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-features-grid__lead) {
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
	:global(.so-foundation-features-grid__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-features-grid--tone-inverse.so-foundation-features-grid__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-features-grid--tone-inverse.so-foundation-features-grid__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-features-grid--tone-inverse.so-foundation-features-grid__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-features-grid--tone-muted.so-foundation-features-grid__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-features-grid__card) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-features-grid__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-features-grid--layout-sticky-split.so-foundation-features-grid__grid) {
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}
		:global(.so-foundation-features-grid--layout-sticky-split.so-foundation-features-grid__inner) {
			align-items: start;
			column-gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
			display: grid;
		}
		:global(.so-foundation-features-grid--layout-sticky-split.so-foundation-features-grid__intro) {
			align-self: start;
			inset: calc(var(--so-header-offset, 4.5rem) + 1.5rem) auto auto auto;
			position: sticky;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-features-grid__card) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-features-grid__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:global(.so-foundation-features-grid__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-features-grid--layout-four-columns.so-foundation-features-grid__card) {
			padding-inline: var(--so-space-lg);
		}
		:global(.so-foundation-features-grid--layout-four-columns.so-foundation-features-grid__grid) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:global(.so-foundation-features-grid--layout-sticky-split.so-foundation-features-grid__grid) {
			grid-template-columns: repeat(1, minmax(0, 1fr));
		}
		:global(.so-foundation-features-grid--layout-sticky-split.so-foundation-features-grid__inner) {
			align-items: start;
			column-gap: var(--so-space-3xl);
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr);
			display: grid;
		}
		:global(.so-foundation-features-grid--layout-sticky-split.so-foundation-features-grid__intro) {
			align-self: start;
			inset: calc(var(--so-header-offset, 4.5rem) + 1.5rem) auto auto auto;
			position: sticky;
		}
		:global(.so-foundation-features-grid--layout-two-columns.so-foundation-features-grid__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
