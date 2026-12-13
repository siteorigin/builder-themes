<script>
	/** Preparation for one visit. Only the ticks are local state. Each row stays readable and prints in order. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Before we arrive',
		headingLevel = 'h2',
		lead = 'A little space and a few details help us get straight to work.',
		items = [],
		showProgress = true,
		counterLabel = 'Completed',
		doneLabel = 'All ready',
		resetLabel = 'Start again',
		note = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'split',
		variant_mode = 'tick',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && (has(actionLink?.href) || so_editing));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	const tick = $derived(variant_mode === 'tick');
	const tasks = $derived((items ?? []).filter((item) => so_editing || has(item.title) || has(item.detail)));

	// Keep the ticks with the tasks when an editor changes the order, including lists with repeated wording.
	let checked = $state([]);
	const count = $derived(tasks.filter((item) => checked.includes(item.id)).length);
	const status = $derived(count === tasks.length && has(doneLabel) ? doneLabel : counterLabel);
</script>

{#if has(tasks) || so_editing}
<section
	class={['checklist', 'so-section', `checklist--tone-${variant_tone}`, `checklist--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['checklist__inner', intro && 'checklist__inner--intro', so_o?.container]}>
		{#if intro}
			<div class={['checklist__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['checklist__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['checklist__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['checklist__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if action}
					<SoLink link={actionLink} appearance="primary" class={['checklist__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		<div class={['checklist__sheet', so_o?.sheet]}>
			{#if tick && showProgress && has(tasks)}
				<div class={['checklist__progress', so_o?.progress]}>
					<p class="checklist__status" role="status">
						{#if has(status)}<span>{status}</span>{/if}
						<bdi class="checklist__count" dir="ltr">{count} / {tasks.length}</bdi>
					</p>
					{#if has(resetLabel)}
						<button class="checklist__reset" type="button" aria-disabled={count === 0} onclick={() => (checked = [])}>{resetLabel}</button>
					{/if}
					<progress class="checklist__meter" max={tasks.length} value={count} aria-hidden="true"></progress>
				</div>
			{/if}
			{#if has(tasks)}
				<ol class={['checklist__list', so_o?.list]}>
					{#each items ?? [] as item (item.id)}
						{#if tasks.includes(item)}
							<li class={['checklist__item', so_o?.item, so_oi?.[item.id]?.item]}>
								<svelte:element this={tick ? 'label' : 'div'} class={['checklist__task', tick && 'checklist__task--tick']}>
									{#if tick}
										<input class="checklist__input" type="checkbox" value={item.id} bind:group={checked} />
										<span class="checklist__box" aria-hidden="true">
											<svg class="checklist__tick" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3">
												<path d="M3 10l5 5 9-10" />
											</svg>
										</span>
									{:else}
										<span class="checklist__index" aria-hidden="true">{String(tasks.indexOf(item) + 1).padStart(2, '0')}</span>
									{/if}
									<span class="checklist__words">
										{#if has(item.title)}
											<span data-so-text={so_text?.('items.title', item.id)} class={['checklist__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</span>
										{/if}
										{#if has(item.detail)}
											<span data-so-text={so_text?.('items.detail', item.id)} class={['checklist__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</span>
										{/if}
									</span>
								</svelte:element>
								{#if has(item.linkLabel) && (has(item.link?.href) || so_editing)}
									<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['checklist__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkLabel}</SoLink>
								{/if}
							</li>
						{/if}
					{/each}
				</ol>
			{/if}
			{#if has(note)}<p class={['checklist__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
		</div>
	</div>
</section>
{/if}

<style>
	:where(.checklist--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.checklist--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.checklist--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.checklist) {
		--checklist-rule: var(--so-color-border);
		--checklist-quiet: var(--so-color-muted);
	}
	.checklist {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.checklist--tone-inverse) {
		--checklist-rule: color-mix(in srgb, currentColor 26%, transparent);
		--checklist-quiet: color-mix(in srgb, currentColor 80%, transparent);
	}
	.checklist__inner {
		--checklist-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.checklist__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.checklist__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.checklist__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.checklist__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title the heading takes the page title's size. */
	.checklist__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.checklist__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--checklist-quiet); text-wrap: pretty; }

	:where(.checklist__intro) :global(.checklist__action) { justify-self: start; margin-block-start: var(--so-space-xs); }
	.checklist__sheet { min-width: 0; container-type: inline-size; }
	.checklist__progress {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-sm);
		padding-block-end: var(--so-space-sm);
	}
	.checklist__status {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.checklist__count { font-variant-numeric: tabular-nums; color: var(--so-surface-ink, var(--so-color-brand)); }
	.checklist__reset {
		margin-inline-start: auto;
		min-width: 44px;
		min-height: 44px;
		max-width: 100%;
		padding: var(--so-space-2xs) 0;
		background: none;
		border: 0;
		font: inherit;
		font-size: var(--so-text-small-size);
		color: var(--so-surface-ink, var(--so-color-brand));
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	.checklist__reset:where([aria-disabled='true']) { cursor: default; color: var(--checklist-quiet); text-decoration: none; }
	.checklist__meter {
		appearance: none;
		flex: 1 0 100%;
		width: 100%;
		height: 0.375rem;
		border: 0;
		background: var(--checklist-rule);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.checklist__meter::-webkit-progress-bar { background: transparent; }
	.checklist__meter::-webkit-progress-value { background: currentColor; }
	.checklist__meter::-moz-progress-bar { background: currentColor; }
	:where(:global(html:not(.so-js))) .checklist__progress { display: none; }
	.checklist__list { display: grid; grid-template-columns: minmax(0, 1fr); margin: 0; padding: 0; list-style: none; }
	.checklist__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid var(--checklist-rule);
	}
	.checklist__item:where(:first-child) { border-block-start: 1px solid var(--checklist-rule); }
	.checklist__task {
		display: grid;
		grid-template-columns: 1.625rem minmax(0, 1fr);
		gap: var(--so-space-sm);
		align-items: start;
		min-height: 44px;
		align-content: center;
	}
	.checklist__task--tick { position: relative; cursor: pointer; }
	.checklist__input { position: absolute; inset-block-start: 50%; inset-inline-start: 0; transform: translateY(-50%); width: 1.625rem; height: 100%; opacity: 0; margin: 0; cursor: pointer; }
	.checklist__box {
		display: grid;
		place-items: center;
		width: 1.625rem;
		height: 1.625rem;
		border-radius: var(--so-radius-sm);
		border: 2px solid currentColor;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.checklist__input:checked) + .checklist__box { background: var(--so-surface-ink, var(--so-color-brand)); }
	.checklist__tick { display: none; width: 1.25rem; height: 1.25rem; color: var(--so-surface-ink-text, var(--so-color-on-brand)); }
	:where(.checklist__input:checked + .checklist__box) .checklist__tick { display: block; }
	:where(.checklist__input:focus-visible) + .checklist__box { outline: 3px solid currentColor; outline-offset: 3px; }
	.checklist__index {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		font-size: var(--so-text-lead-size);
		font-variant-numeric: tabular-nums;
		line-height: var(--so-text-h3-line-height);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.checklist__words { display: grid; gap: var(--so-space-2xs); }
	.checklist__title {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.checklist__detail { color: var(--checklist-quiet); max-width: 36em; text-wrap: pretty; }
	:where(.checklist__item) :global(.checklist__link) { justify-self: start; margin-inline-start: calc(1.625rem + var(--so-space-sm)); }
	.checklist__note { margin-block-start: var(--so-space-sm); font-size: var(--so-text-small-size); max-width: 44em; color: var(--checklist-quiet); }
	@container (min-width: 36rem) {
		.checklist__item { grid-template-columns: minmax(0, 1fr) fit-content(32%); column-gap: var(--so-space-sm); }
		:where(.checklist__item) :global(.checklist__link) { margin-inline-start: 0; }
	}
	@container (min-width: 54rem) {
		:where(.checklist--layout-split) .checklist__inner--intro { flex-direction: row; }
		:where(.checklist--layout-split) .checklist__intro { flex: var(--checklist-split) 1 0; max-width: none; }
		:where(.checklist--layout-split) .checklist__sheet { flex: calc(12 - var(--checklist-split)) 1 0; }
	}
	@media print {
		.checklist__progress { display: none; }
		.checklist__item { break-inside: avoid; }
		.checklist__tick { color: currentColor; }
		.checklist__box { background: none; }
	}
	@media (forced-colors: active) {
		.checklist__box { color: ButtonText; background: ButtonFace; }
		.checklist__tick { color: ButtonText; }
		.checklist__eyebrow::before { background: Highlight; }
	}
</style>
