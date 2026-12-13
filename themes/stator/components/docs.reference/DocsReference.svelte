<script>
	/**
	 * An index into real text. Each entry can show the same tool with two sets of arguments.
	 * Nothing runs here. Copy takes the command alone, never the prompt or sample output.
	 * Print and script-free pages give each example its own label and show them all.
	 */
	import { onDestroy, tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Reference',
		heading = 'Branchkit commands',
		headingLevel = 'h2',
		lead = 'Choose a command to see what it prints. The examples use one sample repository.',
		items = [],
		indexLabel = 'Choose a command',
		initialCommand = 1,
		navigation = 'auto',
		comparison = 'switch',
		showPrompt = true,
		showOutput = true,
		outputLabel = 'Sample output',
		wrapOutput = false,
		showCopy = true,
		copyLabel = 'Copy',
		copiedLabel = 'Copied',
		copyFailedLabel = 'The command is selected. Copy it by hand.',
		variant_layout = 'explorer',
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

	const uid = $props.id();
	const itemLevel = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const linked = (item) => has(item.linkLabel) && (so_editing || has(item.link));
	const sample = (command, output) => has(command) || (showOutput && has(output));
	const first = (item) => sample(item.command, item.output);
	const second = (item) => sample(item.alternate, item.alternateOutput);
	const shown = (item) => so_editing || first(item) || second(item) || has(item.summary) || has(item.notes) || linked(item);
	const entries = $derived((items ?? []).filter(shown));
	const title = (item) => `${uid}-name-${itemKey(item.id)}`;
	const panel = (item) => `${uid}-panel-${itemKey(item.id)}`;
	const keyOf = (item, alt) => `${uid}-${alt ? 'alt' : 'main'}-${itemKey(item.id)}`;

	// A nameless command cannot be picked by name. Give it the same space as its neighbours.
	const indexed = $derived(variant_layout === 'explorer' && entries.length > 1 && entries.every((item) => has(item.name)));
	const menu = $derived(navigation === 'menu' || (navigation === 'auto' && entries.length > 7));
	const picker = $derived(has(indexLabel) ? indexLabel : 'Choose a command');
	let chosen = $state(null);
	const open = $derived(activeItem(entries, chosen, Math.max(0, Math.floor(initialCommand) - 1)));
	let alternateIds = $state([]);
	const switchable = (item) => comparison === 'switch' && first(item) && second(item) && has(item.label) && has(item.alternateLabel) &&
		item.label.trim() !== item.alternateLabel.trim();
	function choose(id) {
		resetFeedback();
		chosen = id;
	}
	function compare(id, alt) {
		resetFeedback();
		alternateIds = alternateIds.filter((key) => key !== id);
		if (alt) alternateIds.push(id);
	}
	function remember(node) {
		return rememberSearch(node, {
			capture: () => ({ chosen, alternatives: [...alternateIds] }),
			restore(saved) {
				chosen = typeof saved.chosen === 'string' ? saved.chosen : null;
				alternateIds = Array.isArray(saved.alternatives) ? saved.alternatives.filter((id) => typeof id === 'string') : [];
			}
		});
	}

	let canCopy = $state(false);
	let copied = $state('');
	let failed = $state('');
	let timer;
	let request = 0;
	$effect(() => {
		canCopy = !!navigator.clipboard?.writeText || !!document.queryCommandSupported?.('copy');
	});
	const copyName = $derived(has(copyLabel) ? copyLabel : 'Copy');
	const copiedName = $derived(has(copiedLabel) ? copiedLabel : 'Copied');
	const error = $derived(has(copyFailedLabel) ? copyFailedLabel : 'The command is selected. Copy it by hand.');
	const outputName = $derived(has(outputLabel) ? outputLabel : 'Sample output');
	function resetFeedback() {
		request++;
		clearTimeout(timer);
		copied = failed = '';
	}
	onDestroy(() => {
		request++;
		clearTimeout(timer);
	});

	// After a denied clipboard request, leave the original command selected for a manual copy.
	async function copy(id, command) {
		resetFeedback();
		const ticket = request;
		const code = document.getElementById(id);
		if (!code) return;
		let success = false;
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(command);
				success = true;
			}
		} catch {
			// Some frames only allow copying the selected text.
		}
		if (ticket !== request || !code.isConnected) return;
		if (!success) {
			getSelection()?.selectAllChildren(code);
			try {
				success = document.execCommand('copy');
			} catch {
				// The selection is still useful.
			}
			if (success) getSelection()?.removeAllRanges();
		}
		await tick();
		if (ticket !== request) return;
		if (success) {
			copied = id;
			timer = setTimeout(() => (copied = ''), 2200);
		} else failed = id;
	}
</script>

{#snippet terminal(item, alt, toggle)}
	{@const id = keyOf(item, alt)}
	{@const command = alt ? item.alternate : item.command}
	{@const result = alt ? item.alternateOutput : item.output}
	{@const label = alt ? item.alternateLabel : item.label}
	{@const button = copied === id ? copiedName : copyName}
	{#if has(label)}
		<p class={['reference__caption', toggle && 'so-state-off', so_o?.caption]}>
			{#if alt}<span data-so-text={so_text?.('items.alternateLabel', item.id)}>{item.alternateLabel}</span>
			{:else}<span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span>{/if}
		</p>
	{/if}
	<div class={['reference__terminal', so_o?.terminal]}>
		{#if has(command)}
			<div class="reference__bar">
				<pre class={['reference__line', so_o?.line]} dir="ltr">{#if showPrompt}<span class="reference__prompt" aria-hidden="true">$</span>{/if}{#if alt}<code {id} data-so-text={so_text?.('items.alternate', item.id)}>{item.alternate}</code>{:else}<code {id} data-so-text={so_text?.('items.command', item.id)}>{item.command}</code>{/if}</pre>
				{#if showCopy && canCopy}
					<button type="button" class={['reference__copy', so_o?.copy]}
						aria-label={[button, item.name, label].filter(has).join(' · ')}
						onclick={() => copy(id, command)}>{button}</button>
				{/if}
			</div>
		{/if}
		{#if showOutput && has(result)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (Columnar output can be scrolled by keyboard.) -->
			<div class="reference__scroll" dir="ltr" role={!wrapOutput ? 'region' : undefined}
				aria-label={!wrapOutput ? [outputName, item.name, label].filter(has).join(' · ') : undefined}
				tabindex={!wrapOutput ? 0 : undefined}>
				{#if alt}
					<pre data-so-text={so_text?.('items.alternateOutput', item.id)} class={['reference__output', so_o?.output]}>{item.alternateOutput}</pre>
				{:else}
					<pre data-so-text={so_text?.('items.output', item.id)} class={['reference__output', so_o?.output]}>{item.output}</pre>
				{/if}
			</div>
		{/if}
		<span class={failed === id ? 'reference__error' : 'so-visually-hidden'} role="status">{failed === id ? error : copied === id ? copiedName : ''}</span>
	</div>
{/snippet}

{#if so_editing || intro || entries.length}
	<section
		class={['reference', 'so-section', `reference--tone-${variant_tone}`, `reference--layout-${variant_layout}`, wrapOutput && 'reference--wrap', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['reference__inner', so_o?.container]}>
			{#if intro}
				<div class={['reference__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['reference__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['reference__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['reference__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if entries.length}
				<div class={['reference__layout', indexed && !menu && 'reference__layout--index', !indexed && 'reference__layout--all', so_o?.layout]} {@attach remember}>
					{#if indexed}
						<div class={['reference__picker', menu && 'reference__picker--menu', so_o?.picker]} data-search-ignore>
							<select class="reference__select" aria-label={picker} value={open} onchange={(event) => choose(event.currentTarget.value)}>
								{#each entries as entry (entry.id)}
									<option value={entry.id}>{entry.name}</option>
								{/each}
							</select>
							{#if !menu}
								<div class="reference__choices" role="radiogroup" aria-label={picker}>
									{#each entries as entry (entry.id)}
										<label class="reference__choice">
											<input type="radio" class="reference__radio" name={uid} value={entry.id} checked={entry.id === open} aria-controls={panel(entry)} onchange={() => choose(entry.id)} />
											<bdi>{entry.name}</bdi>
											<span class="reference__pointer" aria-hidden="true">→</span>
										</label>
									{/each}
								</div>
							{/if}
						</div>
					{/if}

					<div class={['reference__entries', so_o?.list]}>
						{#each items as item (item.id)}
							{#if shown(item)}
								{@const toggle = switchable(item)}
								{@const alt = toggle && alternateIds.includes(item.id)}
								{@const prose = has(item.name) || has(item.summary) || has(item.notes) || linked(item)}
								{@const examples = first(item) || second(item)}
								<article id={panel(item)} aria-labelledby={has(item.name) ? title(item) : undefined}
									class={['reference__entry', prose && examples && 'reference__entry--split', indexed && item.id !== open && 'so-state-off', so_o?.entry, so_oi?.[item.id]?.entry]}>
									{#if prose}
										<div class={['reference__description', so_o?.description, so_oi?.[item.id]?.description]}>
											{#if has(item.name)}
												<svelte:element this={itemLevel} id={title(item)} data-so-text={so_text?.('items.name', item.id)} class={['reference__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</svelte:element>
											{/if}
											{#if has(item.summary)}<p data-so-text={so_text?.('items.summary', item.id)} class={['reference__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>{item.summary}</p>{/if}
											{#if has(item.notes)}
												<div class={['reference__notes', so_o?.notes, so_oi?.[item.id]?.notes]}>
													<SoRichText data-so-text={so_text?.('items.notes', item.id)} value={item.notes} />
												</div>
											{/if}
											{#if linked(item)}
												<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['reference__link', so_o?.entryLink, so_oi?.[item.id]?.entryLink]}>{item.linkLabel}</SoLink>
											{/if}
										</div>
									{/if}
									{#if examples}
										<div class={['reference__examples', so_o?.examples, so_oi?.[item.id]?.examples]}>
											{#if toggle}
												<div class="reference__switch" role="group" aria-label={has(item.name) ? item.name : picker} data-search-ignore>
													<button type="button" class="reference__option" aria-pressed={!alt} onclick={() => compare(item.id, false)}>{item.label}</button>
													<button type="button" class="reference__option" aria-pressed={alt} onclick={() => compare(item.id, true)}>{item.alternateLabel}</button>
												</div>
											{/if}
											{#if first(item)}
												<div class={['reference__example', alt && 'so-state-off']}>
													{@render terminal(item, false, toggle)}
												</div>
											{/if}
											{#if second(item)}
												<div class={['reference__example', toggle && !alt && 'so-state-off']}>
													{@render terminal(item, true, toggle)}
												</div>
											{/if}
										</div>
									{/if}
								</article>
							{/if}
						{/each}
					</div>
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	.reference {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		align-content: center;
	}
	:where(.reference--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.reference--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.reference--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.reference__inner {
		display: flex;
		flex-direction: column;
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		gap: var(--so-space-xl);
	}
	.reference__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
	}
	.reference__eyebrow,
	.reference__caption {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.reference__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.reference__lead {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* Short indexes stand next to the open example. The native picker keeps a long list
	   or a phone from pushing the command it selects off the screen. */
	.reference__layout {
		--reference-index: 3;
		--reference-description: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		align-items: start;
	}
	.reference__picker { min-width: 0; }
	.reference__select {
		display: block;
		width: 100%;
		max-width: min(100%, 32rem);
		min-height: 3rem;
		padding: var(--so-space-sm) var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-md);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-body-size);
		cursor: pointer;
	}
	.reference__choices {
		display: none;
		border-block-end: var(--so-border-default);
	}
	.reference__choice {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: 44px;
		border-block-start: var(--so-border-default);
		padding-block: var(--so-space-md);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-body-line-height);
		cursor: pointer;
	}
	.reference__radio {
		position: absolute;
		inset: 0;
		margin: 0;
		width: 100%;
		height: 100%;
		opacity: 0;
		cursor: pointer;
	}
	.reference__pointer {
		visibility: hidden;
		font-size: 1.3em;
		line-height: 1;
	}
	.reference__pointer:where(:dir(rtl)) { transform: scaleX(-1); }
	.reference__choice:where(:has(:checked)) {
		color: var(--so-surface-ink, var(--so-color-brand));
		border-block-start-color: currentColor;
	}
	:where(.reference__choice:has(:checked)) .reference__pointer { visibility: visible; }
	.reference__choice:where(:has(:focus-visible)),
	.reference__select:where(:focus-visible),
	.reference__option:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	.reference__entries,
	.reference__entry,
	.reference__description,
	.reference__examples,
	.reference__example {
		display: grid;
		min-width: 0;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md);
	}
	.reference__entry { gap: var(--so-space-lg); }
	.reference__description { gap: var(--so-space-sm); }
	.reference__example { gap: var(--so-space-sm); }
	:where(.reference__layout--all) .reference__entry {
		padding-block-start: var(--so-space-xl);
		border-block-start: var(--so-border-default);
	}
	:where(.reference__layout--all) .reference__entries { gap: var(--so-space-xl); }
	@container (min-width: 55rem) {
		.reference__intro:where(:has(.reference__heading + .reference__lead)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-space-xl);
		}
		.reference__eyebrow { grid-column: 1 / -1; }
	}
	.reference__name {
		margin: 0;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: clamp(var(--so-text-h3-size), 3.2cqi, var(--so-text-h2-size));
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.reference__summary,
	.reference__notes {
		margin: 0;
		max-width: var(--so-container-reading);
	}
	.reference__notes { color: var(--so-color-muted); }
	:where(.reference__description) :global(.reference__link) {
		min-width: 44px;
		min-height: 44px;
		max-width: 100%;
		justify-self: start;
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
	}
	.reference__switch {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	.reference__option {
		min-width: 44px;
		min-height: 44px;
		max-width: 100%;
		padding: var(--so-space-sm) 0;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-h3-weight);
		text-align: start;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.reference__option:where([aria-pressed='true']) {
		color: var(--so-surface-ink, var(--so-color-brand));
		border-color: currentColor;
	}

	/* Preserve the terminal's own direction and column spacing on either page direction. */
	.reference__terminal {
		--reference-padding: 100;
		--reference-font: 100;
		--reference-edge: color-mix(in srgb, var(--so-color-on-inverse) 22%, var(--so-color-inverse));
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		min-width: 0;
		overflow: clip;
		border: 1px solid var(--reference-edge);
		border-radius: var(--so-radius-md);
		color: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
	}
	.reference__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		padding: var(--so-space-sm) calc(var(--so-space-md) * var(--reference-padding) / 100);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	.reference__line,
	.reference__output,
	.reference__copy {
		margin: 0;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: calc(var(--so-text-small-size) * var(--reference-font) / 100);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		text-align: start;
		tab-size: 4;
	}
	.reference__line {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: baseline;
		align-content: center;
		flex: 1 1 16ch;
		gap: var(--so-space-sm);
		min-width: 0;
		min-height: 44px;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	:where(.reference__line) code { font: inherit; }
	.reference__prompt { user-select: none; }
	.reference__line:where(:has(.reference__prompt)) { grid-template-columns: auto minmax(0, 1fr); }
	.reference__copy {
		flex: none;
		min-width: 44px;
		min-height: 44px;
		max-width: 100%;
		margin-inline-start: auto;
		padding: var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 52%, transparent);
		border-radius: var(--so-radius-md);
		color: inherit;
		background: none;
		text-align: center;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.reference__scroll {
		container-type: inline-size;
		overflow-x: auto;
		min-height: 44px;
		overscroll-behavior-inline: contain;
	}
	:where(.reference__bar) + .reference__scroll { border-block-start: 1px solid var(--reference-edge); }
	.reference__output {
		padding: calc(var(--so-space-md) * var(--reference-padding) / 100);
		white-space: pre;
		min-width: max-content;
	}
	/* Fit a 38-column status table on a typical phone. Wider output stays scrollable. */
	@container (width < 23rem) {
		.reference__output {
			padding-inline: calc(var(--so-space-xs) * var(--reference-padding) / 100);
			font-size: calc(var(--so-text-eyebrow-size) * var(--reference-font) / 100);
		}
	}
	:where(.reference--wrap) .reference__output {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		min-width: 0;
	}
	.reference__error {
		display: block;
		padding: var(--so-space-sm) var(--so-space-md);
		border-block-start: 1px solid var(--reference-edge);
	}
	.reference__copy:where(:focus-visible),
	.reference__scroll:where(:focus-visible) {
		outline: 2px solid var(--so-color-on-inverse);
		outline-offset: -4px;
	}
	@media (hover: hover) {
		.reference__choice:where(:hover),
		.reference__option:where(:hover) { border-color: currentColor; }
		.reference__copy:where(:hover) { background: color-mix(in srgb, currentColor 12%, transparent); }
	}

	:where(.reference--tone-inverse) :is(.reference__eyebrow, .reference__lead, .reference__notes, .reference__caption) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.reference--tone-inverse) :is(.reference__choices, .reference__choice:where(:not(:has(:checked))), .reference__entry) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}
	@container (min-width: 45rem) {
		.reference__layout--index {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--reference-index) / 12) minmax(0, 1fr);
		}
		:where(.reference__picker:not(.reference__picker--menu)) .reference__select { display: none; }
		.reference__choices { display: block; }
	}
	@container (min-width: 52rem) {
		:where(.reference__layout--all) .reference__entry--split {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--reference-description) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
	}

	:where(:global(:root:not(.so-js))) .reference__layout { grid-template-columns: minmax(0, 1fr); }
	:where(:global(:root:not(.so-js))) :is(.reference__switch, .reference__picker) { display: none; }
	:where(:global(:root:not(.so-js))) .reference__entry {
		padding-block-start: var(--so-space-xl);
		border-block-start: var(--so-border-default);
	}
	@media print {
		.reference__layout,
		.reference__entry--split { grid-template-columns: minmax(0, 1fr); }
		.reference__entry { break-inside: avoid; }
		.reference__switch,
		.reference__picker,
		.reference__copy,
		.reference__error { display: none; }
		.reference__output {
			white-space: pre-wrap;
			overflow-wrap: anywhere;
			min-width: 0;
		}
		.reference__scroll { overflow: visible; }
	}
</style>
