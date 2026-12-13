<script>
	/**
	 * Endnotes for a report, or a short reading list under an essay. The citation and its note stay on the reading
	 * measure. Beside them, the margin has room for an explanation of where the sources came from. Native numbering
	 * lets an editor continue a list from a previous section without writing a number into each title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Sources and notes',
		headingLevel = 'h2',
		lead = '',
		numbered = true,
		start = 1,
		items = [],
		variant_tone = 'default',
		variant_layout = 'margin',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const first = $derived(Math.max(1, Math.min(Math.trunc(start) || 1, 999)));
	const cited = (item) => has(item.title) || has(item.credit) || has(item.note) || (has(item.linkText) && has(item.link));
</script>

<section
	class={['sources', 'so-section', `sources--tone-${variant_tone}`, `sources--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['sources__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['sources__intro', so_o?.intro]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['sources__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['sources__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items) && items.some(cited)}
			<ol role="list" start={numbered ? first : undefined} data-numbered={numbered || undefined} class={['sources__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if cited(item)}
						<li class={['sources__entry', so_o?.entry, so_oi?.[item.id]?.entry]}>
							{#if has(item.title)}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['sources__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
							{/if}
							{#if has(item.credit)}
								<p data-so-text={so_text?.('items.credit', item.id)} class={['sources__credit', so_o?.credit, so_oi?.[item.id]?.credit]}>{item.credit}</p>
							{/if}
							{#if has(item.note)}
								<p data-so-text={so_text?.('items.note', item.id)} class={['sources__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</p>
							{/if}
							{#if has(item.linkText) && has(item.link)}
								<SoLink data-so-text={so_text?.('items.linkText', item.id)} link={item.link} appearance="link" class={['sources__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkText}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	.sources {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.sources:where(.sources--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.sources:where(.sources--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.sources__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-xl) var(--so-grid-gutter);
	}
	.sources__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-reading);
	}
	.sources__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.sources__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	.sources__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-reading);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.sources__list:where([data-numbered]) {
		list-style-type: decimal;
		padding-inline-start: 3ch;
	}
	.sources__list:where([start]:not([start='1'])) {
		padding-inline-start: 5ch;
	}
	:where(.sources__list[data-numbered]) .sources__entry {
		padding-inline-start: var(--so-space-xs);
	}
	.sources__entry::marker {
		font-style: italic;
		font-variant-numeric: tabular-nums;
	}
	.sources__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: pretty;
	}
	.sources__credit {
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.sources--tone-inverse) .sources__credit {
		color: var(--so-color-on-inverse);
	}
	.sources__note {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	.sources__credit:where(:not(:first-child)),
	.sources__note:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	:where(.sources__entry) :global(.sources__link) {
		display: inline-flex;
		align-items: center;
		max-width: 100%;
		min-height: 44px;
	}
	@media (min-width: 768px) {
		.sources__intro {
			justify-items: center;
			text-align: center;
		}
	}
	@media (min-width: 1024px) {
		/* A narrow placement on a wide page still wraps to one column. A lone list sits on the reading axis. */
		:where(.sources--layout-margin) .sources__inner {
			flex-flow: row wrap;
			align-items: flex-start;
			justify-content: center;
		}
		:where(.sources--layout-margin) .sources__intro {
			justify-items: start;
			text-align: start;
			flex: 1 1 18rem;
			max-width: none;
		}
		:where(.sources--layout-margin) .sources__list {
			flex: 1 1 min(32rem, 100%);
		}
	}
</style>
