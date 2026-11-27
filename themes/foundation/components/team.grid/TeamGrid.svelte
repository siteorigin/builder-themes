<script>
	import { has } from "../runtime/util.js";
	import SoImage from "../runtime/Image.svelte";

	let {
		eyebrow = "The team",
		heading = "The people you will work with",
		headingLevel = "h2",
		lead = "A small, experienced team who care about getting the details right.",
		people = [{"id":"item-1","portrait":{"src":null,"alt":""},"name":"Hannah Wells","role":"Founder & lead designer","bio":"Fifteen years designing homes and small workplaces."},{"id":"item-2","portrait":{"src":null,"alt":""},"name":"Marcus Lee","role":"Project manager","bio":"Keeps every schedule, budget and contractor on track."},{"id":"item-3","portrait":{"src":null,"alt":""},"name":"Sofia Alvarez","role":"Interior designer","bio":"Specializes in materials, color and lighting."}],
		variant_tone = "default",
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={["so-foundation-team-grid__root", so_o?.["root"], `so-foundation-team-grid--tone-${variant_tone}`, className]} id={so_id}>
	<div class={["so-foundation-team-grid__inner"]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={["so-foundation-team-grid__intro"]}>
				{#if has(eyebrow)}
					<p class={["so-foundation-team-grid__eyebrow", `so-foundation-team-grid--tone-${variant_tone}`]}>{eyebrow}</p>
				{/if}
				{#if has(heading)}
					{#if headingLevel === "h1"}
						<h1 class={["so-foundation-team-grid__heading", so_o?.["heading"]]}>{heading}</h1>
					{:else if headingLevel === "h3"}
						<h3 class={["so-foundation-team-grid__heading", so_o?.["heading"]]}>{heading}</h3>
					{:else if headingLevel === "h4"}
						<h4 class={["so-foundation-team-grid__heading", so_o?.["heading"]]}>{heading}</h4>
					{:else if headingLevel === "h5"}
						<h5 class={["so-foundation-team-grid__heading", so_o?.["heading"]]}>{heading}</h5>
					{:else if headingLevel === "h6"}
						<h6 class={["so-foundation-team-grid__heading", so_o?.["heading"]]}>{heading}</h6>
					{:else}
						<h2 class={["so-foundation-team-grid__heading", so_o?.["heading"]]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}
					<p class={["so-foundation-team-grid__lead", `so-foundation-team-grid--tone-${variant_tone}`]}>{lead}</p>
				{/if}
			</div>
		{/if}
		<ul class={["so-foundation-team-grid__grid", so_o?.["grid"]]}>
			{#each people ?? [] as item (item.id)}
				<li class={["so-foundation-team-grid__member"]}>
					{#if has(item.portrait)}
						<SoImage image={item.portrait} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={["so-foundation-team-grid__portrait", so_o?.["portrait"], so_oi?.[item.id]?.["portrait"]]} />
					{/if}
					<h3 class={["so-foundation-team-grid__name", so_o?.["name"], so_oi?.[item.id]?.["name"]]}>{item.name}</h3>
					{#if has(item.role)}
						<p class={["so-foundation-team-grid__role", `so-foundation-team-grid--tone-${variant_tone}`]}>{item.role}</p>
					{/if}
					{#if has(item.bio)}
						<p class={["so-foundation-team-grid__bio", `so-foundation-team-grid--tone-${variant_tone}`]}>{item.bio}</p>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	:global(.so-foundation-team-grid__bio) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-team-grid__eyebrow) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:global(.so-foundation-team-grid__grid) {
		gap: var(--so-space-xl);
		grid-template-columns: repeat(1, minmax(0, 1fr));
		display: grid;
	}
	:global(.so-foundation-team-grid__heading) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:global(.so-foundation-team-grid__inner) {
		gap: var(--so-space-2xl);
		display: flex;
		flex-direction: column;
		margin-inline: auto;
		max-width: var(--so-container-content);
		width: 100%;
	}
	:global(.so-foundation-team-grid__intro) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		max-width: 760px;
		text-align: start;
	}
	:global(.so-foundation-team-grid__lead) {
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
	:global(.so-foundation-team-grid__member) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-team-grid__name) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:global(.so-foundation-team-grid__portrait) {
		aspect-ratio: 4/5;
		margin-block-end: var(--so-space-sm);
		object-fit: cover;
		border-radius: var(--so-radius-lg);
	}
	:global(.so-foundation-team-grid__role) {
		color: var(--so-color-brand);
		font-size: 0.95rem;
		font-weight: 500;
	}
	:global(.so-foundation-team-grid__root) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:global(.so-foundation-team-grid--tone-inverse.so-foundation-team-grid__bio) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-team-grid--tone-inverse.so-foundation-team-grid__eyebrow) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-team-grid--tone-inverse.so-foundation-team-grid__lead) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-team-grid--tone-inverse.so-foundation-team-grid__role) {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:global(.so-foundation-team-grid--tone-inverse.so-foundation-team-grid__root) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-team-grid--tone-muted.so-foundation-team-grid__root) {
		background: var(--so-color-surface-alt);
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-team-grid__grid) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-team-grid__grid) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:global(.so-foundation-team-grid__lead) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
