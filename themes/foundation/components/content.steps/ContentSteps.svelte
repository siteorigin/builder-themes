<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		actionLabel = "Book a home visit",
		actionLink = null,
		eyebrow = "How it works",
		heading = "What happens after you get in touch",
		headingLevel = "h2",
		lead = "Four steps from a first call to a finished room. Each has a fixed fee, agreed before it starts.",
		steps = [{"id":"item-1","icon":"phone","title":"A short call","description":"Fifteen minutes on the phone about your rooms, your timing and a rough budget."},{"id":"item-2","icon":"ruler","title":"A visit to your home","description":"Two hours at a fixed fee. We measure, listen and leave you a written list of priorities."},{"id":"item-3","icon":"pen-tool","title":"Design and drawings","description":"Six to ten weeks of plans, finishes and focused reviews, ending in drawings a builder can price."},{"id":"item-4","icon":"house","title":"Build and handover","description":"We manage the trades, send a short update every week and walk you through the finished rooms."}],
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-content-steps__root", so_o?.["root"], `so-foundation-content-steps--tone-${variant_tone}`, `so-foundation-content-steps--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-content-steps__inner", `so-foundation-content-steps--layout-${variant_layout}`]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-content-steps__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-content-steps__eyebrow", `so-foundation-content-steps--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-content-steps__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-content-steps__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-content-steps__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-content-steps__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-content-steps__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-content-steps__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-content-steps__lead", `so-foundation-content-steps--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(steps)}
			<ol class={["so-foundation-content-steps__steps", `so-foundation-content-steps--layout-${variant_layout}`]}>
				{#each steps ?? [] as item (item.id)}
					<li class={["so-foundation-content-steps__step", `so-foundation-content-steps--layout-${variant_layout}`]}>
						<div class={["so-foundation-content-steps__marker-row"]}>
							<div class={["so-foundation-content-steps__rule", `so-foundation-content-steps--layout-${variant_layout}`]}></div>
							<div class={["so-foundation-content-steps__marker", so_o?.["marker"], so_oi?.[item.id]?.["marker"], `so-foundation-content-steps--tone-${variant_tone}`]}>
								<SoIcon name={item.icon} class={["so-foundation-content-steps__marker-icon"]} />
							</div>
						</div>
						<div class={["so-foundation-content-steps__step-body", `so-foundation-content-steps--layout-${variant_layout}`]}>
							<h3 class={["so-foundation-content-steps__step-title", so_o?.["stepTitle"], so_oi?.[item.id]?.["stepTitle"], `so-foundation-content-steps--layout-${variant_layout}`]}>{item.title}</h3>
							{#if has(item.description)}
								<p class={["so-foundation-content-steps__step-text", so_o?.["stepText"], so_oi?.[item.id]?.["stepText"], `so-foundation-content-steps--tone-${variant_tone}`]}>{item.description}</p>
							{/if}
						</div>
					</li>
				{/each}
			</ol>
		{/if}
		{#if has(actionLabel)}
			<SoLink link={actionLink} appearance={"primary"} class={["so-foundation-content-steps__action", so_o?.["action"]]}>{actionLabel}</SoLink>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-content-steps__action) {
		margin-block-start: calc(var(--so-space-xl) - var(--so-space-2xl));
		width: fit-content;
	}
	:global(.so-foundation-content-steps__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-content-steps__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-content-steps__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-content-steps__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-content-steps__lead) {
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
	:global(.so-foundation-content-steps__marker) {
		align-items: center;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		color: var(--so-color-brand);
		flex-shrink: 0;
		font-size: 1rem;
		justify-content: center;
		display: flex;
		flex-direction: row;
		min-height: 40px;
		border-radius: var(--so-radius-pill);
		width: 40px;
	}
	:global(.so-foundation-content-steps__marker-row) {
		align-items: center;
		flex-shrink: 0;
		display: flex;
		flex-direction: row;
	}
	:global(.so-foundation-content-steps__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-content-steps__step) {
		gap: var(--so-space-md);
		align-items: start;
		display: flex;
		flex-direction: row;
		min-width: 0px;
	}
	:global(.so-foundation-content-steps__step-body) {
		flex-grow: 1;
		display: flex;
		flex-direction: column;
		min-width: 0px;
	}
	:global(.so-foundation-content-steps__step-text) {
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
	}
	:global(.so-foundation-content-steps__step-title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-content-steps__steps) {
		gap: var(--so-space-xl);
		display: flex;
		flex-direction: column;
		min-width: 0px;
	}
	:global(.so-foundation-content-steps--tone-inverse.so-foundation-content-steps__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-steps--tone-inverse.so-foundation-content-steps__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-steps--tone-inverse.so-foundation-content-steps__marker) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-steps--tone-inverse.so-foundation-content-steps__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-content-steps--tone-inverse.so-foundation-content-steps__step-text) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-steps--tone-muted.so-foundation-content-steps__root) {
		background: var(--so-color-surface-alt);
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-content-steps__action) {
			width: 100%;
		}
		:global(.so-foundation-content-steps__rule:not(:where(.so-shown--foundation-content-steps, .so-shown--foundation-content-steps-phone))) {
			display: none;
		}
		:global(.so-foundation-content-steps__step-title) {
			margin-block-start: calc((40px - 1lh) / 2);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-content-steps__rule:not(:where(.so-shown--foundation-content-steps, .so-shown--foundation-content-steps-tablet))) {
			display: none;
		}
		:global(.so-foundation-content-steps__step-title) {
			margin-block-start: calc((40px - 1lh) / 2);
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-content-steps__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-content-steps__rule) {
			background: color-mix(in srgb, currentColor 16%, transparent);
			flex-shrink: 0;
			height: 1px;
			margin-inline-end: var(--so-space-xs);
			margin-inline-start: calc(-100% - var(--so-space-xl) + 40px + var(--so-space-xs));
			width: calc(100% + var(--so-space-xl) - 40px - 2 * var(--so-space-xs));
		}
		:global(.so-foundation-content-steps__step) {
			grid-template-columns: repeat(1, minmax(0, 1fr));
			display: grid;
			row-gap: 0;
			grid-template-rows: subgrid;
			grid-row: span 3;
		}
		:global(.so-foundation-content-steps__step-body) {
			grid-template-columns: repeat(1, minmax(0, 1fr));
			display: grid;
			row-gap: 0;
			grid-template-rows: subgrid;
			grid-row: span 2;
		}
		:global(.so-foundation-content-steps__step-title) {
			margin-block-start: var(--so-space-lg);
		}
		:global(.so-foundation-content-steps__steps) {
			column-gap: var(--so-space-xl);
			display: grid;
			overflow: hidden;
			row-gap: 0;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-rows: repeat(3, auto);
		}
		:global(.so-foundation-content-steps--layout-split.so-foundation-content-steps__inner) {
			align-items: start;
			column-gap: var(--so-space-3xl);
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			display: grid;
			grid-template-rows: auto 1fr;
		}
		:global(.so-foundation-content-steps--layout-split.so-foundation-content-steps__rule:not(:where(.so-shown--foundation-content-steps, .so-shown--foundation-content-steps-desktop))) {
			display: none;
		}
		:global(.so-foundation-content-steps--layout-split.so-foundation-content-steps__step) {
			gap: var(--so-space-md);
			align-items: start;
			display: flex;
			flex-direction: row;
		}
		:global(.so-foundation-content-steps--layout-split.so-foundation-content-steps__step-body) {
			display: flex;
			flex-direction: column;
		}
		:global(.so-foundation-content-steps--layout-split.so-foundation-content-steps__step-title) {
			margin-block-start: calc((40px - 1lh) / 2);
		}
		:global(.so-foundation-content-steps--layout-split.so-foundation-content-steps__steps) {
			gap: var(--so-space-xl);
			display: flex;
			flex-direction: column;
			overflow: visible;
			grid-row: span 2 / span 2;
		}
	}
</style>
