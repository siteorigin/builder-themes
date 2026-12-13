<script>
	/**
	 * Contact details: the ways to reach the business (email, phone, address, hours), each a small card with an optional icon,
	 * beside a heading and one action from desktop up. A method with a link is one target, including its directions or collect-by time.
	 * As Ruled lines each is a label and its value under a hairline; as a Sign the first is set the size of a shop front,
	 * the rest in a row under it.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Contact the shop',
		headingLevel = 'h2',
		lead = 'For an order enquiry, include your order number so we can find the right parcel.',
		items = [],
		showIcons = true,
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
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasMethod = (item) => has(item?.value) || has(item?.label);
	const methods = $derived(items.some(hasMethod));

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
{#snippet value(copy)}{@const parts = emailParts(copy)}{#if parts}<bdi dir="ltr">{#each parts as part, i (i)}{#if i}<wbr />{/if}{part}{/each}</bdi>{:else if /^\+?[0-9][0-9 ()–.-]+$/.test(copy.trim())}<bdi dir="ltr">{copy}</bdi>{:else}{copy}{/if}{/snippet}

<section class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, !hasIntro && !hasAction && !methods && 'contact--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['contact__inner', so_o?.container]}>
		{#if hasIntro || hasAction}
			<div class={['contact__content', so_o?.content]}>
				{#if hasIntro}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if hasAction}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={so_o?.action}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if methods}
			<ul class={['contact__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if hasMethod(item)}
						<li class="contact__entry">
							<SoLink link={item.link} card="div" class={['contact__method', variant_layout === 'cards' && 'so-surface', so_o?.method, so_oi?.[item.id]?.method]}>
								{#if variant_layout === 'cards' && showIcons && has(item.icon)}
									<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
								{/if}
								<div class="contact__text">
									{#if has(item.label) && has(item.value)}
										<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
									{/if}
									<span data-so-text={so_text?.(has(item.value) ? 'items.value' : 'items.label', item.id)} class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>{@render value(has(item.value) ? item.value : item.label)}</span>
									{#if has(item.note)}
										<span data-so-text={so_text?.('items.note', item.id)} class={['contact__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</span>
									{/if}
								</div>
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.contact {
		padding-block: var(--so-space-section);
		overflow-wrap: anywhere;
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.contact:where(.contact--empty) {
		padding-block: 0;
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
		max-width: var(--so-container-reading);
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
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.contact__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 54ch;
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
		--contact-sign: 100;
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	/* Each method its own light card, which keeps the light ground's colours on any tone. */
	.contact__entry {
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.contact__entry) > :global(.contact__method) {
		display: flex;
		align-items: center;
		min-width: 0;
		min-height: 44px;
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
		flex: none;
		width: 2.5rem;
		aspect-ratio: 1;
		border-radius: var(--so-radius-pill);
		background: color-mix(in srgb, var(--so-color-brand) 10%, transparent);
		color: var(--so-color-brand);
	}
	.contact__text {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.contact__label,
	.contact__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.contact__value {
		font-weight: var(--so-text-button-weight);
	}
	:where(.contact__entry) > :global(.contact__method:where(a:focus-visible)) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		:global(:where(a.contact__method:hover)) .contact__value {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		.contact__list:where(:has(.contact__entry + .contact__entry)) {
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

	/* With no heading of its own the methods stand side by side across the width. */
	@media (min-width: 768px) {
		.contact__list:where(:only-child) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		}
	}
	@media (max-width: 479.98px) {
		:where(.contact__entry) > :global(.contact__method) {
			gap: var(--so-space-xs);
			padding: var(--so-space-md);
		}
	}

	:where(.contact--tone-campaign) .contact__lead {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}

	/* Ruled lines and the Sign draw no boxes: the words stand on the section's ground, in its ink. */
	:where(.contact--layout-rows, .contact--layout-sign) :where(.contact__entry) > :global(.contact__method) {
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	.contact__label:where(.contact--layout-rows *, .contact--layout-sign *),
	.contact__note:where(.contact--layout-rows *, .contact--layout-sign *) {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	.contact__list:where(.contact--layout-rows *) {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.contact--layout-rows) :where(.contact__entry) > :global(.contact__method) {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.contact__list:where(.contact--layout-sign *) {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-space-2xl);
	}
	:where(.contact--layout-sign .contact__entry:first-child) .contact__value {
		font-family: var(--so-text-display-family);
		font-size: max(var(--so-text-body-size), calc(var(--so-text-h3-size) * var(--contact-sign) / 100));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	@media (min-width: 768px) {
		:where(.contact--layout-sign .contact__entry:first-child) .contact__value {
			font-size: calc(var(--so-text-display-size) * var(--contact-sign) / 100);
		}
		.contact__list:where(.contact--layout-sign *) {
			grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
		}
		.contact__entry:where(.contact--layout-sign *):where(:first-child) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		:where(.contact--layout-sign .contact__entry:first-child) .contact__value {
			font-size: calc(var(--so-text-display-size) * 1.16 * var(--contact-sign) / 100);
		}
		/* Its heading stands over it, not beside. */
		.contact__inner:where(.contact--layout-sign *):where(:has(> .contact__content + .contact__list)) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
