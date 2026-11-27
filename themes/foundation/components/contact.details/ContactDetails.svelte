<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		actionLabel = "Email us",
		actionLink = {"href":"mailto:hello@example.com"},
		eyebrow = "Contact",
		heading = "Let’s talk about your project",
		headingLevel = "h2",
		items = [{"id":"item-1","icon":"mail","label":"Email","value":"hello@example.com","link":{"href":"mailto:hello@example.com"}},{"id":"item-2","icon":"phone","label":"Phone","value":"+1 555 0134","link":{"href":"tel:+15550134"}},{"id":"item-3","icon":"map-pin","label":"Studio","value":"12 Harbor Lane, Millbrook","link":null},{"id":"item-4","icon":"clock","label":"Hours","value":"Monday to Friday, 9am – 5pm","link":null}],
		lead = "The quickest way to reach us is by email or phone. We reply to every inquiry within two working days.",
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-contact-details__root", so_o?.["root"], `so-foundation-contact-details--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-contact-details__inner"]}>
		<div class={["so-foundation-contact-details__grid"]}>
			{#if (has(eyebrow) || has(heading) || has(lead)) || has(actionLabel)}
				<div class={["so-foundation-contact-details__content"]}>
					{#if has(eyebrow) || has(heading) || has(lead)}
						<div class={["so-foundation-contact-details__intro"]}>
							{#if has(eyebrow)}
								<p class={["so-foundation-contact-details__eyebrow", `so-foundation-contact-details--tone-${variant_tone}`]}>{eyebrow}</p>
							{/if}
							{#if has(heading)}
								{#if headingLevel === "h1"}
									<h1 class={["so-foundation-contact-details__heading", so_o?.["heading"]]}>{heading}</h1>
								{:else if headingLevel === "h3"}
									<h3 class={["so-foundation-contact-details__heading", so_o?.["heading"]]}>{heading}</h3>
								{:else if headingLevel === "h4"}
									<h4 class={["so-foundation-contact-details__heading", so_o?.["heading"]]}>{heading}</h4>
								{:else if headingLevel === "h5"}
									<h5 class={["so-foundation-contact-details__heading", so_o?.["heading"]]}>{heading}</h5>
								{:else if headingLevel === "h6"}
									<h6 class={["so-foundation-contact-details__heading", so_o?.["heading"]]}>{heading}</h6>
								{:else}
									<h2 class={["so-foundation-contact-details__heading", so_o?.["heading"]]}>{heading}</h2>
								{/if}
							{/if}
							{#if has(lead)}
								<p class={["so-foundation-contact-details__lead", `so-foundation-contact-details--tone-${variant_tone}`]}>{lead}</p>
							{/if}
						</div>
					{/if}
					{#if has(actionLabel)}
						<SoLink link={actionLink} appearance={"primary"} class={["so-foundation-contact-details__action"]}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
			<ul class={["so-foundation-contact-details__list", so_o?.["list"]]}>
				{#each items ?? [] as item (item.id)}
					<li class={["so-foundation-contact-details__method", so_o?.["method"], so_oi?.[item.id]?.["method"]]}>
						<div class={["so-foundation-contact-details__method-icon-wrap"]}>
							<SoIcon name={item.icon} class={["so-foundation-contact-details__method-icon"]} />
						</div>
						<div class={["so-foundation-contact-details__method-text"]}>
							<span class={["so-foundation-contact-details__method-label"]}>{item.label}</span>
							<SoLink link={item.link} appearance={"plain"} class={["so-foundation-contact-details__method-value"]}>{item.value}</SoLink>
						</div>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-contact-details__content) {
		gap: var(--so-space-lg);
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-contact-details__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-contact-details__grid) {
		gap: var(--so-space-2xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-contact-details__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-contact-details__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-contact-details__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-contact-details__lead) {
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
	:global(.so-foundation-contact-details__list) {
		gap: var(--so-space-md);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-contact-details__method) {
		gap: var(--so-space-md);
		align-items: start;
		background: var(--so-color-surface);
		border: var(--so-border-default);
		color: var(--so-color-text);
		display: flex;
		flex-direction: row;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		border-radius: var(--so-radius-md);
	}
	:global(.so-foundation-contact-details__method-icon-wrap) {
		align-items: center;
		background: color-mix(in srgb, var(--so-color-brand) 10%, transparent);
		color: var(--so-color-brand);
		justify-content: center;
		display: flex;
		flex-direction: row;
		min-height: 40px;
		border-radius: var(--so-radius-pill);
		width: 40px;
	}
	:global(.so-foundation-contact-details__method-label) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-contact-details__method-text) {
		gap: 2px;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-contact-details__method-value) {
		color: var(--so-color-text);
		--so-btn-fg: var(--so-color-text);
		font-weight: 550;
		margin-block-end: calc(var(--so-space-2xs) * -1);
		margin-block-start: calc(var(--so-space-lg) * -1);
		padding-block-end: var(--so-space-2xs);
		padding-block-start: var(--so-space-lg);
		width: 100%;
	}
	:global(.so-foundation-contact-details__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-contact-details--tone-inverse.so-foundation-contact-details__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-contact-details--tone-inverse.so-foundation-contact-details__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-contact-details--tone-inverse.so-foundation-contact-details__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-contact-details--tone-muted.so-foundation-contact-details__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-contact-details__list) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-contact-details__grid) {
			gap: var(--so-space-3xl);
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-contact-details__lead) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
