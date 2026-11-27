<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";

	let {
		eyebrow = "Questions",
		heading = "What clients ask before we start",
		headingLevel = "h2",
		items = [{"id":"item-1","question":"What happens at a consultation visit?","answer":"After a free first call, we spend two hours in your home, looking at the space and how you use it. Within the week you get a written summary and guidance on budget, for a fixed $350."},{"id":"item-2","question":"How long does a typical project take?","answer":"Most design projects take six to ten weeks from the first meeting to final drawings. We agree a schedule with you at the start."},{"id":"item-3","question":"How are your fees calculated?","answer":"We quote a fixed fee for each stage once we understand the scope, so you always know the cost before work begins."},{"id":"item-4","question":"Do you work outside the local area?","answer":"Yes. We regularly work across the region and can arrange remote consultations for early planning."},{"id":"item-5","question":"Can you recommend builders?","answer":"We work with a small group of trusted contractors and are happy to introduce them, or to work with your own builder."}],
		lead = "If yours is not here, email the studio and we will reply within two working days.",
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-faq-list__root", so_o?.["root"], `so-foundation-faq-list--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-faq-list__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-faq-list__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-faq-list__eyebrow", `so-foundation-faq-list--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-faq-list__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-faq-list__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-faq-list__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-faq-list__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-faq-list__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-faq-list__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-faq-list__lead", `so-foundation-faq-list--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		{#if has(items)}
			<div class={["so-foundation-faq-list__list"]}>
				{#each items ?? [] as item (item.id)}
					<details class={["so-foundation-faq-list__item", so_o?.["item"], so_oi?.[item.id]?.["item"]]}>
						<summary class={["so-foundation-faq-list__summary", "so-group"]}>
							<span class={["so-foundation-faq-list__question", so_o?.["question"], so_oi?.[item.id]?.["question"]]}>{item.question}</span>
							<span class={["so-foundation-faq-list__toggle-mark"]}>
								<SoIcon name={"plus"} class={["so-foundation-faq-list__toggle-icon", `so-foundation-faq-list--tone-${variant_tone}`]} />
							</span>
						</summary>
						<p class={["so-foundation-faq-list__answer", so_o?.["answer"], so_oi?.[item.id]?.["answer"], `so-foundation-faq-list--tone-${variant_tone}`]}>{item.answer}</p>
					</details>
					<hr class={["so-foundation-faq-list__item-divider", "so-divider"]} />
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	:global(.so-foundation-faq-list__answer) {
		color: var(--so-color-muted);
		margin-block-end: var(--so-space-lg);
		margin-block-start: calc(var(--so-space-md) * -1);
		max-width: 30em;
		white-space: pre-line;
	}
	:global(.so-foundation-faq-list__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-faq-list__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-faq-list__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-faq-list__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-faq-list__item-divider) {
		border: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:global(.so-foundation-faq-list__lead) {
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
	:global(.so-foundation-faq-list__list) {
		gap: 0;
		border: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-faq-list__question) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-faq-list__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-faq-list__summary) {
		gap: var(--so-space-lg);
		align-items: start;
		border: 0;
		justify-content: space-between;
		display: flex;
		flex-direction: row;
		padding-block: var(--so-space-lg);
	}
	:global(.so-foundation-faq-list__toggle-icon) {
		color: var(--so-color-muted);
		font-size: 1rem;
	}
	:global(.so-foundation-faq-list__toggle-mark) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		align-items: center;
		flex-shrink: 0;
		display: flex;
		flex-direction: row;
		height: 1lh;
	}
	:global(.so-foundation-faq-list--tone-inverse.so-foundation-faq-list__answer) {
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-faq-list--tone-inverse.so-foundation-faq-list__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-faq-list--tone-inverse.so-foundation-faq-list__lead) {
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-faq-list--tone-inverse.so-foundation-faq-list__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-faq-list--tone-inverse.so-foundation-faq-list__toggle-icon) {
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-faq-list--tone-muted.so-foundation-faq-list__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-faq-list__inner) {
			gap: var(--so-space-3xl);
			align-items: start;
			display: flex;
			flex-direction: row;
		}
		:global(.so-foundation-faq-list__intro) {
			flex-grow: 1;
			min-width: 0;
			width: 0;
		}
		:global(.so-foundation-faq-list__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-faq-list__list) {
			flex-grow: 2;
			min-width: 0;
			width: 0;
		}
	}
	@media (hover: hover) {
		:global(:where(.so-group:is(:hover, .so-action:hover > *)) .so-foundation-faq-list__toggle-icon:not(:where(.so-group:is(:hover, .so-action:hover > *) .so-group:not(:hover, .so-action:hover > *) *))) {
			color: var(--so-color-text);
		}
		:global(:where(.so-group:is(:hover, .so-action:hover > *)) .so-foundation-faq-list--tone-inverse.so-foundation-faq-list__toggle-icon:not(:where(.so-group:is(:hover, .so-action:hover > *) .so-group:not(:hover, .so-action:hover > *) *))) {
			color: var(--so-color-accent);
		}
	}
</style>
