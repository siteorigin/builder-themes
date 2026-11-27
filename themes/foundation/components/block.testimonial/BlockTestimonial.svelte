<script>
	import { has } from "../runtime/util.js";
	import SoIcon from "../runtime/Icon.svelte";
	import SoImage from "../runtime/Image.svelte";
	import SoLink from "../runtime/Link.svelte";

	let {
		disclosure = "A sample testimonial: replace it with a client’s own words, used with their permission.",
		initials = "AH",
		name = "Amelia Hart",
		portrait = {"src":null,"alt":""},
		quote = "We had a narrow terrace and no idea what to do with the back room. After the site visit we had a plan and a fixed fee, and ten weeks later a kitchen we actually cook in.",
		role = "Kitchen and dining room, Ashford",
		sourceLabel = "",
		sourceLink = null,
		variant_size = "default",
		variant_tone = "default",
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<figure class={["so-foundation-block-testimonial__root", so_o?.["root"], `so-foundation-block-testimonial--size-${variant_size}`, `so-foundation-block-testimonial--tone-${variant_tone}`, className]} id={so_id}>
	<blockquote class={["so-foundation-block-testimonial__quote-block"]}>
		<SoIcon name={"quote"} class={["so-foundation-block-testimonial__quote-mark", `so-foundation-block-testimonial--size-${variant_size}`, `so-foundation-block-testimonial--tone-${variant_tone}`]} />
		<p class={["so-foundation-block-testimonial__quote", so_o?.["quote"], `so-foundation-block-testimonial--size-${variant_size}`]}>{quote}</p>
	</blockquote>
	{#if ((has(portrait) || has(initials) && !has(portrait) || (has(name) || has(role))) || has(sourceLabel)) || has(disclosure)}
		<figcaption class={["so-foundation-block-testimonial__attribution", so_o?.["attribution"]]}>
			{#if (has(portrait) || has(initials) && !has(portrait) || (has(name) || has(role))) || has(sourceLabel)}
				<div class={["so-foundation-block-testimonial__attribution-row"]}>
					{#if has(portrait) || has(initials) && !has(portrait) || (has(name) || has(role))}
						<div class={["so-foundation-block-testimonial__speaker"]}>
							{#if has(portrait)}
								<SoImage image={portrait} eager={so_eager} sizes="48px" fallbackAlt={""} class={["so-foundation-block-testimonial__portrait", so_o?.["portrait"]]} />
							{/if}
							{#if !has(portrait)}
								{#if has(initials)}
									<div class={["so-foundation-block-testimonial__initials-disc"]}>
										<span class={["so-foundation-block-testimonial__initials", `so-foundation-block-testimonial--tone-${variant_tone}`]}>{initials}</span>
									</div>
								{/if}
							{/if}
							{#if has(name) || has(role)}
								<div class={["so-foundation-block-testimonial__person"]}>
									{#if has(name)}
										<p class={["so-foundation-block-testimonial__name", `so-foundation-block-testimonial--size-${variant_size}`]}>{name}</p>
									{/if}
									{#if has(role)}
										<p class={["so-foundation-block-testimonial__role", `so-foundation-block-testimonial--tone-${variant_tone}`]}>{role}</p>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
					{#if has(sourceLabel)}
						<SoLink link={sourceLink} appearance={"text"} class={["so-foundation-block-testimonial__source", so_o?.["source"]]}>{sourceLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if has(disclosure)}
				<p class={["so-foundation-block-testimonial__disclosure", `so-foundation-block-testimonial--tone-${variant_tone}`]}>{disclosure}</p>
			{/if}
		</figcaption>
	{/if}
</figure>

<style>
	:global(.so-foundation-block-testimonial__attribution) {
		gap: var(--so-space-xs);
		display: flex;
		flex-direction: column;
		margin-block-start: auto;
	}
	:global(.so-foundation-block-testimonial__attribution-row) {
		align-items: center;
		column-gap: var(--so-space-lg);
		justify-content: start;
		display: flex;
		flex-direction: row;
		row-gap: var(--so-space-md);
		flex-wrap: wrap;
	}
	:global(.so-foundation-block-testimonial__disclosure) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		max-width: 40em;
	}
	:global(.so-foundation-block-testimonial__initials) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-block-testimonial__initials-disc) {
		align-items: center;
		align-self: start;
		background: color-mix(in srgb, currentColor 7%, transparent);
		flex-shrink: 0;
		height: 48px;
		justify-content: center;
		display: flex;
		flex-direction: row;
		border-radius: var(--so-radius-pill);
		width: 48px;
	}
	:global(.so-foundation-block-testimonial__name) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-weight: 600;
	}
	:global(.so-foundation-block-testimonial__person) {
		justify-content: center;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:global(.so-foundation-block-testimonial__portrait) {
		align-self: start;
		aspect-ratio: 1/1;
		border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		flex-shrink: 0;
		min-height: 0;
		object-fit: cover;
		border-radius: var(--so-radius-pill);
		width: 48px;
	}
	:global(.so-foundation-block-testimonial__quote) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 31em;
	}
	:global(.so-foundation-block-testimonial__quote-block) {
		gap: var(--so-space-sm);
		display: flex;
		flex-direction: column;
	}
	:global(.so-foundation-block-testimonial__quote-mark) {
		color: var(--so-color-accent);
		height: 24px;
		rotate: 180deg;
		width: 24px;
	}
	:global(.so-foundation-block-testimonial__role) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:global(.so-foundation-block-testimonial__root) {
		gap: var(--so-space-lg);
		background: var(--so-color-surface);
		border: var(--so-border-default);
		color: var(--so-color-text);
		flex-grow: 1;
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		border-radius: var(--so-radius-lg);
		width: 100%;
	}
	:global(.so-foundation-block-testimonial__source) {
		justify-content: start;
		margin-block-end: calc(-1 * var(--so-space-sm));
		margin-block-start: calc(-1 * var(--so-space-sm));
		min-height: 44px;
		padding-block: var(--so-space-sm);
		padding-inline: 0;
		text-align: start;
		align-items: last baseline;
	}
	:global(.so-foundation-block-testimonial__speaker) {
		gap: var(--so-space-sm);
		align-items: stretch;
		display: flex;
		flex-direction: row;
		min-width: 0;
	}
	:global(.so-foundation-block-testimonial--size-featured.so-foundation-block-testimonial__name) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-weight: 600;
	}
	:global(.so-foundation-block-testimonial--size-featured.so-foundation-block-testimonial__quote) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 24em;
		text-wrap: balance;
	}
	:global(.so-foundation-block-testimonial--size-featured.so-foundation-block-testimonial__quote-mark) {
		height: 32px;
		width: 32px;
	}
	:global(.so-foundation-block-testimonial--size-featured.so-foundation-block-testimonial__root) {
		gap: var(--so-space-xl);
	}
	:global(.so-foundation-block-testimonial--tone-inverse.so-foundation-block-testimonial__disclosure) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-testimonial--tone-inverse.so-foundation-block-testimonial__initials) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-testimonial--tone-inverse.so-foundation-block-testimonial__quote-mark) {
		color: var(--so-color-accent);
	}
	:global(.so-foundation-block-testimonial--tone-inverse.so-foundation-block-testimonial__role) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:global(.so-foundation-block-testimonial--tone-inverse.so-foundation-block-testimonial__root) {
		background: var(--so-color-inverse);
		border: 0;
		color: var(--so-color-on-inverse);
	}
	:global(.so-foundation-block-testimonial--tone-muted.so-foundation-block-testimonial__root) {
		background: var(--so-color-surface-alt);
		border: 0;
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:global(.so-foundation-block-testimonial--size-featured.so-foundation-block-testimonial__root) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
	}
	@media (min-width: 1024px) {
		:global(.so-foundation-block-testimonial--size-featured.so-foundation-block-testimonial__root) {
			padding-block: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
	}
</style>
