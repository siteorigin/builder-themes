<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		excludedLabel = "Not included",
		eyebrow = "Compare packages",
		features = [{"id":"item-1","feature":"Site visit","detail":"Two hours at your home, with measurements","one":"included","oneNote":"","two":"included","twoNote":"","three":"included","threeNote":""},{"id":"item-2","feature":"Written summary and budget guidance","detail":"","one":"included","oneNote":"","two":"included","twoNote":"","three":"included","threeNote":""},{"id":"item-3","feature":"Concept and detailed design","detail":"","one":"excluded","oneNote":"","two":"included","twoNote":"","three":"included","threeNote":""},{"id":"item-4","feature":"Materials and finishes schedule","detail":"","one":"excluded","oneNote":"","two":"included","twoNote":"","three":"included","threeNote":""},{"id":"item-5","feature":"Review meetings","detail":"","one":"excluded","oneNote":"","two":"text","twoNote":"Three","three":"text","threeNote":"As many as needed"},{"id":"item-6","feature":"Drawings for builders to quote","detail":"","one":"excluded","oneNote":"","two":"included","twoNote":"","three":"included","threeNote":""},{"id":"item-7","feature":"Contractor coordination","detail":"","one":"excluded","oneNote":"","two":"excluded","twoNote":"Introductions only","three":"included","threeNote":""},{"id":"item-8","feature":"Weekly site reports","detail":"","one":"excluded","oneNote":"","two":"excluded","twoNote":"","three":"included","threeNote":""}],
		heading = "What each package includes",
		headingLevel = "h2",
		highlightLabel = "Recommended",
		includedLabel = "Included",
		lead = "Every package starts with the same site visit. Fees are fixed and agreed in writing before any work begins.",
		note = "Fees exclude furniture and building work, which are quoted separately.",
		planOne = {"name":"Consultation","price":"$350","period":"One session","actionLabel":"Book a session","actionLink":null},
		planThree = {"name":"Full service","price":"Custom","period":"Quoted after the visit","actionLabel":"Talk to us","actionLink":null},
		planTwo = {"name":"Design","price":"$4,800","period":"From, per project","actionLabel":"Start a project","actionLink":null},
		variant_tone = "default",
		variant_highlight = "two",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-pricing-compare__root", so_o?.["root"], `so-foundation-pricing-compare--tone-${variant_tone}`, `so-foundation-pricing-compare--highlight-${variant_highlight}`, className]} id={so_id}>
	<div class={["so-foundation-pricing-compare__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-pricing-compare__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-pricing-compare__eyebrow", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-pricing-compare__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-pricing-compare__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-pricing-compare__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-pricing-compare__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-pricing-compare__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-pricing-compare__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-pricing-compare__lead", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<div class={["so-foundation-pricing-compare__comparison"]}>
			<div class={["so-foundation-pricing-compare__head", so_o?.["plans"]]}>
				<div class={["so-foundation-pricing-compare__head-corner"]}></div>
				<div class={["so-foundation-pricing-compare__head-plans"]}>
					<div class={["so-foundation-pricing-compare__plan-1", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
						{#if has(highlightLabel)}
							<p class={["so-foundation-pricing-compare__flag-1", `so-foundation-pricing-compare--tone-${variant_tone}`, `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>{highlightLabel}</p>
						{/if}
						{#if has(planOne?.["name"])}
							<p class={["so-foundation-pricing-compare__plan-name-1"]}>{planOne?.["name"]}</p>
						{/if}
						{#if has(planOne?.["price"])}
							<p class={["so-foundation-pricing-compare__price-1", so_o?.["price"]]}>{planOne?.["price"]}</p>
						{/if}
						{#if has(planOne?.["period"])}
							<p class={["so-foundation-pricing-compare__period-1", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{planOne?.["period"]}</p>
						{/if}
					</div>
					<div class={["so-foundation-pricing-compare__plan-2", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
						{#if has(highlightLabel)}
							<p class={["so-foundation-pricing-compare__flag-2", `so-foundation-pricing-compare--tone-${variant_tone}`, `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>{highlightLabel}</p>
						{/if}
						{#if has(planTwo?.["name"])}
							<p class={["so-foundation-pricing-compare__plan-name-2"]}>{planTwo?.["name"]}</p>
						{/if}
						{#if has(planTwo?.["price"])}
							<p class={["so-foundation-pricing-compare__price-2"]}>{planTwo?.["price"]}</p>
						{/if}
						{#if has(planTwo?.["period"])}
							<p class={["so-foundation-pricing-compare__period-2", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{planTwo?.["period"]}</p>
						{/if}
					</div>
					{#if has(planThree?.["name"])}
						<div class={["so-foundation-pricing-compare__plan-3", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
							{#if has(highlightLabel)}
								<p class={["so-foundation-pricing-compare__flag-3", `so-foundation-pricing-compare--tone-${variant_tone}`, `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>{highlightLabel}</p>
							{/if}
							{#if has(planThree?.["name"])}
								<p class={["so-foundation-pricing-compare__plan-name-3"]}>{planThree?.["name"]}</p>
							{/if}
							{#if has(planThree?.["price"])}
								<p class={["so-foundation-pricing-compare__price-3"]}>{planThree?.["price"]}</p>
							{/if}
							{#if has(planThree?.["period"])}
								<p class={["so-foundation-pricing-compare__period-3", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{planThree?.["period"]}</p>
							{/if}
						</div>
					{/if}
				</div>
			</div>
			<ul class={["so-foundation-pricing-compare__rows"]}>
				{#each features ?? [] as item (item.id)}
					<li class={["so-foundation-pricing-compare__row"]}>
						<div class={["so-foundation-pricing-compare__feature"]}>
							<p class={["so-foundation-pricing-compare__feature-name", so_o?.["feature"], so_oi?.[item.id]?.["feature"]]}>{item.feature}</p>
							{#if has(item.detail)}
								<p class={["so-foundation-pricing-compare__feature-detail", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{item.detail}</p>
							{/if}
						</div>
						<dl class={["so-foundation-pricing-compare__values"]}>
							<div class={["so-foundation-pricing-compare__cell-1", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
								<dt class={["so-foundation-pricing-compare__cell-plan-1", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{planOne?.["name"]}</dt>
								<dd class={["so-foundation-pricing-compare__value-1"]}>
									{#if item.one === "included"}
										<SoIcon name={"check"} label={has(includedLabel) ? includedLabel : undefined} class={["so-foundation-pricing-compare__yes-1", `so-foundation-pricing-compare--tone-${variant_tone}`]} />
									{/if}
									{#if item.one === "excluded"}
										<SoIcon name={"minus"} label={has(excludedLabel) ? excludedLabel : undefined} class={["so-foundation-pricing-compare__no-1", `so-foundation-pricing-compare--tone-${variant_tone}`]} />
									{/if}
									{#if has(item.oneNote)}
										<span class={["so-foundation-pricing-compare__note-1"]}>{item.oneNote}</span>
									{/if}
								</dd>
							</div>
							<div class={["so-foundation-pricing-compare__cell-2", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
								<dt class={["so-foundation-pricing-compare__cell-plan-2", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{planTwo?.["name"]}</dt>
								<dd class={["so-foundation-pricing-compare__value-2"]}>
									{#if item.two === "included"}
										<SoIcon name={"check"} label={has(includedLabel) ? includedLabel : undefined} class={["so-foundation-pricing-compare__yes-2", `so-foundation-pricing-compare--tone-${variant_tone}`]} />
									{/if}
									{#if item.two === "excluded"}
										<SoIcon name={"minus"} label={has(excludedLabel) ? excludedLabel : undefined} class={["so-foundation-pricing-compare__no-2", `so-foundation-pricing-compare--tone-${variant_tone}`]} />
									{/if}
									{#if has(item.twoNote)}
										<span class={["so-foundation-pricing-compare__note-2"]}>{item.twoNote}</span>
									{/if}
								</dd>
							</div>
							{#if has(planThree?.["name"])}
								<div class={["so-foundation-pricing-compare__cell-3", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
									<dt class={["so-foundation-pricing-compare__cell-plan-3", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{planThree?.["name"]}</dt>
									<dd class={["so-foundation-pricing-compare__value-3"]}>
										{#if item.three === "included"}
											<SoIcon name={"check"} label={has(includedLabel) ? includedLabel : undefined} class={["so-foundation-pricing-compare__yes-3", `so-foundation-pricing-compare--tone-${variant_tone}`]} />
										{/if}
										{#if item.three === "excluded"}
											<SoIcon name={"minus"} label={has(excludedLabel) ? excludedLabel : undefined} class={["so-foundation-pricing-compare__no-3", `so-foundation-pricing-compare--tone-${variant_tone}`]} />
										{/if}
										{#if has(item.threeNote)}
											<span class={["so-foundation-pricing-compare__note-3"]}>{item.threeNote}</span>
										{/if}
									</dd>
								</div>
							{/if}
						</dl>
					</li>
				{/each}
			</ul>
			<div class={["so-foundation-pricing-compare__foot"]}>
				<div class={["so-foundation-pricing-compare__foot-corner"]}></div>
				<div class={["so-foundation-pricing-compare__foot-plans"]}>
					<div class={["so-foundation-pricing-compare__foot-1", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
						{#if has(planOne?.["actionLabel"])}
							<SoLink link={planOne?.["actionLink"]} appearance={"secondary"} class={["so-foundation-pricing-compare__action-1", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>{planOne?.["actionLabel"]}</SoLink>
						{/if}
					</div>
					<div class={["so-foundation-pricing-compare__foot-2", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
						{#if has(planTwo?.["actionLabel"])}
							<SoLink link={planTwo?.["actionLink"]} appearance={"secondary"} class={["so-foundation-pricing-compare__action-2", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>{planTwo?.["actionLabel"]}</SoLink>
						{/if}
					</div>
					{#if has(planThree?.["name"])}
						<div class={["so-foundation-pricing-compare__foot-3", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>
							{#if has(planThree?.["actionLabel"])}
								<SoLink link={planThree?.["actionLink"]} appearance={"secondary"} class={["so-foundation-pricing-compare__action-3", `so-foundation-pricing-compare--highlight-${variant_highlight}`]}>{planThree?.["actionLabel"]}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			</div>
			{#if has(note)}
				<p class={["so-foundation-pricing-compare__note", `so-foundation-pricing-compare--tone-${variant_tone}`]}>{note}</p>
			{/if}
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-pricing-compare__action-1) {
		width: 100%;
	}
	:global(.so-foundation-pricing-compare__action-2) {
		width: 100%;
	}
	:global(.so-foundation-pricing-compare__action-3) {
		width: 100%;
	}
	:global(.so-foundation-pricing-compare__cell-1) {
		gap: var(--so-space-sm);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		padding-block: var(--so-space-2xs);
	}
	:global(.so-foundation-pricing-compare__cell-2) {
		gap: var(--so-space-sm);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		padding-block: var(--so-space-2xs);
	}
	:global(.so-foundation-pricing-compare__cell-3) {
		gap: var(--so-space-sm);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
		padding-block: var(--so-space-2xs);
	}
	:global(.so-foundation-pricing-compare__cell-plan-1) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-pricing-compare__cell-plan-2) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-pricing-compare__cell-plan-3) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-pricing-compare__comparison) {
		gap: 0;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-pricing-compare__feature) {
		gap: var(--so-space-2xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__feature-detail) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-pricing-compare__feature-name) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-weight: 500;
	}
	:global(.so-foundation-pricing-compare__flag-1) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		margin-block-end: var(--so-space-xs);
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-pricing-compare__flag-1:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-phone))) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-pricing-compare__flag-1:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-tablet))) {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-pricing-compare__flag-1:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-desktop))) {
			display: none;
		}
	}
	:global(.so-foundation-pricing-compare__flag-2) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		margin-block-end: var(--so-space-xs);
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-pricing-compare__flag-2:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-phone))) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-pricing-compare__flag-2:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-tablet))) {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-pricing-compare__flag-2:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-desktop))) {
			display: none;
		}
	}
	:global(.so-foundation-pricing-compare__flag-3) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		margin-block-end: var(--so-space-xs);
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-pricing-compare__flag-3:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-phone))) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-pricing-compare__flag-3:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-tablet))) {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-pricing-compare__flag-3:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-desktop))) {
			display: none;
		}
	}
	:global(.so-foundation-pricing-compare__foot) {
		gap: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		display: flex;
		flex-direction: column;
		padding-block-start: var(--so-space-sm);
	}
	:global(.so-foundation-pricing-compare__foot-1) {
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__foot-2) {
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__foot-3) {
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__foot-plans) {
		gap: 0;
		align-items: stretch;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__head) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__head-plans) {
		gap: 0;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-pricing-compare__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-pricing-compare__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-pricing-compare__lead) {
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
	:global(.so-foundation-pricing-compare__no-1) {
		color: var(--so-color-muted);
		height: 1lh;
	}
	:global(.so-foundation-pricing-compare__no-2) {
		color: var(--so-color-muted);
		height: 1lh;
	}
	:global(.so-foundation-pricing-compare__no-3) {
		color: var(--so-color-muted);
		height: 1lh;
	}
	:global(.so-foundation-pricing-compare__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-lg);
		max-width: 40em;
	}
	:global(.so-foundation-pricing-compare__note-1) {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-compare__note-2) {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-compare__note-3) {
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-compare__period-1) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-2xs);
	}
	:global(.so-foundation-pricing-compare__period-2) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-2xs);
	}
	:global(.so-foundation-pricing-compare__period-3) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-2xs);
	}
	:global(.so-foundation-pricing-compare__plan-1) {
		gap: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
	}
	:global(.so-foundation-pricing-compare__plan-2) {
		gap: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
	}
	:global(.so-foundation-pricing-compare__plan-3) {
		gap: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
	}
	:global(.so-foundation-pricing-compare__plan-name-1) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-pricing-compare__plan-name-2) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-pricing-compare__plan-name-3) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-pricing-compare__price-1) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		margin-block-start: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-compare__price-2) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		margin-block-start: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-compare__price-3) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		margin-block-start: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	:global(.so-foundation-pricing-compare__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-pricing-compare__row) {
		gap: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
	}
	:global(.so-foundation-pricing-compare__rows) {
		gap: 0;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__value-1) {
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		align-items: start;
		display: flex;
		flex-direction: row;
	}
	:global(.so-foundation-pricing-compare__value-2) {
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		align-items: start;
		display: flex;
		flex-direction: row;
	}
	:global(.so-foundation-pricing-compare__value-3) {
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		align-items: start;
		display: flex;
		flex-direction: row;
	}
	:global(.so-foundation-pricing-compare__values) {
		gap: 0;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-pricing-compare__yes-1) {
		color: var(--so-color-brand);
		height: 1lh;
	}
	:global(.so-foundation-pricing-compare__yes-2) {
		color: var(--so-color-brand);
		height: 1lh;
	}
	:global(.so-foundation-pricing-compare__yes-3) {
		color: var(--so-color-brand);
		height: 1lh;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__cell-plan-1) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__cell-plan-2) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__cell-plan-3) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__feature-detail) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__flag-1) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__flag-2) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__flag-3) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__no-1) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__no-2) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__no-3) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__note) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__period-1) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__period-2) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__period-3) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__yes-1) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__yes-2) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-compare--tone-inverse.so-foundation-pricing-compare__yes-3) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-pricing-compare--tone-muted.so-foundation-pricing-compare__root) {
		background: var(--so-color-surface-alt);
	}
	:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__action-1) {
		--so-btn-bg: var(--so-surface-ink, var(--so-color-brand));
		--so-btn-bg-hover: initial;
		border: 1px solid transparent;
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		--so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__action-3) {
		--so-btn-bg: var(--so-surface-ink, var(--so-color-brand));
		--so-btn-bg-hover: initial;
		border: 1px solid transparent;
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		--so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__action-2) {
		--so-btn-bg: var(--so-surface-ink, var(--so-color-brand));
		--so-btn-bg-hover: initial;
		border: 1px solid transparent;
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		--so-btn-fg: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	@media (min-width: 768px) {
		:global(.so-foundation-pricing-compare__cell-1) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:global(.so-foundation-pricing-compare__cell-2) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:global(.so-foundation-pricing-compare__cell-3) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-pricing-compare__action-1) {
			margin-block-start: var(--so-space-sm);
		}
		:global(.so-foundation-pricing-compare__action-2) {
			margin-block-start: var(--so-space-sm);
		}
		:global(.so-foundation-pricing-compare__action-3) {
			margin-block-start: var(--so-space-sm);
		}
		:global(.so-foundation-pricing-compare__cell-1) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:global(.so-foundation-pricing-compare__cell-2) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:global(.so-foundation-pricing-compare__cell-3) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:global(.so-foundation-pricing-compare__foot-corner:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-phone))) {
			display: none;
		}
		:global(.so-foundation-pricing-compare__head-corner:not(:where(.so-shown--foundation-pricing-compare, .so-shown--foundation-pricing-compare-phone))) {
			display: none;
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__flag-1) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__flag-3) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__flag-2) {
			display: revert;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-pricing-compare__action-1) {
			margin-block-end: var(--so-space-lg);
			margin-block-start: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__action-2) {
			margin-block-end: var(--so-space-lg);
			margin-block-start: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__action-3) {
			margin-block-end: var(--so-space-lg);
			margin-block-start: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__cell-1) {
			display: block;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-md);
			position: relative;
		}
		:global(.so-foundation-pricing-compare__cell-2) {
			display: block;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-md);
			position: relative;
		}
		:global(.so-foundation-pricing-compare__cell-3) {
			display: block;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-md);
			position: relative;
		}
		:global(.so-foundation-pricing-compare__cell-plan-1) {
			height: 1px;
			overflow: hidden;
			position: absolute;
			width: 1px;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:global(.so-foundation-pricing-compare__cell-plan-2) {
			height: 1px;
			overflow: hidden;
			position: absolute;
			width: 1px;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:global(.so-foundation-pricing-compare__cell-plan-3) {
			height: 1px;
			overflow: hidden;
			position: absolute;
			width: 1px;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:global(.so-foundation-pricing-compare__feature) {
			padding-block: var(--so-space-md);
			padding-inline-end: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__flag-1) {
			grid-row: 1;
		}
		:global(.so-foundation-pricing-compare__flag-2) {
			grid-row: 1;
		}
		:global(.so-foundation-pricing-compare__flag-3) {
			grid-row: 1;
		}
		:global(.so-foundation-pricing-compare__foot) {
			gap: 0;
			grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
			display: grid;
			padding-block-start: 0;
		}
		:global(.so-foundation-pricing-compare__foot-1) {
			min-height: 12px;
			padding-inline: var(--so-space-md);
		}
		:global(.so-foundation-pricing-compare__foot-2) {
			min-height: 12px;
			padding-inline: var(--so-space-md);
		}
		:global(.so-foundation-pricing-compare__foot-3) {
			min-height: 12px;
			padding-inline: var(--so-space-md);
		}
		:global(.so-foundation-pricing-compare__foot-plans) {
			gap: 0;
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}
		:global(.so-foundation-pricing-compare__head) {
			gap: 0;
			grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
			display: grid;
		}
		:global(.so-foundation-pricing-compare__head-plans) {
			gap: 0;
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-rows: repeat(4, auto);
		}
		:global(.so-foundation-pricing-compare__period-1) {
			grid-row: 4;
		}
		:global(.so-foundation-pricing-compare__period-2) {
			grid-row: 4;
		}
		:global(.so-foundation-pricing-compare__period-3) {
			grid-row: 4;
		}
		:global(.so-foundation-pricing-compare__plan-1) {
			border-block-start: none;
			display: grid;
			padding-block-start: var(--so-space-lg);
			padding-inline: var(--so-space-md);
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-pricing-compare__plan-2) {
			border-block-start: none;
			display: grid;
			padding-block-start: var(--so-space-lg);
			padding-inline: var(--so-space-md);
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-pricing-compare__plan-3) {
			border-block-start: none;
			display: grid;
			padding-block-start: var(--so-space-lg);
			padding-inline: var(--so-space-md);
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-pricing-compare__plan-name-1) {
			grid-row: 2;
		}
		:global(.so-foundation-pricing-compare__plan-name-2) {
			grid-row: 2;
		}
		:global(.so-foundation-pricing-compare__plan-name-3) {
			grid-row: 2;
		}
		:global(.so-foundation-pricing-compare__price-1) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
			text-transform: var(--so-text-h3-transform, none);
			font-family: var(--so-font-display);
			font-weight: 480;
			grid-row: 3;
		}
		:global(.so-foundation-pricing-compare__price-2) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
			text-transform: var(--so-text-h3-transform, none);
			font-family: var(--so-font-display);
			font-weight: 480;
			grid-row: 3;
		}
		:global(.so-foundation-pricing-compare__price-3) {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
			text-transform: var(--so-text-h3-transform, none);
			font-family: var(--so-font-display);
			font-weight: 480;
			grid-row: 3;
		}
		:global(.so-foundation-pricing-compare__row) {
			gap: 0;
			grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
			display: grid;
			padding-block: 0;
		}
		:global(.so-foundation-pricing-compare__values) {
			gap: 0;
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__cell-1) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent);
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__flag-1) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__foot-1) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 -1px 0 color-mix(in srgb, currentColor 10%, transparent);
			border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__plan-1) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 10%, transparent);
			grid-row: span 4;
			grid-template-rows: subgrid;
			border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__cell-3) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent);
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__flag-3) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__foot-3) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 -1px 0 color-mix(in srgb, currentColor 10%, transparent);
			border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__plan-3) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 10%, transparent);
			grid-row: span 4;
			grid-template-rows: subgrid;
			border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__cell-2) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent);
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__flag-2) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__foot-2) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 -1px 0 color-mix(in srgb, currentColor 10%, transparent);
			border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__plan-2) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 10%, transparent);
			grid-row: span 4;
			grid-template-rows: subgrid;
			border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-pricing-compare__action-1) {
			margin-block-end: var(--so-space-lg);
			margin-block-start: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__action-2) {
			margin-block-end: var(--so-space-lg);
			margin-block-start: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__action-3) {
			margin-block-end: var(--so-space-lg);
			margin-block-start: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__cell-1) {
			display: block;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-md);
			position: relative;
		}
		:global(.so-foundation-pricing-compare__cell-2) {
			display: block;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-md);
			position: relative;
		}
		:global(.so-foundation-pricing-compare__cell-3) {
			display: block;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-md);
			position: relative;
		}
		:global(.so-foundation-pricing-compare__cell-plan-1) {
			height: 1px;
			overflow: hidden;
			position: absolute;
			width: 1px;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:global(.so-foundation-pricing-compare__cell-plan-2) {
			height: 1px;
			overflow: hidden;
			position: absolute;
			width: 1px;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:global(.so-foundation-pricing-compare__cell-plan-3) {
			height: 1px;
			overflow: hidden;
			position: absolute;
			width: 1px;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:global(.so-foundation-pricing-compare__feature) {
			padding-block: var(--so-space-md);
			padding-inline-end: var(--so-space-lg);
		}
		:global(.so-foundation-pricing-compare__flag-1) {
			grid-row: 1;
		}
		:global(.so-foundation-pricing-compare__flag-2) {
			grid-row: 1;
		}
		:global(.so-foundation-pricing-compare__flag-3) {
			grid-row: 1;
		}
		:global(.so-foundation-pricing-compare__foot) {
			gap: 0;
			grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
			display: grid;
			padding-block-start: 0;
		}
		:global(.so-foundation-pricing-compare__foot-1) {
			min-height: 12px;
			padding-inline: var(--so-space-md);
		}
		:global(.so-foundation-pricing-compare__foot-2) {
			min-height: 12px;
			padding-inline: var(--so-space-md);
		}
		:global(.so-foundation-pricing-compare__foot-3) {
			min-height: 12px;
			padding-inline: var(--so-space-md);
		}
		:global(.so-foundation-pricing-compare__foot-plans) {
			gap: 0;
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}
		:global(.so-foundation-pricing-compare__head) {
			gap: 0;
			grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
			display: grid;
		}
		:global(.so-foundation-pricing-compare__head-plans) {
			gap: 0;
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-rows: repeat(4, auto);
		}
		:global(.so-foundation-pricing-compare__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-pricing-compare__period-1) {
			grid-row: 4;
		}
		:global(.so-foundation-pricing-compare__period-2) {
			grid-row: 4;
		}
		:global(.so-foundation-pricing-compare__period-3) {
			grid-row: 4;
		}
		:global(.so-foundation-pricing-compare__plan-1) {
			border-block-start: none;
			display: grid;
			padding-block-start: var(--so-space-lg);
			padding-inline: var(--so-space-md);
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-pricing-compare__plan-2) {
			border-block-start: none;
			display: grid;
			padding-block-start: var(--so-space-lg);
			padding-inline: var(--so-space-md);
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-pricing-compare__plan-3) {
			border-block-start: none;
			display: grid;
			padding-block-start: var(--so-space-lg);
			padding-inline: var(--so-space-md);
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		:global(.so-foundation-pricing-compare__plan-name-1) {
			grid-row: 2;
		}
		:global(.so-foundation-pricing-compare__plan-name-2) {
			grid-row: 2;
		}
		:global(.so-foundation-pricing-compare__plan-name-3) {
			grid-row: 2;
		}
		:global(.so-foundation-pricing-compare__price-1) {
			grid-row: 3;
		}
		:global(.so-foundation-pricing-compare__price-2) {
			grid-row: 3;
		}
		:global(.so-foundation-pricing-compare__price-3) {
			grid-row: 3;
		}
		:global(.so-foundation-pricing-compare__row) {
			gap: 0;
			grid-template-columns: minmax(0, 3fr) minmax(0, 7fr);
			display: grid;
			padding-block: 0;
		}
		:global(.so-foundation-pricing-compare__values) {
			gap: 0;
			display: grid;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__cell-1) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent);
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__flag-1) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__foot-1) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 -1px 0 color-mix(in srgb, currentColor 10%, transparent);
			border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
		}
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__plan-1) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 10%, transparent);
			grid-row: span 4;
			grid-template-rows: subgrid;
			border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__cell-3) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent);
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__flag-3) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__foot-3) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 -1px 0 color-mix(in srgb, currentColor 10%, transparent);
			border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__plan-3) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 10%, transparent);
			grid-row: span 4;
			grid-template-rows: subgrid;
			border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__cell-2) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent);
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__flag-2) {
			display: revert;
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__foot-2) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 -1px 0 color-mix(in srgb, currentColor 10%, transparent);
			border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__plan-2) {
			background: color-mix(in srgb, currentColor 4%, transparent);
			box-shadow: inset 1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset -1px 0 0 color-mix(in srgb, currentColor 10%, transparent), inset 0 1px 0 color-mix(in srgb, currentColor 10%, transparent);
			grid-row: span 4;
			grid-template-rows: subgrid;
			border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		}
	}
	@media (hover: hover) {
		:global(.so-foundation-pricing-compare--highlight-one.so-foundation-pricing-compare__action-1:where(:hover)) {
			--so-btn-bg: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			--so-btn-bg-hover: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			background: var(--so-btn-bg);
		}
		:global(.so-foundation-pricing-compare--highlight-three.so-foundation-pricing-compare__action-3:where(:hover)) {
			--so-btn-bg: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			--so-btn-bg-hover: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			background: var(--so-btn-bg);
		}
		:global(.so-foundation-pricing-compare--highlight-two.so-foundation-pricing-compare__action-2:where(:hover)) {
			--so-btn-bg: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			--so-btn-bg-hover: var(--so-surface-ink-hover, var(--so-color-brand-strong));
			background: var(--so-btn-bg);
		}
	}
</style>
