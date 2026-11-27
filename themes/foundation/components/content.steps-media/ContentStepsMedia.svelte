<script>
	import { activeItem } from "../runtime/util.js";
	import { has } from "../runtime/util.js";
	import { itemKey } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		eyebrow = "How it works",
		heading = "From first call to finished project",
		headingLevel = "h2",
		lead = "Three clear stages, each with a picture of what it looks like in practice.",
		steps = [{"id":"item-1","title":"Plan together","description":"We walk the site with you, agree priorities and a budget, and set a schedule everyone understands.","image":{"src":null,"alt":"Planning a project at a table"}},{"id":"item-2","title":"Design the details","description":"Layouts, materials and finishes take shape through a few focused reviews, so nothing surprises you later.","image":{"src":null,"alt":"Material samples laid out for review"}},{"id":"item-3","title":"Build and hand over","description":"Trusted specialists build it while we keep you informed, then we walk you through every finished detail.","image":{"src":null,"alt":"A finished room ready for handover"}}],
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
	const uid = $props.id();
	let so_state_activeStep = $state(null);
	const so_state_activeStep_item = $derived(activeItem((steps ?? []), so_state_activeStep, 0));
</script>

<section class={["so-foundation-content-steps-media__root", so_o?.["root"], `so-foundation-content-steps-media--tone-${variant_tone}`, `so-foundation-content-steps-media--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-content-steps-media__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-content-steps-media__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-content-steps-media__eyebrow", `so-foundation-content-steps-media--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-content-steps-media__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-content-steps-media__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-content-steps-media__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-content-steps-media__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-content-steps-media__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-content-steps-media__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-content-steps-media__lead", `so-foundation-content-steps-media--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<div class={["so-foundation-content-steps-media__steps-layout"]}>
			<ol class={["so-foundation-content-steps-media__steps-stage", `so-foundation-content-steps-media--layout-${variant_layout}`]}>
				{#each steps ?? [] as item (item.id)}
					<li class={["so-foundation-content-steps-media__step", so_o?.["step"], so_oi?.[item.id]?.["step"]]}>
						<SoLink link={null} appearance={"plain"} class={["so-foundation-content-steps-media__step-trigger", so_o?.["stepTitle"], so_oi?.[item.id]?.["stepTitle"]]} so_control onclick={() => (so_state_activeStep = item.id)} aria-expanded={so_state_activeStep_item === item.id} aria-controls={[`${uid}.panel.step-details.${itemKey(item.id)}`, `${uid}.panel.step-media.${itemKey(item.id)}`].join(' ')}>{item.title}</SoLink>
						<div class={["so-foundation-content-steps-media__step-details", !((so_state_activeStep_item === item.id)) && "so-state-off"]} id={`${uid}.panel.step-details.${itemKey(item.id)}`}>
							<p class={["so-foundation-content-steps-media__step-text", so_o?.["stepText"], so_oi?.[item.id]?.["stepText"]]}>{item.description}</p>
						</div>
					</li>
				{/each}
			</ol>
			<div class={["so-foundation-content-steps-media__media-stage"]}>
				{#each steps ?? [] as item (item.id)}
					<figure class={["so-foundation-content-steps-media__step-media", !((so_state_activeStep_item === item.id)) && "so-state-off"]} id={`${uid}.panel.step-media.${itemKey(item.id)}`}>
						<SoImage image={item.image} sizes="(min-width: 1024px) 600px, (min-width: 768px) 50vw, 100vw" class={["so-foundation-content-steps-media__step-image", so_o?.["picture"], so_oi?.[item.id]?.["picture"]]} />
					</figure>
				{/each}
			</div>
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-content-steps-media__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-content-steps-media__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-content-steps-media__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-content-steps-media__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-content-steps-media__lead) {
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
	:global(.so-foundation-content-steps-media__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-content-steps-media__step) {
		gap: var(--so-space-xs);
		background: var(--so-color-surface);
		border: var(--so-border-default);
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md);
		padding-inline: var(--so-space-lg);
		border-radius: var(--so-radius-lg);
	}
	:global(.so-foundation-content-steps-media__step-image) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-lg);
	}
	:global(.so-foundation-content-steps-media__step-text) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-content-steps-media__step-trigger) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: var(--so-color-text);
		--so-btn-fg: var(--so-color-text);
		justify-content: start;
		padding-block: var(--so-space-xs);
		text-align: start;
		width: 100%;
	}
	:global(.so-foundation-content-steps-media__steps-layout) {
		gap: var(--so-space-xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-content-steps-media__steps-stage) {
		gap: var(--so-space-sm);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-content-steps-media--tone-inverse.so-foundation-content-steps-media__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-steps-media--tone-inverse.so-foundation-content-steps-media__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-steps-media--tone-inverse.so-foundation-content-steps-media__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-content-steps-media--tone-muted.so-foundation-content-steps-media__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-content-steps-media__media-stage) {
			align-self: start;
			inset: calc(var(--so-header-offset, 4.5rem) + 1.5rem) auto auto auto;
			position: sticky;
		}
		:global(.so-foundation-content-steps-media__steps-layout) {
			gap: var(--so-space-2xl);
			align-items: start;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-content-steps-media--layout-media-first.so-foundation-content-steps-media__steps-stage) {
			order: 2;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-content-steps-media__lead) {
			margin-block-start: var(--so-space-md);
		}
		:global(.so-foundation-content-steps-media__media-stage) {
			align-self: start;
			inset: calc(var(--so-header-offset, 4.5rem) + 1.5rem) auto auto auto;
			position: sticky;
		}
		:global(.so-foundation-content-steps-media__steps-layout) {
			gap: var(--so-space-3xl);
			align-items: start;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:global(.so-foundation-content-steps-media--layout-media-first.so-foundation-content-steps-media__steps-stage) {
			order: 2;
		}
	}
</style>
