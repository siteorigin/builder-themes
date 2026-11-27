<script>
	import { has } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";

	let {
		heading = "Cafés, clinics and homes we have designed for",
		logos = [{"id":"item-1","name":"Fernhill Yoga","logo":{"src":null,"alt":""}},{"id":"item-2","name":"Copperline","logo":{"src":null,"alt":""}},{"id":"item-3","name":"Marlow & Co","logo":{"src":null,"alt":""}},{"id":"item-4","name":"Old Mill Physio","logo":{"src":null,"alt":""}},{"id":"item-5","name":"Oakhurst","logo":{"src":null,"alt":""}}],
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-logos-strip__root", so_o?.["root"], `so-foundation-logos-strip--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-logos-strip__inner"]}>
		{#if has(heading)}
			<p class={["so-foundation-logos-strip__heading", so_o?.["heading"], `so-foundation-logos-strip--tone-${variant_tone}`]}>{heading}</p>
		{/if}
		<ul class={["so-foundation-logos-strip__row", so_o?.["row"]]}>
			{#each logos ?? [] as item (item.id)}
				<li class={["so-foundation-logos-strip__logo-item"]}>
					{#if has(item.logo)}
						<SoImage image={item.logo} fallbackAlt={item.name} class={["so-foundation-logos-strip__logo-image", `so-foundation-logos-strip--tone-${variant_tone}`]} />
					{/if}
					{#if !has(item.logo)}
						<span class={["so-foundation-logos-strip__wordmark", so_o?.["wordmark"], so_oi?.[item.id]?.["wordmark"], `so-foundation-logos-strip--tone-${variant_tone}`]}>{item.name}</span>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	:global(.so-foundation-logos-strip__heading) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		margin-inline: auto;
		max-width: 36em;
		text-align: center;
	}
	:global(.so-foundation-logos-strip__inner) {
		gap: var(--so-space-lg);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-logos-strip__logo-image) {
		height: 32px;
		max-width: 96px;
		min-height: 0;
		object-fit: contain;
		width: auto;
		filter: grayscale(1) contrast(1.15) opacity(0.7);
	}
	:global(.so-foundation-logos-strip__logo-item) {
		align-items: center;
		justify-content: center;
		display: flex;
		flex-direction: row;
		min-height: 44px;
		min-width: 0;
		padding-inline: var(--so-space-2xs);
		width: 50%;
	}
	:global(.so-foundation-logos-strip__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-logos-strip__row) {
		align-items: center;
		column-gap: 0;
		justify-content: center;
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-lg);
		flex-wrap: wrap;
	}
	:global(.so-foundation-logos-strip__wordmark) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: var(--so-color-muted);
		font-family: var(--so-font-display);
		font-size: calc(var(--so-text-h3-size) * 1.1);
		font-weight: 500;
		line-height: 1.2;
		text-align: center;
	}
	:global(.so-foundation-logos-strip--tone-inverse.so-foundation-logos-strip__heading) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-logos-strip--tone-inverse.so-foundation-logos-strip__logo-image) {
		filter: brightness(0) invert(1) opacity(0.72);
	}
	:global(.so-foundation-logos-strip--tone-inverse.so-foundation-logos-strip__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-logos-strip--tone-inverse.so-foundation-logos-strip__wordmark) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-logos-strip--tone-muted.so-foundation-logos-strip__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-logos-strip__logo-image) {
			height: 36px;
			max-width: 108px;
		}
		:global(.so-foundation-logos-strip__logo-item) {
			width: 33.333%;
		}
		:global(.so-foundation-logos-strip__row) {
			margin-inline: auto;
			max-width: 640px;
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-logos-strip__inner) {
			gap: var(--so-space-xl);
		}
		:global(.so-foundation-logos-strip__logo-image) {
			height: 40px;
			max-width: 120px;
		}
		:global(.so-foundation-logos-strip__logo-item) {
			padding-inline: 0;
			width: auto;
		}
		:global(.so-foundation-logos-strip__root) {
			padding-block: var(--so-space-3xl);
		}
		:global(.so-foundation-logos-strip__row) {
			column-gap: var(--so-space-2xl);
			margin-inline: auto;
			max-width: 1000px;
			row-gap: var(--so-space-xl);
		}
		:global(.so-foundation-logos-strip__wordmark) {
			font-size: calc(var(--so-text-h3-size) * 1.25);
		}
	}
</style>
