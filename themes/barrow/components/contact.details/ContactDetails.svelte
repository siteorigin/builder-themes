<script>
	/**
	 * Contact details: the ways to reach the business (email, phone, address, hours), each a small card with its icon,
	 * beside a heading and one action from desktop up. A method with a link is one generous target, its value the link.
	 * As Ruled lines each is a label and its value under a hairline; as a Sign the first is set the size of a shop front,
	 * the rest in a row under it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Contact details',
		headingLevel = 'h2',
		lead = 'A sentence on the best way to reach you and how soon you reply.',
		items = [],
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'cards',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A value that is one email address, in the parts a narrow card may break it between: its name with the "@", then
	// each part of its domain from its dot on. Null for any other value.
	function emailParts(value) {
		const address = typeof value === 'string' ? value.trim() : '';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(address)) return null;
		const at = address.indexOf('@') + 1;
		return [address.slice(0, at), ...address.slice(at).split(/(?=\.)/)];
	}
</script>

<!-- An email address too long for its card breaks after its "@" or before a dot, never inside a part, so a line never
     ends in the middle of ".example". The breaks add nothing to the text a visitor copies. -->
{#snippet value(copy)}{@const parts = emailParts(copy)}{#if parts}{#each parts as part, i (i)}{#if i}<wbr />{/if}{part}{/each}{:else}{copy}{/if}{/snippet}

<section class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['contact__inner', so_o?.container]}>
		{#if hasIntro || has(actionLabel)}
			<div class={['contact__content', so_o?.content]}>
				{#if hasIntro}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="contact__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={so_o?.action}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		<ul class={['contact__list', so_o?.list]}>
			{#each items as item (item.id)}
				<li class={['contact__method', 'so-surface', so_o?.method, so_oi?.[item.id]?.method]}>
					<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
					<div class="contact__text">
						<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>
						<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class="contact__value">{@render value(item.value)}</SoLink>
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.contact {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.contact:where(.contact--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.contact:where(.contact--tone-campaign) {
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	.contact:where(.contact--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.contact__inner {
		--contact-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.contact__content {
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.contact__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.contact--tone-inverse) .contact__eyebrow {
		color: var(--so-color-accent);
	}
	.contact__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.contact__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.contact__list {
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	/* Each method its own light card, which keeps the light ground's colours on any tone. */
	.contact__method {
		display: flex;
		align-items: start;
		gap: var(--so-space-md);
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.contact__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		min-height: 40px;
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, var(--so-color-brand) 10%, transparent);
		color: var(--so-color-brand);
	}
	.contact__text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.contact__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	/* The value's link reaches up over its label and a little below, so the whole card's text is one target. */
	:where(.contact__text) :global(.contact__value) {
		--so-btn-fg: var(--so-color-text);
		width: 100%;
		/* An address reads left to right wherever it is, and still stands at its label's side of a right-to-left page. */
		text-align: -webkit-match-parent;
		text-align: match-parent;
		margin-block: calc(var(--so-space-lg) * -1) calc(var(--so-space-2xs) * -1);
		padding-block: var(--so-space-lg) var(--so-space-2xs);
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-text);
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		.contact__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* From desktop the heading and its action take five twelfths, the methods the rest: the contact form's column lines,
	   so the two sections a contact page stacks share one inner edge. */
	@media (min-width: 1024px) {
		.contact__inner:where(:has(> .contact__content + .contact__list)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			gap: var(--so-space-2xl);
		}
		.contact__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/* At phone width a short value is still a fingertip wide and tall. */
	@media (max-width: 767.98px) {
		:where(.contact__text) :global(a.contact__value) {
			min-width: 44px;
			min-height: 44px;
		}
	}
	/* With no heading of its own the methods stand side by side across the width. */
	@media (min-width: 768px) {
		.contact__list:where(:only-child) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		}
	}
	@media (max-width: 479.98px) {
		.contact__method {
			gap: var(--so-space-xs);
			padding: var(--so-space-sm);
		}
	}

	:where(.contact--tone-campaign) .contact__lead {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}

	/* Ruled lines and the Sign draw no boxes: the words stand on the section's ground, in its ink. */
	.contact__method:where(.contact--layout-rows *, .contact--layout-sign *) {
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	.contact__icon:where(.contact--layout-rows *, .contact--layout-sign *) {
		display: none;
	}
	.contact__text:where(.contact--layout-rows *, .contact--layout-sign *) {
		width: 100%;
	}
	.contact__label:where(.contact--layout-rows *, .contact--layout-sign *) {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	:where(.contact--layout-rows, .contact--layout-sign) :where(.contact__text) :global(.contact__value) {
		--so-btn-fg: currentColor;
		color: inherit;
	}
	.contact__list:where(.contact--layout-rows *) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.contact__method:where(.contact--layout-rows *) {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.contact__text:where(.contact--layout-rows *) {
		gap: var(--so-space-2xs);
	}
	.contact__list:where(.contact--layout-sign *) {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-space-2xl);
	}
	:where(.contact--layout-sign .contact__method:first-child) :where(.contact__text) :global(.contact__value) {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-body-size) * 1.35);
		line-height: 1.08;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	@media (min-width: 768px) {
		:where(.contact--layout-sign .contact__method:first-child) :where(.contact__text) :global(.contact__value) {
			font-size: var(--so-text-display-size);
			line-height: 1.02;
		}
		.contact__list:where(.contact--layout-sign *) {
			grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		}
		.contact__method:where(.contact--layout-sign *):where(:first-child) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		:where(.contact--layout-sign .contact__method:first-child) :where(.contact__text) :global(.contact__value) {
			font-size: calc(var(--so-text-display-size) * 1.16);
		}
		/* Its heading stands over it, not beside. */
		.contact__inner:where(.contact--layout-sign *):where(:has(> .contact__content + .contact__list)) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
