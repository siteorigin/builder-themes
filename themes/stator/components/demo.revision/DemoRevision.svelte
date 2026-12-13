<script>
	/**
	 * A review of a sample document. The author writes every word, including alternatives.
	 * Visitors can compare, keep or drop a passage, then read the resulting document.
	 * Decisions stay here in the page. No draft is sent or saved.
	 */
	import { onDestroy, tick } from 'svelte';
	import { has, itemKey } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Sample review',
		heading = 'Would you send this draft?',
		headingLevel = 'h2',
		lead = 'Check the wording against the notes from the meeting.',
		title = 'Website relaunch',
		provenance = 'Written by hand for this example. Your choices stay on this page.',
		items,
		interactive = true,
		keepLabel = 'Keep',
		removeLabel = 'Take out',
		replaceLabel = 'Use edit',
		editLabel = 'Suggested edit',
		reviewedLabel = 'Reviewed',
		readLabel = 'Read draft',
		backLabel = 'Back to review',
		resetLabel = 'Start over',
		emptyLabel = 'No text left in this draft.',
		showCopy = true,
		copyLabel = 'Copy text',
		copiedLabel = 'Copied',
		copyFailedLabel = 'The text is selected. Copy it by hand.',
		actionLabel = '',
		actionLink = null,
		stageRings = 'end',
		variant_tone = 'default',
		variant_layout = 'margin',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const itemLevel = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const rows = $derived((items ?? []).filter((item) => has(item.text)));
	const proposed = (item) => has(item.alternative) && item.alternative.trim() !== item.text.trim();
	const choice = (item) => has(item.text) && (item.optional || proposed(item));
	const decisions = $derived(rows.filter(choice));
	const active = $derived(interactive && decisions.length > 0);
	const lineId = (item) => `${uid}-line-${itemKey(item.id)}`;
	const noteId = (item) => `${uid}-note-${itemKey(item.id)}`;

	// An answer follows the passage through a reorder. Changing the wording invalidates it.
	let answers = $state([]);
	const answer = (item) => answers.find((a) => a.id === item.id && a.text === item.text &&
		a.alternative === item.alternative && a.optional === item.optional)?.value;
	const count = $derived(decisions.filter((item) => answer(item)).length);
	const complete = $derived(active && count === decisions.length);
	const draft = $derived(rows.map((item) => {
		if (answer(item) !== 'change') return item.text;
		return proposed(item) ? item.alternative : '';
	}).filter(has).join('\n\n'));

	let preview = $state(false);
	const reading = $derived(active && preview);
	let view;
	let toolbar;
	let result;
	function decide(item, value) {
		const undo = answer(item) === value;
		answers = answers.filter((a) => a.id !== item.id);
		if (!undo) answers.push({ id: item.id, text: item.text, alternative: item.alternative, optional: item.optional, value });
	}
	async function switchView(read, fromEnd = false) {
		clearFeedback();
		preview = read;
		if (fromEnd) {
			await tick();
			view?.focus({ preventScroll: true });
			toolbar?.scrollIntoView({ block: 'start', behavior: 'instant' });
		}
	}
	function reset() {
		if (!count) return;
		answers = [];
		switchView(false);
	}

	let canCopy = $state(false);
	let copied = $state(false);
	let failed = $state(false);
	let timer;
	let ticket = 0;
	$effect(() => {
		canCopy = !!navigator.clipboard?.writeText || !!document.queryCommandSupported?.('copy');
	});
	onDestroy(() => {
		ticket++;
		clearTimeout(timer);
	});
	function clearFeedback() {
		ticket++;
		clearTimeout(timer);
		copied = failed = false;
	}

	// The only copyable version is the text the reader has reviewed. Never claim a refused copy.
	async function copy() {
		clearFeedback();
		const request = ticket;
		const text = draft;
		let success = false;
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(text);
				success = true;
			}
		} catch {
			// The browser may still permit copying a selection.
		}
		if (request !== ticket || !result || draft !== text) return;
		if (!success) {
			getSelection()?.selectAllChildren(result);
			try {
				success = document.execCommand('copy');
			} catch {
				// Leave the draft selected.
			}
			if (success) getSelection()?.removeAllRanges();
		}
		await tick();
		if (request !== ticket) return;
		if (success) {
			copied = true;
			timer = setTimeout(() => (copied = false), 2200);
		} else failed = true;
	}
	const confirmation = $derived(has(copiedLabel) ? copiedLabel : 'Copied');
	const error = $derived(has(copyFailedLabel) ? copyFailedLabel : 'The text is selected. Copy it by hand.');
	const viewName = $derived(reading ? (has(backLabel) ? backLabel : 'Back to review') : (has(readLabel) ? readLabel : 'Read draft'));
</script>

{#if so_editing || intro || rows.length || action}
	<section
		class={['revision', 'so-section', `revision--tone-${variant_tone}`, `revision--layout-${variant_layout}`, variant_tone === 'stage' && `revision--rings-${stageRings}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['revision__inner', so_o?.container]}>
			{#if intro}
				<div class={['revision__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['revision__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['revision__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['revision__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}

			{#if rows.length}
				<div class={['revision__paper', 'so-surface', so_o?.paper]}>
					{#if has(title) || has(provenance)}
						<div class={['revision__header', so_o?.header]}>
							{#if has(title)}
								<svelte:element this={itemLevel} data-so-text={so_text?.('title')} class={['revision__title', so_o?.title]}>{title}</svelte:element>
							{/if}
							{#if has(provenance)}<p data-so-text={so_text?.('provenance')} class={['revision__provenance', so_o?.provenance]}>{provenance}</p>{/if}
						</div>
					{/if}
					{#if active}
						<div class={['revision__bar', so_o?.toolbar]} bind:this={toolbar} data-search-ignore>
							<p role="status" aria-atomic="true" class="revision__progress">
								{#if complete}<SoIcon name="check" class="revision__check" />{/if}
								{has(reviewedLabel) ? reviewedLabel : 'Reviewed'} <bdi dir="ltr">{count} / {decisions.length}</bdi>
							</p>
							<button type="button" class="revision__reset" aria-disabled={!count} onclick={reset}>{has(resetLabel) ? resetLabel : 'Start over'}</button>
							<button type="button" class="so-btn so-btn--secondary" bind:this={view} aria-controls="{uid}-text" onclick={() => switchView(!reading)}>{viewName}</button>
						</div>
					{/if}

					<div id="{uid}-text">
						{#if reading}
							<div class={['revision__reading', so_o?.reading]} data-search-ignore>
								{#if has(draft)}
									<p class="revision__result" bind:this={result}>{draft}</p>
									{#if showCopy && complete && canCopy}
										<button type="button" class="so-btn so-btn--primary" onclick={copy}>{copied ? confirmation : has(copyLabel) ? copyLabel : 'Copy text'}</button>
										<span class={failed ? 'revision__error' : 'so-visually-hidden'} role="status">{failed ? error : copied ? confirmation : ''}</span>
									{/if}
								{:else}
									<p class="revision__result">{has(emptyLabel) ? emptyLabel : 'No text left in this draft.'}</p>
								{/if}
							</div>
						{:else}
							<div class={['revision__lines', so_o?.list]}>
								{#each items as item (item.id)}
									{#if has(item.text)}
										{@const canDecide = choice(item)}
										{@const edit = proposed(item)}
										{@const state = active && canDecide ? answer(item) : undefined}
										{@const annotated = has(item.note) || has(item.label) || (canDecide && active)}
										<div class={['revision__row', annotated && 'revision__row--annotated', so_o?.entry, so_oi?.[item.id]?.entry]}>
											<div class={['revision__passage', so_o?.passage, so_oi?.[item.id]?.passage]}>
												<p id={lineId(item)} class={['revision__original', state === 'change' && 'revision__original--removed', so_o?.original, so_oi?.[item.id]?.original]}>
													{#if canDecide && !state}
														<mark class="revision__mark" data-so-text={so_text?.('items.text', item.id)}>{item.text}</mark>
													{:else}
														<span data-so-text={so_text?.('items.text', item.id)}>{item.text}</span>
													{/if}
												</p>
												{#if edit}
													<p class={['revision__proposal', so_o?.proposal, so_oi?.[item.id]?.proposal]}>
														<span class="revision__edit-label">{has(editLabel) ? editLabel : 'Suggested edit'}</span>
														<span class={state === 'change' && 'revision__mark'} data-so-text={so_text?.('items.alternative', item.id)}>{item.alternative}</span>
													</p>
												{/if}
											</div>
											{#if annotated}
												<div class={['revision__aside', so_o?.aside, so_oi?.[item.id]?.aside]}>
													{#if has(item.label)}<p data-so-text={so_text?.('items.label', item.id)} class={['revision__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</p>{/if}
													{#if has(item.note)}<p data-so-text={so_text?.('items.note', item.id)} id={noteId(item)} class={['revision__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</p>{/if}
													{#if canDecide && active}
														<div class="revision__choices" role="group" aria-labelledby={lineId(item)} aria-describedby={has(item.note) ? noteId(item) : undefined} data-search-ignore>
															<button type="button" class="revision__choice" aria-pressed={state === 'keep'} onclick={() => decide(item, 'keep')}>
																{has(keepLabel) ? keepLabel : 'Keep'}
															</button>
															<button type="button" class="revision__choice" aria-pressed={state === 'change'} onclick={() => decide(item, 'change')}>
																{edit ? (has(replaceLabel) ? replaceLabel : 'Use edit') : (has(removeLabel) ? removeLabel : 'Take out')}
															</button>
														</div>
													{/if}
												</div>
											{/if}
										</div>
									{/if}
								{/each}
							</div>
						{/if}
					</div>
					{#if active && rows.length > 1}
						<div class="revision__footer" data-search-ignore>
							<button type="button" class="so-btn so-btn--secondary" onclick={() => switchView(!reading, true)}>{viewName}</button>
						</div>
					{/if}
				</div>
			{/if}

			{#if action}
				<SoLink link={actionLink} appearance="secondary" data-so-text={so_text?.('actionLabel')} class={['revision__link', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</section>
{/if}

<style>
	.revision {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		align-content: center;
	}
	:where(.revision--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.revision--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.revision--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.revision__inner {
		display: flex;
		flex-direction: column;
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		gap: var(--so-space-xl);
	}
	:where(.revision--layout-stacked) .revision__inner { max-width: calc(var(--so-container-reading) + 2 * var(--so-space-xl)); }
	.revision__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
	}
	.revision__eyebrow,
	.revision__edit-label,
	.revision__progress,
	.revision__label {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.revision__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.revision__lead {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.revision--tone-inverse) :is(.revision__lead, .revision__eyebrow) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.revision--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.revision--rings-end) { --revision-rings: 88%; }
	:where(.revision--rings-end:dir(rtl)) { --revision-rings: 12%; }
	:where(.revision--rings-end, .revision--rings-center) {
		background-image: repeating-radial-gradient(
			circle at var(--revision-rings, 50%) 8%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	.revision__eyebrow:where(.revision--tone-stage *), .revision__lead:where(.revision--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.revision__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.revision__heading:where(h1):where(.revision--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}

	/* The sample is a single sheet. Rest the highlighter and buttons on the paper's
	   own colours, including when the sheet sits on the product stage. */
	.revision__paper {
		--revision-inset: 100;
		--revision-pad: calc(clamp(var(--so-space-md), 3.2cqi, var(--so-space-xl)) * var(--revision-inset) / 100);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--so-surface-link: initial;
		min-width: 0;
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
	}
	:where(.revision--tone-stage) .revision__paper {
		border-color: var(--so-color-frame-edge, var(--so-color-border));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-lg));
	}
	.revision__header {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		padding: var(--revision-pad);
	}
	.revision__title {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: clamp(var(--so-text-h3-size), 3.2cqi, calc(var(--so-text-h3-size) * 1.6));
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.revision__provenance,
	.revision__error {
		margin: 0;
		color: var(--so-color-muted);
		max-width: var(--so-container-reading);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.revision__bar,
	.revision__footer {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		justify-content: flex-end;
		gap: var(--so-space-sm) var(--so-space-lg);
		padding: var(--so-space-sm) var(--revision-pad);
	}
	.revision__bar {
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		background-color: var(--so-color-surface-alt);
		border-block-end: var(--so-border-default);
	}
	@container (width < 27rem) {
		.revision__bar { row-gap: var(--so-space-sm); }
		:where(.revision__bar) .so-btn,
		:where(.revision__footer) .so-btn { width: 100%; }
	}
	.revision__bar:where(:first-child) {
		border-start-start-radius: inherit;
		border-start-end-radius: inherit;
	}
	.revision__footer,
	:where(.revision__header) + .revision__bar { border-block-start: var(--so-border-default); }
	.revision__progress {
		margin-inline-end: auto;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
	}
	:where(.revision__progress) :global(.revision__check) {
		width: 1.25em;
		height: 1.25em;
		color: var(--so-color-brand);
	}
	.revision__reset,
	.revision__choice {
		max-width: 100%;
		min-width: 44px;
		min-height: 44px;
		background: none;
		border: 0;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-button-line-height);
		padding: var(--so-space-sm) 0;
		cursor: pointer;
		overflow-wrap: anywhere;
	}
	.revision__reset { text-decoration: underline; text-underline-offset: 0.2em; }
	.revision__reset:where([aria-disabled='true']) {
		color: var(--so-color-muted);
		text-decoration: none;
		cursor: default;
	}
	.revision__choice {
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-button, var(--so-radius-md));
		border: 1px solid color-mix(in srgb, currentColor 54%, transparent);
	}
	.revision__choice:where([aria-pressed='true']) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		border-color: var(--so-color-brand);
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.revision__choice:where(:focus-visible),
	.revision__reset:where(:focus-visible) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.revision__choice:where(:hover:not([aria-pressed='true'])) { border-color: currentColor; }
		.revision__reset:where(:hover:not([aria-disabled='true'])) { text-decoration-thickness: 2px; }
	}

	.revision__lines {
		--revision-share: 7;
		--revision-spacing: 100;
		padding-inline: var(--revision-pad);
	}
	.revision__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md);
		padding-block: calc(var(--so-space-lg) * var(--revision-spacing) / 100);
	}
	.revision__row:where(:not(:first-child)) { border-block-start: var(--so-border-default); }
	.revision__passage,
	.revision__reading {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.revision__reading { padding: var(--revision-pad); }
	.revision__result,
	.revision__original,
	.revision__proposal {
		margin: 0;
		max-width: var(--so-container-reading);
		white-space: pre-wrap;
	}
	.revision__proposal {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
	}
	.revision__original--removed {
		color: var(--so-color-muted);
		text-decoration: line-through;
		text-decoration-thickness: max(1px, 0.06em);
	}
	.revision__mark {
		background-color: var(--so-color-highlight, var(--so-color-surface-alt));
		color: var(--so-color-text);
		box-decoration-break: clone;
		-webkit-box-decoration-break: clone;
	}
	.revision__edit-label {
		display: block;
		margin-block-end: var(--so-space-sm);
	}
	.revision__aside {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
	}
	.revision__note {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
	}
	.revision__choices {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}
	:where(.revision__inner) > :global(.revision__link) { align-self: flex-start; }
	@container (min-width: 48rem) {
		:where(.revision--layout-margin) .revision__row--annotated {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--revision-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
	}
	:where(:global(:root:not(.so-js))) :is(.revision__bar, .revision__choices, .revision__footer, .revision__aside:where(:not(:has(p)))) { display: none; }
	@media print {
		.revision__bar,
		.revision__footer,
		.revision__choices,
		.revision__aside:where(:not(:has(p))),
		:where(.revision__reading) button,
		.revision__error { display: none; }
		.revision__row { break-inside: avoid; }
		.revision__mark { print-color-adjust: exact; }
	}
</style>
