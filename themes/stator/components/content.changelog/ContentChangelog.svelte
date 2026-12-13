<script>
	/**
	 * Short release notes written into the page, newest first. A fix can be one line in a
	 * larger release. Filter both the releases and the lines so the fix is easy to find.
	 * The complete log stays in the document for print, site search and script-free pages.
	 */
	import { has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'What’s new in Taskline',
		headingLevel = 'h2',
		lead = 'Follow changes to the board, your inbox and the weekly summary.',
		items = [],
		showFilter = true,
		showImages = true,
		pinVersions = true,
		filterLabel = 'Show changes',
		allLabel = 'All changes',
		addedLabel = 'Added',
		changedLabel = 'Changed',
		fixedLabel = 'Fixed',
		latestLabel = 'Latest',
		markColor = undefined,
		actionLabel = '',
		actionLink = null,
		variant_layout = 'ledger',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const linked = (item) => has(item.linkLabel) && (so_editing || has(item.link));
	const shown = (item) => so_editing || has(item.title) || has(item.summary) || has(item.added) ||
		has(item.changed) || has(item.fixed) || linked(item) || (showImages && has(item.image));
	const entries = $derived((items ?? []).filter(shown));
	const itemLevel = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);

	// Spell a category the same way on the button and in the notes. Don't offer an empty filter.
	const added = $derived(has(addedLabel) ? addedLabel : 'Added');
	const changed = $derived(has(changedLabel) ? changedLabel : 'Changed');
	const fixed = $derived(has(fixedLabel) ? fixedLabel : 'Fixed');
	const choices = $derived([
		{ key: 'added', label: added },
		{ key: 'changed', label: changed },
		{ key: 'fixed', label: fixed }
	].filter(({ key }) => entries.some((item) => has(item[key]))));
	const filterable = $derived(showFilter && choices.length > 1);
	let chosen = $state('');
	const selected = $derived(filterable && choices.some((c) => c.key === chosen) ? chosen : '');
	const count = $derived(selected ? entries.filter((item) => has(item[selected])).length : entries.length);

	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ change: chosen }),
			restore: (saved) => { chosen = typeof saved.change === 'string' ? saved.change : ''; }
		});
	}
</script>

{#if so_editing || intro || entries.length || action}
	<section
		class={['changes', 'so-section', `changes--tone-${variant_tone}`, `changes--layout-${variant_layout}`, pinVersions && 'changes--pinned', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
		style:--changes-marker={markColor}
	>
		<div class={['changes__inner', so_o?.container]}>
			{#if intro}
				<div class={['changes__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['changes__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['changes__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['changes__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}

			{#if filterable}
				<div class={['changes__filters', so_o?.controls]} role="group" aria-label={has(filterLabel) ? filterLabel : text().filterLabel} data-search-ignore {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={!selected} onclick={() => (chosen = '')}>{has(allLabel) ? allLabel : text().filterAll}</button>
					{#each choices as c (c.key)}
						<button type="button" class="so-filter__pill" aria-pressed={c.key === selected} onclick={() => (chosen = c.key)}>{c.label}</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(count === 1 ? text().filterOne : text().filterMany, { count })}</p>
				</div>
			{/if}

			{#if entries.length}
				<ol class={['changes__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if shown(item)}
							{@const latest = entries[0].id === item.id && has(latestLabel)}
							{@const meta = has(item.version) || has(item.date) || latest}
							<li class={['changes__entry', !meta && 'changes__entry--plain', selected && !has(item[selected]) && 'so-state-off', so_o?.entry, so_oi?.[item.id]?.entry]}>
								{#if meta}
									<div class={['changes__meta', so_o?.meta, so_oi?.[item.id]?.meta]}>
										{#if has(item.version)}
											<p class={['changes__version', so_o?.version, so_oi?.[item.id]?.version]}>
												<bdi data-so-text={so_text?.('items.version', item.id)}>{item.version}</bdi>
											</p>
										{/if}
										{#if has(item.date)}
											<p class={['changes__date', so_o?.date, so_oi?.[item.id]?.date]}><time datetime={item.date} dir="ltr">{item.date}</time></p>
										{/if}
										{#if latest}<span class={['changes__latest', so_o?.latest]}>{latestLabel}</span>{/if}
									</div>
								{/if}
								<div class={['changes__notes', so_o?.notes, so_oi?.[item.id]?.notes]}>
									{#if has(item.title)}
										<svelte:element this={itemLevel} data-so-text={so_text?.('items.title', item.id)} class={['changes__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.summary)}
										<p data-so-text={so_text?.('items.summary', item.id)} class={['changes__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>{item.summary}</p>
									{/if}
									{#if showImages && has(item.image)}
										<SoImage image={item.image} sizes="(min-width: 1024px) 800px, 100vw" class={['changes__picture', so_o?.image, so_oi?.[item.id]?.image]} />
									{/if}
									{#if has(item.added) || has(item.changed) || has(item.fixed)}
										<dl class="changes__details">
											{#if has(item.added)}
												<div class={['changes__line', selected && selected !== 'added' && 'so-state-off']}>
													<dt class={['changes__label', so_o?.label]}>{added}</dt>
													<dd class={['changes__text', so_o?.added, so_oi?.[item.id]?.added]}>
														<SoRichText data-so-text={so_text?.('items.added', item.id)} value={item.added} />
													</dd>
												</div>
											{/if}
											{#if has(item.changed)}
												<div class={['changes__line', selected && selected !== 'changed' && 'so-state-off']}>
													<dt class={['changes__label', so_o?.label]}>{changed}</dt>
													<dd class={['changes__text', so_o?.changed, so_oi?.[item.id]?.changed]}>
														<SoRichText data-so-text={so_text?.('items.changed', item.id)} value={item.changed} />
													</dd>
												</div>
											{/if}
											{#if has(item.fixed)}
												<div class={['changes__line', selected && selected !== 'fixed' && 'so-state-off']}>
													<dt class={['changes__label', so_o?.label]}>{fixed}</dt>
													<dd class={['changes__text', so_o?.fixed, so_oi?.[item.id]?.fixed]}>
														<SoRichText data-so-text={so_text?.('items.fixed', item.id)} value={item.fixed} />
													</dd>
												</div>
											{/if}
										</dl>
									{/if}
									{#if linked(item)}
										<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['changes__link', so_o?.entryLink, so_oi?.[item.id]?.entryLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							</li>
						{/if}
					{/each}
				</ol>
			{/if}

			{#if action}
				<SoLink link={actionLink} appearance="secondary" data-so-text={so_text?.('actionLabel')} class={['changes__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</section>
{/if}

<style>
	.changes {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		align-content: center;
	}
	:where(.changes--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.changes--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.changes--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.changes__inner {
		display: flex;
		flex-direction: column;
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		gap: var(--so-space-xl);
	}
	:where(.changes--layout-inline) .changes__inner { max-width: var(--so-container-reading); }
	.changes__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
	}
	.changes__eyebrow,
	.changes__date,
	.changes__latest,
	.changes__label {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.changes__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.changes__lead {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.changes__filters {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}
	:where(.changes__filters) .so-filter__pill {
		min-width: 44px;
		min-height: 44px;
		max-width: 100%;
		overflow-wrap: anywhere;
		justify-content: center;
	}
	@container (width < 28rem) {
		.changes__filters:where(:has(button:nth-of-type(4))) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.changes__list {
		--changes-share: 4;
		--changes-spacing: 100;
		--changes-picture: 100;
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.changes__entry {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		align-items: start;
		padding-block: calc(var(--so-space-xl) * var(--changes-spacing) / 100);
		border-block-start: var(--so-border-default);
	}
	.changes__entry:where(:last-child) { padding-block-end: 0; }
	.changes__meta {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-md);
		font-variant-numeric: tabular-nums;
	}
	.changes__latest {
		color: inherit;
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
	}
	.changes__latest::before {
		content: '';
		flex: none;
		height: 0.7em;
		width: 0.7em;
		background: var(--changes-marker, var(--so-color-brand));
		border-radius: var(--so-radius-pill);
	}
	.changes__version {
		margin: 0;
		max-width: 100%;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.changes__notes {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md);
		container-type: inline-size;
	}
	.changes__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: clamp(var(--so-text-h3-size), 4.5cqi, calc(var(--so-text-h3-size) * 1.6));
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.changes__summary {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
	}
	:where(.changes__notes) :global(.changes__picture) {
		width: auto;
		max-width: calc(var(--changes-picture) * 1%);
		height: auto;
		max-height: min(36rem, 70svh);
		justify-self: start;
		object-fit: contain;
		border: var(--so-border-default);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
	}
	.changes__details {
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.changes__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-sm);
	}
	.changes__text {
		margin: 0;
		max-width: var(--so-container-reading);
	}
	:where(.changes__notes) :global(.changes__link) {
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		justify-self: start;
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
	}
	:where(.changes__inner) > :global(.changes__action) { align-self: flex-start; }
	:where(.changes--tone-inverse) :is(.changes__lead, .changes__summary, .changes__eyebrow, .changes__date, .changes__label) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.changes--tone-inverse) .changes__entry {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}

	@container (min-width: 32rem) {
		.changes__line {
			grid-template-columns: minmax(0, 1fr) minmax(0, 5fr);
			gap: var(--so-space-md);
			align-items: baseline;
		}
	}
	@container (min-width: 48rem) {
		:where(.changes--layout-ledger) .changes__entry:where(:not(.changes__entry--plain)) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--changes-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.changes--layout-ledger) .changes__meta {
			flex-direction: column;
			align-items: flex-start;
		}
		:where(.changes--layout-ledger) .changes__version {
			font-size: clamp(calc(var(--so-text-h3-size) * 1.25), calc(1.25cqi * var(--changes-share)), calc(var(--so-text-h2-size) * 1.5));
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
		@media screen and (min-height: 36rem) {
			:where(.changes--layout-ledger.changes--pinned) .changes__meta {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
			}
		}
	}
	:where(:global(:root:not(.so-js))) .changes__filters { display: none; }
	@media print {
		.changes__filters { display: none; }
		.changes__meta, .changes__title { break-after: avoid; }
		.changes__line { break-inside: avoid; }
	}
</style>
