<script>
	/**
	 * Project sheet. A statement and its evidence, with a ruled set of credits one step down. In the margin setting
	 * the facts come first on a wide page. The colophon sets them in a strip under the story. The two slots keep
	 * a print or a film with its explanation, and links and acknowledgements with the credits.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'The brief',
		heading = 'One mark for a whole bakery',
		headingLevel = 'h2',
		lead = '',
		body = [],
		items = [],
		drop = true,
		variant_tone = 'default',
		variant_layout = 'step',
		variant_scale = 'section',
		slot_story = undefined,
		slot_credits = undefined,
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasStory = $derived(has(eyebrow) || has(heading) || has(lead) || has(body) || Boolean(slot_story) || so_editing === true);
	const present = (item) => has(item.label) || has(item.value);
	const facts = $derived(items.some(present));
	const hasCredits = $derived(facts || Boolean(slot_credits) || so_editing === true);
</script>

<section
	class={[
		'sheet', 'so-section', `sheet--tone-${variant_tone}`, `sheet--layout-${variant_layout}`, `sheet--scale-${variant_scale}`,
		hasStory && hasCredits && 'sheet--pair', drop && 'sheet--drop', so_o?.root, className
	]}
	hidden={!hasStory && !hasCredits}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['sheet__inner', so_o?.container]}>
		<div class={['sheet__story', so_o?.story]} hidden={!hasStory}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['sheet__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['sheet__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['sheet__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if has(body)}
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['sheet__body', so_o?.body]} />
			{/if}
			<div class={['sheet__evidence', so_o?.evidence]}>
				{@render slot_story?.()}
			</div>
		</div>
		<div class={['sheet__credits', so_o?.credits]} hidden={!hasCredits}>
			{#if facts}
				<ul class={['sheet__facts', so_o?.facts]} role="list">
					{#each items as item (item.id)}
						{#if present(item)}
							<li class={['sheet__item', so_o?.item, so_oi?.[item.id]?.item]}>
								{#if has(item.label)}
									<span data-so-text={so_text?.('items.label', item.id)} class={['sheet__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
								{/if}
								{#if has(item.value)}
									{#if has(item.link)}
										<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain"
											class={['sheet__link', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</SoLink>
									{:else}
										<span data-so-text={so_text?.('items.value', item.id)} class={['sheet__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
									{/if}
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
			<div class={['sheet__extra', so_o?.extra]}>
				{@render slot_credits?.()}
			</div>
		</div>
	</div>
</section>

<style>
	.sheet {
		container: project / inline-size;
		padding-inline: var(--so-container-gutter);
		padding-block: var(--so-space-section);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.sheet:where(.sheet--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.sheet:where(.sheet--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.sheet:where(.sheet--tone-brand) {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--so-table-pin-fill: var(--so-color-field, var(--so-color-brand));
		--so-surface-action: var(--so-color-field-action, var(--so-color-on-field, var(--so-color-on-brand)));
		--so-surface-action-text: var(--so-color-on-field-action, var(--so-color-field, var(--so-color-brand)));
		--so-surface-action-hover: color-mix(in srgb, var(--so-surface-action) 88%, var(--so-color-field, var(--so-color-brand)));
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.sheet__inner {
		--sheet-share: 7;
		--sheet-drop: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.sheet__story,
	.sheet__credits,
	.sheet__evidence,
	.sheet__extra {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-lg);
	}
	.sheet__evidence:where(:empty),
	.sheet__extra:where(:empty),
	.sheet__story:where([hidden]),
	.sheet__credits:where([hidden]),
	.sheet:where([hidden]) {
		display: none;
	}
	.sheet__eyebrow,
	.sheet__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.sheet__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		max-width: 16em;
	}
	:where(.sheet--scale-title) .sheet__heading {
		font-family: var(--so-text-h1-family);
		font-size: min(var(--so-text-h1-size), max(var(--so-text-h3-size), 12cqi));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.sheet__lead {
		max-width: 31em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		text-wrap: pretty;
	}
	:where(.sheet__story) :global(.sheet__body) {
		max-width: 62ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.sheet__credits {
		container: project-facts / inline-size;
	}
	.sheet__facts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding: 0;
		margin: 0;
		list-style: none;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.sheet__item {
		position: relative;
		min-height: 2.75rem;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid currentColor;
		break-inside: avoid;
	}
	.sheet__value,
	:where(.sheet__item) :global(.sheet__link) {
		white-space: pre-line;
	}
	:where(.sheet__item) :global(.sheet__link:where([href])) {
		display: flex;
		align-items: center;
		width: fit-content;
		min-width: 2.75rem;
		min-height: 2.75rem;
		margin-block: calc(-1 * var(--so-space-xs));
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.18em;
		text-decoration-thickness: 0.07em;
	}
	:where(.sheet__item) :global(.sheet__link:where([href]))::before {
		content: '';
		position: absolute;
		inset: 0;
	}
	.sheet__item:where(:has(:global(.sheet__link:focus-visible))) {
		outline: var(--so-space-rule, 2px) solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	@media (hover: hover) {
		:where(.sheet__item) :global(.sheet__link:where([href]:hover)) {
			text-decoration-thickness: 0.13em;
		}
	}
	@container project-facts (min-width: 21rem) {
		.sheet__item {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			column-gap: var(--so-space-md);
		}
		.sheet__item > :global(:where(:only-child)) {
			grid-column: 1 / -1;
		}
	}
	@container project-facts (min-width: 32rem) {
		:where(.sheet--layout-strip) .sheet__facts {
			grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.sheet--layout-strip) .sheet__item {
			display: flex;
			flex-direction: column;
			gap: var(--so-space-sm);
			padding-block: var(--so-space-md);
		}
	}
	@container project (min-width: 49rem) {
		:where(.sheet--pair:not(.sheet--layout-strip)) .sheet__inner {
			--sheet-columns: max(2, var(--so-grid-columns));
			--sheet-span: clamp(1, round(var(--sheet-columns) * var(--sheet-share) / 12, 1), var(--sheet-columns) - 1);
			grid-template-columns: repeat(var(--sheet-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--sheet-columns));
		}
		:where(.sheet--pair:not(.sheet--layout-strip)) .sheet__story {
			grid-column: 1 / span var(--sheet-span);
			grid-row: 1;
			padding-inline-end: var(--so-space-lg);
		}
		:where(.sheet--pair:not(.sheet--layout-strip)) .sheet__credits {
			grid-column: calc(var(--sheet-span) + 1) / -1;
			grid-row: 1;
		}
		:where(.sheet--layout-margin.sheet--pair) .sheet__story {
			grid-column: span var(--sheet-span) / -1;
			padding-inline-end: 0;
			padding-inline-start: var(--so-space-lg);
		}
		:where(.sheet--layout-margin.sheet--pair) .sheet__credits {
			grid-column: 1 / calc(-1 - var(--sheet-span));
		}
		:where(.sheet--layout-step.sheet--pair.sheet--drop) .sheet__credits,
		:where(.sheet--layout-margin.sheet--pair.sheet--drop) .sheet__story {
			margin-block-start: calc(var(--sheet-drop) * var(--so-space-step, var(--so-space-xl)));
		}
	}
</style>
