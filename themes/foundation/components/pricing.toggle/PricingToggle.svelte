<script>
	import { has } from "../runtime/util.js";
	import SoLink from "../runtime/Link.svelte";
	import SoRichText from "../runtime/RichText.svelte";

	let {
		annualLabel = "Annual",
		eyebrow = "Memberships",
		heading = "Train on your schedule",
		headingLevel = "h2",
		lead = "Pay month to month, or pay for the year and get two months free.",
		monthlyLabel = "Monthly",
		plans = [{"id":"item-1","name":"Off-peak","description":"Weekday daytime access for flexible schedules.","badge":"","monthlyPrice":"$29","monthlyNote":"per month","annualPrice":"$290","annualNote":"per year, billed once","features":[{"type":"check","items":[[{"text":"Gym floor 9am – 4pm"}],[{"text":"Two classes a week"}],[{"text":"Locker and towel"}]]}],"actionLabel":"Join off-peak","actionLink":{"href":"mailto:hello@example.com"}},{"id":"item-2","name":"Anytime","description":"Every class and every hour we are open.","badge":"Recommended","monthlyPrice":"$49","monthlyNote":"per month","annualPrice":"$490","annualNote":"per year, billed once","features":[{"type":"check","items":[[{"text":"Open 5am – 11pm"}],[{"text":"Unlimited classes"}],[{"text":"One guest pass a month"}],[{"text":"Locker and towel"}]]}],"actionLabel":"Join anytime","actionLink":{"href":"mailto:hello@example.com"}},{"id":"item-3","name":"Coached","description":"Anytime access with a coach in your corner.","badge":"","monthlyPrice":"$119","monthlyNote":"per month","annualPrice":"$1,190","annualNote":"per year, billed once","features":[{"type":"check","items":[[{"text":"Everything in Anytime"}],[{"text":"Two personal sessions a month"}],[{"text":"A training plan reviewed monthly"}]]}],"actionLabel":"Meet a coach","actionLink":{"href":"mailto:hello@example.com"}}],
		switchLabel = "Billing period",
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
	let so_state_billing = $state("monthly");
</script>

<section class={["so-foundation-pricing-toggle__root", so_o?.["root"], `so-foundation-pricing-toggle--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-pricing-toggle__inner"]}>
		<div class={["so-foundation-pricing-toggle__top"]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={["so-foundation-pricing-toggle__intro"]}>
					{#if has(eyebrow)}
						<p class={["so-foundation-pricing-toggle__eyebrow", `so-foundation-pricing-toggle--tone-${variant_tone}`]}>{eyebrow}</p>
					{/if}
					{#if has(heading)}
						{#if headingLevel === "h1"}
							<h1 class={["so-foundation-pricing-toggle__heading", so_o?.["heading"]]}>{heading}</h1>
						{:else if headingLevel === "h3"}
							<h3 class={["so-foundation-pricing-toggle__heading", so_o?.["heading"]]}>{heading}</h3>
						{:else if headingLevel === "h4"}
							<h4 class={["so-foundation-pricing-toggle__heading", so_o?.["heading"]]}>{heading}</h4>
						{:else if headingLevel === "h5"}
							<h5 class={["so-foundation-pricing-toggle__heading", so_o?.["heading"]]}>{heading}</h5>
						{:else if headingLevel === "h6"}
							<h6 class={["so-foundation-pricing-toggle__heading", so_o?.["heading"]]}>{heading}</h6>
						{:else}
							<h2 class={["so-foundation-pricing-toggle__heading", so_o?.["heading"]]}>{heading}</h2>
						{/if}
					{/if}
					{#if has(lead)}
						<p class={["so-foundation-pricing-toggle__lead", `so-foundation-pricing-toggle--tone-${variant_tone}`]}>{lead}</p>
					{/if}
				</div>
			{/if}
			<div class={["so-foundation-pricing-toggle__switch", "so-choice-group", so_o?.["switch"]]} role="group" aria-label={has(switchLabel) ? switchLabel : "Billing period"}>
				<SoLink link={null} appearance={"secondary"} class={["so-foundation-pricing-toggle__monthly-button"]} so_control onclick={() => (so_state_billing = "monthly")} aria-pressed={so_state_billing === "monthly"}>{(has(monthlyLabel) ? monthlyLabel : "Monthly")}</SoLink>
				<SoLink link={null} appearance={"secondary"} class={["so-foundation-pricing-toggle__annual-button"]} so_control onclick={() => (so_state_billing = "annual")} aria-pressed={so_state_billing === "annual"}>{(has(annualLabel) ? annualLabel : "Annual")}</SoLink>
			</div>
		</div>
		<ul class={["so-foundation-pricing-toggle__grid", so_o?.["grid"]]}>
			{#each plans ?? [] as item (item.id)}
				<li class={["so-foundation-pricing-toggle__plan", so_o?.["plan"], so_oi?.[item.id]?.["plan"]]}>
					{#if has(item.badge)}
						<span class={["so-foundation-pricing-toggle__plan-lift"]}></span>
					{/if}
					<div class={["so-foundation-pricing-toggle__plan-head"]}>
						<div class={["so-foundation-pricing-toggle__plan-title-row"]}>
							<h3 class={["so-foundation-pricing-toggle__plan-name"]}>{item.name}</h3>
							{#if has(item.badge)}
								<span class={["so-foundation-pricing-toggle__badge"]}>{item.badge}</span>
							{/if}
						</div>
						{#if has(item.description)}
							<p class={["so-foundation-pricing-toggle__plan-text"]}>{item.description}</p>
						{/if}
					</div>
					<div class={["so-foundation-pricing-toggle__prices"]}>
						{#if has(item.monthlyPrice) || has(item.monthlyNote)}
							<p class={["so-foundation-pricing-toggle__monthly-price-row", !(so_state_billing === "monthly") && "so-choice-off"]}>
								{#if has(item.monthlyPrice)}
									<span class={["so-foundation-pricing-toggle__monthly-price"]}>{item.monthlyPrice}</span>
								{/if}
								{#if has(item.monthlyNote)}
									<span class={["so-foundation-pricing-toggle__monthly-note"]}>{item.monthlyNote}</span>
								{/if}
							</p>
						{/if}
						{#if has(item.annualPrice) || has(item.annualNote)}
							<p class={["so-foundation-pricing-toggle__annual-price-row", !(so_state_billing === "annual") && "so-choice-off"]}>
								{#if has(item.annualPrice)}
									<span class={["so-foundation-pricing-toggle__annual-price"]}>{item.annualPrice}</span>
								{/if}
								{#if has(item.annualNote)}
									<span class={["so-foundation-pricing-toggle__annual-note"]}>{item.annualNote}</span>
								{/if}
							</p>
						{/if}
					</div>
					{#if has(item.features)}
						<SoRichText value={item.features} class={["so-foundation-pricing-toggle__features"]} />
					{/if}
					{#if has(item.actionLabel)}
						<div class={["so-foundation-pricing-toggle__plan-actions"]}>
							{#if has(item.badge)}
								<SoLink link={item.actionLink} appearance={"primary"} class={["so-foundation-pricing-toggle__plan-action"]}>{item.actionLabel}</SoLink>
							{/if}
							{#if !has(item.badge)}
								<SoLink link={item.actionLink} appearance={"secondary"} class={["so-foundation-pricing-toggle__plan-action-secondary"]}>{item.actionLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	:global(.so-foundation-pricing-toggle__annual-button) {
		flex-grow: 1;
	}
	:global(.so-foundation-pricing-toggle__annual-note) {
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
	:global(.so-foundation-pricing-toggle__annual-price) {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-toggle__annual-price-row) {
		align-items: baseline;
		column-gap: var(--so-space-xs);
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-2xs);
		flex-wrap: wrap;
	}
	:global(.so-foundation-pricing-toggle__badge) {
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
	:global(.so-foundation-pricing-toggle__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-pricing-toggle__features) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		margin-block-start: var(--so-space-xs);
	}
	:global(.so-foundation-pricing-toggle__grid) {
		gap: var(--so-space-lg);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-pricing-toggle__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-pricing-toggle__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-pricing-toggle__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-pricing-toggle__lead) {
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
	:global(.so-foundation-pricing-toggle__monthly-button) {
		flex-grow: 1;
	}
	:global(.so-foundation-pricing-toggle__monthly-note) {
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
	:global(.so-foundation-pricing-toggle__monthly-price) {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-toggle__monthly-price-row) {
		align-items: baseline;
		column-gap: var(--so-space-xs);
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-2xs);
		flex-wrap: wrap;
	}
	:global(.so-foundation-pricing-toggle__plan) {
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
	:global(.so-foundation-pricing-toggle__plan-action) {
		width: 100%;
	}
	:global(.so-foundation-pricing-toggle__plan-action-secondary) {
		width: 100%;
	}
	:global(.so-foundation-pricing-toggle__plan-actions) {
		align-items: stretch;
		display: flex;
		flex-direction: column;
		margin-block-start: var(--so-space-xs);
	}
	:global(.so-foundation-pricing-toggle__plan-head) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-toggle__plan-lift) {
		border: 1px solid var(--so-color-brand);
		inset: -1px;
		position: absolute;
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
		z-index: -1;
	}
	:global(.so-foundation-pricing-toggle__plan-name) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-pricing-toggle__plan-text) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-pricing-toggle__plan-title-row) {
		gap: var(--so-space-xs);
		align-items: center;
		justify-content: space-between;
		display: flex;
		flex-direction: row;
		flex-wrap: wrap;
	}
	:global(.so-foundation-pricing-toggle__prices) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-toggle__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-pricing-toggle__switch) {
		gap: var(--so-space-2xs);
		background: color-mix(in srgb, currentColor 5%, transparent);
		display: flex;
		flex-direction: row;
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-2xs);
		border-radius: var(--so-radius-pill);
		flex-wrap: wrap;
	}
	:global(.so-foundation-pricing-toggle__top) {
		gap: var(--so-space-xl);
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-toggle--tone-inverse.so-foundation-pricing-toggle__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-toggle--tone-inverse.so-foundation-pricing-toggle__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-toggle--tone-inverse.so-foundation-pricing-toggle__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-pricing-toggle--tone-muted.so-foundation-pricing-toggle__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-pricing-toggle__plan) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:global(.so-foundation-pricing-toggle__plan-action) {
			width: fit-content;
		}
		:global(.so-foundation-pricing-toggle__plan-action-secondary) {
			width: fit-content;
		}
		:global(.so-foundation-pricing-toggle__plan-actions) {
			align-items: start;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-pricing-toggle__grid) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		}
		:global(.so-foundation-pricing-toggle__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-pricing-toggle__plan) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
			grid-row: span 4;
			grid-template-rows: subgrid;
			isolation: isolate;
		}
		:global(.so-foundation-pricing-toggle__plan-actions) {
			grid-row: 4;
		}
	}
</style>
