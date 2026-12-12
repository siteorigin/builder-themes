<script>
	/**
	 * Key facts as a ledger: a serif heading, then a definition list hung from a one-pixel ink rule, a hairline between
	 * rows, each label small and quiet with its value beside it (above it in a narrow column, or in the stacked layout),
	 * or as a grid of pairs. A telephone number or an email address is set larger in the serif; an empty value shows a
	 * dash. A block: it takes the ground it is placed on, and paints one of its own only in the linen or deep tone.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'At a glance',
		headingLevel = 'h3',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** A telephone number or an email address, set larger. */
	const direct = (link) => typeof link?.href === 'string' && /^(tel|mailto):/i.test(link.href);
</script>

<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(items)}
		<dl class={['facts__list', so_o?.list]}>
			{#each items as item (item.id)}
				<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
					<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
					<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
					     reads as written, while an Arabic date still reads right to left. -->
					<dd class={['facts__value', has(item.value) && direct(item.link) && 'facts__value--direct', so_o?.value, so_oi?.[item.id]?.value]}>
						{#if !has(item.value)}
							—
						{:else if has(item.link)}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" class="facts__link" dir="auto">{item.value}</SoLink>
						{:else}
							<span data-so-text={so_text?.('items.value', item.id)} dir="auto">{item.value}</span>
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>

<style>
	:where(.facts) {
		--facts-rule: var(--so-color-border);
		--facts-edge: var(--so-color-text);
		--facts-quiet: var(--so-color-muted);
	}
	.facts {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* Linen and deep are grounds of their own, so they keep their contents off their edges. */
	/* Paper paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.facts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.facts--tone-muted) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.facts--tone-inverse) {
		--facts-rule: color-mix(in srgb, currentColor 22%, transparent);
		--facts-edge: currentColor;
		--facts-quiet: color-mix(in srgb, currentColor 80%, transparent);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.facts__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}

	.facts__list {
		display: grid;
		margin: 0;
		border-block-start: 1px solid var(--facts-edge);
	}
	.facts__row {
		display: grid;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
	}
	:where(.facts__row + *).facts__row {
		border-block-start: 1px solid var(--facts-rule);
	}
	.facts__label {
		color: var(--facts-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.facts__value {
		min-width: 0;
		margin: 0;
		white-space: pre-line;
		text-wrap: pretty;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.facts__value--direct {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A fingertip-sized target around a value of one line, without moving the row. */
	:where(.facts__value) :global(.facts__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block: calc((1lh - 2.75rem) / 2);
	}
	:where(.facts__value--direct) :global(.facts__link) {
		text-decoration-color: transparent;
	}
	@media (hover: hover) {
		:where(.facts__value--direct) :global(.facts__link:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}

	/* Labels beside values where the column is wide enough. */
	@container (min-width: 26rem) {
		:where(.facts--layout-default) .facts__row {
			grid-template-columns: minmax(7rem, 2fr) minmax(0, 3fr);
			align-items: baseline;
			column-gap: var(--so-space-lg);
		}
	}

	/* A grid of pairs: two across where they fit, each pair on its own hairline, the ink rule broken at the gutter. */
	:where(.facts--layout-grid) .facts__list {
		border-block-start: 0;
	}
	:where(.facts--layout-grid) .facts__row {
		border-block-start: 1px solid var(--facts-rule);
	}
	:where(.facts--layout-grid .facts__list) > .facts__row:where(:first-child) {
		border-block-start-color: var(--facts-edge);
	}
	@container (min-width: 30rem) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.facts--layout-grid .facts__list) > .facts__row:where(:nth-child(2)) {
			border-block-start-color: var(--facts-edge);
		}
	}
</style>
