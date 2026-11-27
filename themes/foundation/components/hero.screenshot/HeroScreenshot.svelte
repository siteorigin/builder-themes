<script>
	import { has } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		caption = "Pages from a sample pack. The project shown is illustrative.",
		eyebrow = "The design pack",
		frameTitle = "Sample design pack",
		heading = "Every room drawn, specified and priced before work begins",
		headingLevel = "h1",
		image = {"src":null,"alt":"A floor plan laid out with fabric, timber and stone samples for one room"},
		lead = "One pack gives you and your builder the floor plans, elevations, a finishes schedule and a priced shopping list, so everyone agrees before work starts.",
		primaryLabel = "Book a consultation",
		primaryLink = null,
		secondaryLabel = "See a sample pack",
		secondaryLink = null,
		variant_tone = "default",
		variant_layout = "default",
		variant_frame = "window",
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-hero-screenshot__root", so_o?.["root"], `so-foundation-hero-screenshot--tone-${variant_tone}`, `so-foundation-hero-screenshot--layout-${variant_layout}`, `so-foundation-hero-screenshot--frame-${variant_frame}`, className]} id={so_id}>
	<div class={["so-foundation-hero-screenshot__inner", so_o?.["container"]]}>
		{#if (has(eyebrow) || has(heading)) || (has(lead) || (has(primaryLabel) || has(secondaryLabel)))}
			<div class={["so-foundation-hero-screenshot__intro", `so-foundation-hero-screenshot--layout-${variant_layout}`]}>
				{#if has(eyebrow) || has(heading)}
					<div class={["so-foundation-hero-screenshot__title-group", `so-foundation-hero-screenshot--layout-${variant_layout}`]}>
						{#if has(eyebrow)}
							<p class={["so-foundation-hero-screenshot__eyebrow", so_o?.["eyebrow"], `so-foundation-hero-screenshot--tone-${variant_tone}`]}>{eyebrow}</p>
						{/if}
						{#if has(heading)}
							{#if headingLevel === "h2"}
								<h2 class={["so-foundation-hero-screenshot__heading", so_o?.["heading"], `so-foundation-hero-screenshot--layout-${variant_layout}`]}>{heading}</h2>
							{:else if headingLevel === "h3"}
								<h3 class={["so-foundation-hero-screenshot__heading", so_o?.["heading"], `so-foundation-hero-screenshot--layout-${variant_layout}`]}>{heading}</h3>
							{:else if headingLevel === "h4"}
								<h4 class={["so-foundation-hero-screenshot__heading", so_o?.["heading"], `so-foundation-hero-screenshot--layout-${variant_layout}`]}>{heading}</h4>
							{:else if headingLevel === "h5"}
								<h5 class={["so-foundation-hero-screenshot__heading", so_o?.["heading"], `so-foundation-hero-screenshot--layout-${variant_layout}`]}>{heading}</h5>
							{:else if headingLevel === "h6"}
								<h6 class={["so-foundation-hero-screenshot__heading", so_o?.["heading"], `so-foundation-hero-screenshot--layout-${variant_layout}`]}>{heading}</h6>
							{:else}
								<h1 class={["so-foundation-hero-screenshot__heading", so_o?.["heading"], `so-foundation-hero-screenshot--layout-${variant_layout}`]}>{heading}</h1>
							{/if}
						{/if}
					</div>
				{/if}
				{#if has(lead) || (has(primaryLabel) || has(secondaryLabel))}
					<div class={["so-foundation-hero-screenshot__copy-group", `so-foundation-hero-screenshot--layout-${variant_layout}`]}>
						{#if has(lead)}
							<p class={["so-foundation-hero-screenshot__lead", so_o?.["lead"], `so-foundation-hero-screenshot--tone-${variant_tone}`, `so-foundation-hero-screenshot--layout-${variant_layout}`]}>{lead}</p>
						{/if}
						{#if has(primaryLabel) || has(secondaryLabel)}
							<div class={["so-foundation-hero-screenshot__actions", so_o?.["actions"], `so-foundation-hero-screenshot--layout-${variant_layout}`]}>
								{#if has(primaryLabel)}
									<SoLink link={primaryLink} appearance={"primary"} class={["so-foundation-hero-screenshot__primary"]}>{primaryLabel}</SoLink>
								{/if}
								{#if has(secondaryLabel)}
									<SoLink link={secondaryLink} appearance={"secondary"} class={["so-foundation-hero-screenshot__secondary"]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		<figure class={["so-foundation-hero-screenshot__media-wrap"]}>
			<div class={["so-foundation-hero-screenshot__frame", so_o?.["frame"]]}>
				<div class={["so-foundation-hero-screenshot__chrome", `so-foundation-hero-screenshot--frame-${variant_frame}`]}>
					<span class={["so-foundation-hero-screenshot__dots"]}>
						<span class={["so-foundation-hero-screenshot__dot-1"]}></span>
						<span class={["so-foundation-hero-screenshot__dot-2"]}></span>
						<span class={["so-foundation-hero-screenshot__dot-3"]}></span>
					</span>
					{#if has(frameTitle)}
						<span class={["so-foundation-hero-screenshot__frame-title"]}>{frameTitle}</span>
					{/if}
				</div>
				<SoImage image={image} eager={so_eager} class={["so-foundation-hero-screenshot__media", so_o?.["media"]]} />
			</div>
			{#if has(caption)}
				<figcaption class={["so-foundation-hero-screenshot__caption", so_o?.["caption"], `so-foundation-hero-screenshot--tone-${variant_tone}`]}>{caption}</figcaption>
			{/if}
		</figure>
	</div>
</section>

<style>
	:global(.so-foundation-hero-screenshot__actions) {
		gap: var(--so-space-sm);
		align-items: stretch;
		display: flex;
		flex-direction: column;
		width: 100%;
	}
	:global(.so-foundation-hero-screenshot__caption) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-hero-screenshot__chrome) {
		gap: var(--so-space-md);
		align-items: center;
		background: color-mix(in srgb, currentColor 3%, transparent);
		border-block-end: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		display: grid;
		min-height: 40px;
		padding-inline: var(--so-space-md);
	}
	:global(.so-foundation-hero-screenshot__copy-group) {
		gap: var(--so-space-lg);
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-hero-screenshot__dot-1) {
		background: color-mix(in srgb, currentColor 16%, transparent);
		height: 10px;
		border-radius: var(--so-radius-pill);
		width: 10px;
	}
	:global(.so-foundation-hero-screenshot__dot-2) {
		background: color-mix(in srgb, currentColor 16%, transparent);
		height: 10px;
		border-radius: var(--so-radius-pill);
		width: 10px;
	}
	:global(.so-foundation-hero-screenshot__dot-3) {
		background: color-mix(in srgb, currentColor 16%, transparent);
		height: 10px;
		border-radius: var(--so-radius-pill);
		width: 10px;
	}
	:global(.so-foundation-hero-screenshot__dots) {
		gap: var(--so-space-xs);
		align-items: center;
		display: flex;
		flex-direction: row;
	}
	:global(.so-foundation-hero-screenshot__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-hero-screenshot__frame) {
		background: var(--so-color-surface);
		border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		color: var(--so-color-text);
		display: flex;
		flex-direction: column;
		overflow: clip;
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-hero-screenshot__frame-title) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-align: center;
		white-space: nowrap;
		text-overflow: ellipsis;
		overflow: hidden;
	}
	:global(.so-foundation-hero-screenshot__heading) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		max-width: 15em;
	}
	:global(.so-foundation-hero-screenshot__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-hero-screenshot__intro) {
		gap: var(--so-space-lg);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-hero-screenshot__lead) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:global(.so-foundation-hero-screenshot__media) {
		aspect-ratio: 4/3;
		background: color-mix(in srgb, currentColor 4%, transparent);
		object-fit: cover;
		width: 100%;
	}
	:global(.so-foundation-hero-screenshot__media-wrap) {
		gap: var(--so-space-sm);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-hero-screenshot__primary) {
		width: 100%;
	}
	:global(.so-foundation-hero-screenshot__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: clamp(4.5rem, 3rem + 5vw, 8rem);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-hero-screenshot__secondary) {
		width: 100%;
	}
	:global(.so-foundation-hero-screenshot__title-group) {
		gap: var(--so-space-xs);
		align-items: start;
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-hero-screenshot--tone-inverse.so-foundation-hero-screenshot__caption) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-hero-screenshot--tone-inverse.so-foundation-hero-screenshot__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-hero-screenshot--tone-inverse.so-foundation-hero-screenshot__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-hero-screenshot--tone-inverse.so-foundation-hero-screenshot__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-hero-screenshot--tone-muted.so-foundation-hero-screenshot__root) {
		background: var(--so-color-surface-alt);
	}
	:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__actions) {
		justify-content: center;
	}
	:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__copy-group) {
		align-items: center;
		margin-inline: auto;
		text-align: center;
	}
	:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__heading) {
		margin-inline: auto;
	}
	:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__lead) {
		margin-inline: auto;
	}
	:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__title-group) {
		align-items: center;
		margin-inline: auto;
		text-align: center;
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-hero-screenshot--frame-plain.so-foundation-hero-screenshot__chrome:not(:where(.so-shown--foundation-hero-screenshot, .so-shown--foundation-hero-screenshot-phone))) {
			display: none;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-hero-screenshot--frame-plain.so-foundation-hero-screenshot__chrome:not(:where(.so-shown--foundation-hero-screenshot, .so-shown--foundation-hero-screenshot-tablet))) {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-hero-screenshot--frame-plain.so-foundation-hero-screenshot__chrome:not(:where(.so-shown--foundation-hero-screenshot, .so-shown--foundation-hero-screenshot-desktop))) {
			display: none;
		}
	}
	@media (min-width: 768px) {
		:global(.so-foundation-hero-screenshot__chrome) {
			grid-template-columns: 3.5rem minmax(0, 1fr) 3.5rem;
		}
	}
	@media (max-width: 767.98px) {
		:global(.so-foundation-hero-screenshot__chrome) {
			gap: var(--so-space-xs);
			grid-template-columns: 2.25rem minmax(0, 1fr) 2.25rem;
			padding-inline: var(--so-space-sm);
		}
		:global(.so-foundation-hero-screenshot__dot-1) {
			height: 8px;
			width: 8px;
		}
		:global(.so-foundation-hero-screenshot__dot-2) {
			height: 8px;
			width: 8px;
		}
		:global(.so-foundation-hero-screenshot__dot-3) {
			height: 8px;
			width: 8px;
		}
		:global(.so-foundation-hero-screenshot__dots) {
			gap: var(--so-space-2xs);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-hero-screenshot__actions) {
			align-items: center;
			justify-content: start;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-hero-screenshot__media) {
			aspect-ratio: 16/10;
		}
		:global(.so-foundation-hero-screenshot__primary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-screenshot__secondary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__actions) {
			justify-content: center;
		}
		:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__intro) {
			justify-content: center;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-hero-screenshot__actions) {
			align-items: center;
			justify-content: start;
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-hero-screenshot__inner) {
			gap: var(--so-space-3xl);
		}
		:global(.so-foundation-hero-screenshot__intro) {
			align-items: end;
			column-gap: var(--so-space-3xl);
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		:global(.so-foundation-hero-screenshot__media) {
			aspect-ratio: 16/10;
		}
		:global(.so-foundation-hero-screenshot__primary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-screenshot__secondary) {
			width: fit-content;
		}
		:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__actions) {
			justify-content: center;
		}
		:global(.so-foundation-hero-screenshot--layout-centered.so-foundation-hero-screenshot__intro) {
			grid-template-columns: minmax(0, 1fr);
			justify-content: center;
		}
	}
</style>
