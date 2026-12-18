<script>
	/** Contact details in a ruled list, with one action under the introduction. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Contact',
		heading = 'Let’s talk about your project',
		headingLevel = 'h2',
		lead = 'Email us a sketch or call to talk through the room. If you’d like to see materials in person, ask us to arrange a visit.',
		items = [],
		actionLabel = 'Email us',
		actionLink = { href: 'mailto:hello@example.com' },
		iconPlacement = 'side',
		showRules = true,
		actionStyle = 'primary',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	// Set in a line, a detail is a link among the words round it, in the theme's own link style.
	const valueAppearance = $derived(variant_layout === 'inline' ? 'link' : 'plain');
	// Set in a line on the default tone, the block paints no ground of its own, so it names no tone: the link and focus
	// colours of the ground round it (a dark section's, say) reach its links.
	const ownGround = $derived(variant_layout !== 'inline' || variant_tone !== 'default');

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
<section
	class={[
		'contact', 'so-section',
		ownGround && `contact--tone-${variant_tone}`,
		`contact--layout-${variant_layout}`,
		// No room of its own above or below, so no section after it joins its band.
		variant_layout === 'inline' && 'contact--spacing-none',
		`contact--icons-${iconPlacement}`,
		showRules && 'contact--ruled',
		so_editing && 'contact--editing',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if hasIntro || action}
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
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		<ul class={['contact__list', so_o?.list]}>
			{#each items as item (item.id)}
				{#if has(item.value) || (so_editing && has(item.label))}
					<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
						{#if iconPlacement !== 'hidden' && has(item.icon)}<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>{/if}
						<div class="contact__text">
							{#if has(item.label)}<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>{/if}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance={valueAppearance} class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>{@render value(item.value)}</SoLink>
						</div>
					</li>
				{/if}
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
	.contact:where(.contact--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.contact:where(:not(.contact--editing):not(:has(.contact__content, .contact__method))),
	.contact__list:where(:not(:has(.contact__method))) {
		display: none;
	}

	.contact__inner {
		container: details / inline-size;
		--contact-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	:where(.contact--layout-stacked) .contact__inner {
		max-width: var(--so-container-reading);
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
		max-width: min(100%, var(--so-container-reading));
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
		max-width: 32em;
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

	:where(.contact__content) :global(.contact__action:where(.so-link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: 44px;
	}
	.contact__list {
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0 var(--so-space-xl);
	}
	/* One list on the section's own ground, a hairline over each method. */
	.contact__method {
		position: relative;
		isolation: isolate;
		min-height: 44px;
		display: flex;
		align-items: start;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
	}
	:where(.contact--ruled) .contact__method {
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.contact--icons-above) .contact__method {
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.contact__icon {
		display: flex;
		align-items: center;
		flex: none;
		width: 2rem;
		max-width: 25%;
		min-height: 40px;
		font-size: calc(var(--so-text-body-size) * 1.375);
		color: var(--so-color-brand);
	}
	:where(.contact--tone-inverse) .contact__icon {
		color: var(--so-color-accent);
	}
	.contact__text {
		display: flex;
		flex-direction: column;
		min-width: 0;
		align-self: center;
	}
	:where(.contact--icons-above) .contact__text {
		align-self: stretch;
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
	:where(.contact--tone-inverse) .contact__label {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	/* The link covers the whole row, including its icon and label. Its words sit
	   above the extra hit area so an address can still be selected and copied. */
	:where(.contact:not(.contact--layout-inline) .contact__text) :global(.contact__value) {
		--so-btn-fg: currentColor;
		color: inherit;
		font-weight: var(--so-text-button-weight);
	}
	:where(.contact__text) :global(a.contact__value) {
		min-width: 44px;
		min-height: 44px;
		display: block;
		pointer-events: auto;
		margin-block: min(0px, (1lh - 44px) / 2);
		padding-block: max(0px, (44px - 1lh) / 2);
	}
	:where(.contact__text) :global(a.contact__value)::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
	}
	:where(.contact:not(.contact--editing)) .contact__method:where(:has(:global(a))) :where(.contact__icon, .contact__text) {
		pointer-events: none;
	}
	:where(.contact__text) :global(a.contact__value:where(:focus-visible)) {
		outline: none;
	}
	.contact__method:where(:has(:global(a:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}

	/* Share the line when both parts have room. A width set on the container in the
	   inspector, or larger text, can bring the methods below the introduction. */
	@media (min-width: 1024px) {
		:where(.contact--layout-default) .contact__inner:where(:has(> .contact__content + .contact__list .contact__method)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			align-items: start;
		}
		:where(.contact--layout-details-first) .contact__inner:where(:has(> .contact__content + .contact__list .contact__method)) {
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-space-2xl)) * var(--contact-split) / 12);
			align-items: start;
		}
		:where(.contact--layout-details-first) .contact__list {
			order: -1;
		}
		.contact__lead {
			margin-block-start: var(--so-space-md);
		}
	}
	@container details (width < 56rem) {
		.contact__content,
		.contact__list {
			grid-column: 1 / -1;
			order: 0;
		}
	}
	@container details (42rem <= width < 56rem) {
		:where(.contact:not(.contact--layout-stacked, .contact--layout-lettering, .contact--layout-inline)) .contact__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.contact:not(.contact--layout-lettering, .contact--layout-inline)) .contact__method:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container details (width >= 56rem) {
		:where(.contact:not(.contact--layout-stacked, .contact--layout-lettering, .contact--layout-inline)) .contact__list:where(:only-child) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.contact:not(.contact--layout-columns, .contact--layout-lettering, .contact--layout-inline) .contact__list:only-child) .contact__method:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	/* Keep a row of four for the common email, phone, address and hours. With
	   five or six methods use two rows of three. */
	@container details (width >= 56rem) {
		:where(.contact--layout-columns) .contact__list {
			grid-template-columns: repeat(auto-fit, minmax(max(12rem, (100% - 3 * var(--so-space-xl)) / 4), 1fr));
		}
		:where(.contact--layout-columns) .contact__list:where(:has(> :nth-child(5)):not(:has(> :nth-child(7)))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* Large lettering: the details alone, large enough to read from across a room, as a shop letters them by its
	   door. Two to a line where there is room, on one baseline, the first column the wider; one under another on a
	   narrow screen. A long email address shrinks its column and breaks between its parts. */
	:where(.contact--layout-lettering) .contact__list {
		gap: var(--so-space-xs) var(--so-space-2xl);
		align-items: baseline;
	}
	:where(.contact--layout-lettering) .contact__method {
		padding-block: 0;
	}
	:where(.contact--layout-lettering .contact__text) :global(.contact__value) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	@container details (width >= 56rem) {
		:where(.contact--layout-lettering) .contact__list {
			grid-template-columns: minmax(37%, 1fr) minmax(0, auto);
			row-gap: var(--so-space-md);
		}
	}

	/* In a line: the details as words among others (a sentence, a row of links), on the ground round them. The block
	   keeps no room of its own and sizes to its words, so it can sit beside them in a row. */
	.contact:where(.contact--layout-inline) {
		padding: 0;
	}
	.contact:where(.contact--layout-inline:not([class*='--tone-'])) {
		background: none;
		color: inherit;
	}
	:where(.contact--layout-inline) .contact__inner {
		container-type: normal;
		max-width: none;
	}
	:where(.contact--layout-inline) .contact__list:where(:has(.contact__method)) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-xl);
	}
	:where(.contact--layout-inline) .contact__method {
		align-items: center;
		padding-block: 0;
	}
	/* A link that wraps keeps its 44px target inside its own row, never reaching into the next. */
	:where(.contact--layout-inline .contact__text) :global(a.contact__value) {
		margin-block: 0;
	}
</style>
