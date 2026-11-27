<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";
	import SoRichText from "../runtime/RichText.svelte";

	let {
		actionLabel = "Book a first visit",
		actionLink = null,
		body = [{"type":"p","spans":[{"text":"Before we draw anything we spend a morning in your home, learning how you live, what matters most and what you would "},{"text":"happily leave behind","strong":true},{"text":"."}]}],
		eyebrow = "Our approach",
		heading = "Good projects start with listening",
		headingLevel = "h2",
		image = {"src":null,"alt":"Two people reviewing plans at a table"},
		link = null,
		linkLabel = "More about us",
		points = [{"id":"item-1","text":"A two-hour first visit at a fixed fee"},{"id":"item-2","text":"A written list of priorities to keep, whoever you hire"},{"id":"item-3","text":"The designer you meet sees the project through"}],
		variant_tone = "default",
		variant_layout = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-content-media__root", so_o?.["root"], `so-foundation-content-media--tone-${variant_tone}`, `so-foundation-content-media--layout-${variant_layout}`, className]} id={so_id}>
	<div class={["so-foundation-content-media__inner"]}>
		<div class={["so-foundation-content-media__grid", `so-foundation-content-media--layout-${variant_layout}`]}>
			<div class={["so-foundation-content-media__content"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-content-media__eyebrow", `so-foundation-content-media--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-content-media__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-content-media__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-content-media__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-content-media__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-content-media__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-content-media__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				<SoRichText value={body} class={["so-foundation-content-media__body", so_o?.["body"], `so-foundation-content-media--tone-${variant_tone}`]} />
				{#if has(points)}
					<ul class={["so-foundation-content-media__points", so_o?.["points"]]}>
						{#each points ?? [] as item (item.id)}
							<li class={["so-foundation-content-media__point"]}>
								<span class={["so-foundation-content-media__point-mark", so_o?.["mark"], so_oi?.[item.id]?.["mark"], `so-foundation-content-media--tone-${variant_tone}`]}>
									<SoIcon name={"check"} class={["so-foundation-content-media__point-icon"]} />
								</span>
								<span class={["so-foundation-content-media__point-text"]}>{item.text}</span>
							</li>
						{/each}
					</ul>
				{/if}
				{#if has(actionLabel) || has(linkLabel)}
					<div class={["so-foundation-content-media__actions"]}>
						{#if has(actionLabel)}
							<SoLink link={actionLink} appearance={"primary"} class={["so-foundation-content-media__action", so_o?.["action"]]}>{actionLabel}</SoLink>
						{/if}
						{#if has(linkLabel)}
							<SoLink link={link} appearance={"text"} class={["so-foundation-content-media__text-link", so_o?.["link"]]}>{linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
			<figure class={["so-foundation-content-media__media-wrap", so_o?.["frame"], `so-foundation-content-media--layout-${variant_layout}`]}>
				<SoImage image={image} eager={so_eager} class={["so-foundation-content-media__media", so_o?.["media"]]} />
			</figure>
		</div>
	</div>
</section>

<style>
	:global(.so-foundation-content-media__action) {
		width: 100%;
	}
	:global(.so-foundation-content-media__actions) {
		gap: var(--so-space-xs);
		align-items: stretch;
		display: flex;
		flex-direction: column;
		margin-block-start: var(--so-space-xl);
		width: 100%;
	}
	:global(.so-foundation-content-media__body) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		margin-block-start: var(--so-space-md);
		max-width: 32em;
	}
	:global(.so-foundation-content-media__content) {
		gap: 0;
		align-items: start;
		display: flex;
		flex-direction: column;
		min-width: 0px;
	}
	:global(.so-foundation-content-media__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		margin-block-end: var(--so-space-xs);
	}
	:global(.so-foundation-content-media__grid) {
		gap: var(--so-space-2xl);
		align-items: center;
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-content-media__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-content-media__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-content-media__media) {
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: calc(var(--so-radius-lg) - var(--so-space-xs));
	}
	:global(.so-foundation-content-media__media-wrap) {
		background: color-mix(in srgb, currentColor 4%, transparent);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		min-width: 0px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:global(.so-foundation-content-media__point) {
		gap: var(--so-space-sm);
		align-items: start;
		display: flex;
		flex-direction: row;
		flex-wrap: nowrap;
	}
	:global(.so-foundation-content-media__point-mark) {
		align-items: center;
		color: var(--so-color-brand);
		flex-shrink: 0;
		display: flex;
		flex-direction: row;
		height: 1lh;
	}
	:global(.so-foundation-content-media__point-text) {
		min-width: 0px;
	}
	:global(.so-foundation-content-media__points) {
		gap: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		display: flex;
		flex-direction: column;
		margin-block-start: var(--so-space-xl);
		max-width: 34em;
	}
	:global(.so-foundation-content-media__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-content-media__text-link) {
		justify-content: start;
		min-height: 44px;
		text-align: start;
		width: fit-content;
	}
	:global(.so-foundation-content-media--tone-inverse.so-foundation-content-media__body) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-content-media--tone-inverse.so-foundation-content-media__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-media--tone-inverse.so-foundation-content-media__point-mark) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-content-media--tone-inverse.so-foundation-content-media__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-content-media--tone-muted.so-foundation-content-media__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-content-media__action) {
			width: fit-content;
		}
		:global(.so-foundation-content-media__actions) {
			align-items: center;
			column-gap: var(--so-space-xl);
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-content-media__action) {
			width: fit-content;
		}
		:global(.so-foundation-content-media__actions) {
			align-items: center;
			column-gap: var(--so-space-xl);
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
		}
		:global(.so-foundation-content-media__grid) {
			gap: var(--so-space-3xl);
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		:global(.so-foundation-content-media__media-wrap) {
			order: -1;
		}
		:global(.so-foundation-content-media--layout-media-end.so-foundation-content-media__grid) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:global(.so-foundation-content-media--layout-media-end.so-foundation-content-media__media-wrap) {
			order: 0;
		}
	}
</style>
