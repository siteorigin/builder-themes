<script>
	/**
	 * A shortcut guide, never a keyboard listener. Owners enter each chord in the form
	 * “Ctrl + Shift + P”. One field per platform lets a shortcut exist on just one of them.
	 * Both columns stay on the page for print, site search and visitors without scripts.
	 */
	import { has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Keyboard shortcuts',
		headingLevel = 'h2',
		lead = 'Find a task, open the review queue or move a card without leaving the keyboard.',
		items,
		twoPlatforms = true,
		switchPlatforms = true,
		initialPlatform = 'first',
		firstLabel = 'Mac',
		secondLabel = 'Windows',
		platformLabel = 'Platform',
		searchable = true,
		searchLabel = 'Find an action or key',
		emptyMessage = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'rows',
		variant_keys = 'caps',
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
	const text = visitorText();
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const first = $derived(has(firstLabel) ? firstLabel : 'Mac');
	const second = $derived(has(secondLabel) ? secondLabel : 'Windows');
	const hasKeys = (item) => has(item.keys) || (twoPlatforms && has(item.otherKeys));
	const shown = (item) => so_editing || (has(item.action) && hasKeys(item));
	const entries = $derived((items ?? []).filter(shown));
	const separate = $derived(twoPlatforms && entries.some((item) => has(item.keys)) && entries.some((item) => has(item.otherKeys)));
	const switchable = $derived(switchPlatforms && separate && first.trim() !== second.trim());
	const find = $derived(searchable && entries.length > 1);
	const searchName = $derived(has(searchLabel) ? searchLabel : text().browseSearch);
	const empty = $derived(has(emptyMessage) ? emptyMessage : text().browseNone);

	// Preserve a final plus key in both “Ctrl++” and “Ctrl + +”, and a space in “Page Up”.
	function keys(value) {
		const raw = String(value ?? '').trim();
		const parts = raw.split('+').map((s) => s.trim()).filter(Boolean);
		if (raw.endsWith('+')) parts.push('+');
		return parts;
	}

	let field;
	let typed = $state('');
	let query = $state('');
	let chosen = $state(null);
	const right = $derived((chosen ?? initialPlatform) === 'second');
	const fold = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '');
	const names = new Map([
		['⌘', 'command'], ['cmd', 'command'], ['ctrl', 'control'], ['⌃', 'control'],
		['⌥', 'option'], ['⇧', 'shift'], ['esc', 'escape']
	]);
	const canonical = (key) => names.get(fold(key)) ?? fold(key);
	// A query with + asks for keys in one combination. Avoid matching the “K” of “Ctrl + K”
	// to letters in a description, or the modifiers from one platform to keys from the other.
	const chordQuery = $derived(find && query.includes('+') ? keys(query).map(canonical) : []);
	const words = $derived(find ? fold(query).split(/\s+/).filter(Boolean) : []);
	const contains = (combo) => {
		const names = combo.map(canonical);
		return chordQuery.every((word) => names.includes(word));
	};
	const matches = $derived.by(() => {
		const ids = new Set();
		for (const item of entries) {
			const a = !switchable || !right ? keys(item.keys) : [];
			const b = twoPlatforms && (!switchable || right) ? keys(item.otherKeys) : [];
			if ((!a.length && !b.length) && !so_editing) continue;
			if (chordQuery.length) {
				if (contains(a) || contains(b)) ids.add(item.id);
				continue;
			}
			const terms = fold([item.action, item.context, item.note, ...a, ...b].join(' '));
			const allKeys = [...a, ...b].map(canonical);
			if (words.every((word) => terms.includes(word) || allKeys.includes(canonical(word)))) ids.add(item.id);
		}
		return ids;
	});

	function search(event) {
		if (!event.isComposing) query = event.currentTarget.value;
	}
	function clear() {
		typed = query = '';
		field?.focus();
	}
	function remember(node) {
		return rememberSearch(node, {
			capture: () => ({ query, chosen }),
			restore(saved) {
				typed = query = typeof saved.query === 'string' ? saved.query.slice(0, 100) : '';
				chosen = saved.chosen === 'first' || saved.chosen === 'second' ? saved.chosen : null;
			}
		});
	}
</script>

{#snippet chord(value)}
	<kbd class="shortcuts__chord" dir="ltr">
		{#each keys(value) as key, i (i)}
			<span class="shortcuts__piece">
				{#if i > 0}<span class="shortcuts__plus"> + </span>{/if}
				<kbd class="shortcuts__key"><bdi>{key}</bdi></kbd>
			</span>
		{/each}
	</kbd>
{/snippet}

{#if so_editing || intro || entries.length || action}
	<section
		class={['shortcuts', 'so-section', `shortcuts--tone-${variant_tone}`, `shortcuts--layout-${variant_layout}`, `shortcuts--keys-${variant_keys}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shortcuts__inner', so_o?.container]}>
			{#if intro}
				<div class={['shortcuts__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['shortcuts__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shortcuts__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shortcuts__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}

			{#if find || switchable}
				<div class={['shortcuts__controls', so_o?.controls]} data-search-ignore {@attach remember}>
					{#if find}
						<div class="shortcuts__search">
							<svg class="shortcuts__glass" width="18" height="18" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.6 10.6 3.4 3.4" /></svg>
							<input
								type="search" class={['shortcuts__input', so_o?.input]}
								bind:this={field} bind:value={typed}
								aria-label={searchName} placeholder={searchName} aria-controls="{uid}-list"
								dir="auto" autocomplete="off" maxlength="100" enterkeyhint="search"
								oninput={search} oncompositionend={search}
								onkeydown={(event) => {
									if (event.key === 'Escape' && !event.isComposing && typed) {
										event.preventDefault();
										clear();
									}
								}}
							/>
							{#if typed}
								<button type="button" class="shortcuts__clear" aria-label={text().searchClear} title={text().searchClear} onclick={clear}>
									<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M3 13 13 3" /></svg>
								</button>
							{/if}
						</div>
					{/if}
					{#if switchable}
						<div class="shortcuts__platforms" role="radiogroup" aria-label={has(platformLabel) ? platformLabel : `${first} / ${second}`}>
							<label class="shortcuts__platform">
								<input class="shortcuts__radio" type="radio" name={uid} value="first" checked={!right} aria-controls="{uid}-list" onchange={() => (chosen = 'first')} />
								{first}
							</label>
							<label class="shortcuts__platform">
								<input class="shortcuts__radio" type="radio" name={uid} value="second" checked={right} aria-controls="{uid}-list" onchange={() => (chosen = 'second')} />
								{second}
							</label>
						</div>
					{/if}
					<p class="so-visually-hidden" role="status">{matches.size ? fill(matches.size === 1 ? text().filterOne : text().filterMany, { count: matches.size }) : empty}</p>
				</div>
			{/if}

			{#if entries.length}
				{#if find && !matches.size}
					<div class="shortcuts__empty" data-search-ignore>
						<p>{empty}</p>
						<button type="button" class="so-btn so-btn--secondary" onclick={clear}>{text().searchClear}</button>
					</div>
				{/if}
				<dl id="{uid}-list" class={['shortcuts__list', matches.size === 1 && 'shortcuts__list--single', so_o?.list]}>
					{#each items as item (item.id)}
						{#if shown(item)}
							<div class={['shortcuts__row', !matches.has(item.id) && 'so-state-off', so_o?.entry, so_oi?.[item.id]?.entry]}>
								<dt class="shortcuts__details">
									{#if has(item.context)}<span data-so-text={so_text?.('items.context', item.id)} class={['shortcuts__context', so_o?.context, so_oi?.[item.id]?.context]}>{item.context}</span>{/if}
									<span data-so-text={so_text?.('items.action', item.id)} class={['shortcuts__action', so_o?.action, so_oi?.[item.id]?.action]}>{item.action}</span>
									{#if has(item.note)}<span data-so-text={so_text?.('items.note', item.id)} class={['shortcuts__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</span>{/if}
								</dt>
								<dd class={['shortcuts__bindings', so_o?.bindings, so_oi?.[item.id]?.bindings]}>
									{#if has(item.keys)}
										<div class={['shortcuts__binding', switchable && right && 'so-state-off']}>
											{#if twoPlatforms}<span class={['shortcuts__label', switchable && 'so-state-off', so_o?.platform]}>{first}</span>{/if}
											{@render chord(item.keys)}
										</div>
									{/if}
									{#if twoPlatforms && has(item.otherKeys)}
										<div class={['shortcuts__binding', switchable && !right && 'so-state-off']}>
											<span class={['shortcuts__label', switchable && 'so-state-off', so_o?.platform]}>{second}</span>
											{@render chord(item.otherKeys)}
										</div>
									{/if}
								</dd>
							</div>
						{/if}
					{/each}
				</dl>
			{/if}

			{#if action}
				<SoLink link={actionLink} appearance="secondary" data-so-text={so_text?.('actionLabel')} class={['shortcuts__link', so_o?.closing]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</section>
{/if}

<style>
	.shortcuts {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		align-content: center;
	}
	:where(.shortcuts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.shortcuts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.shortcuts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.shortcuts__inner {
		display: flex;
		flex-direction: column;
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		gap: var(--so-space-xl);
	}
	.shortcuts__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
	}
	.shortcuts__eyebrow,
	.shortcuts__context,
	.shortcuts__label {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shortcuts__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.shortcuts__lead {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@container (min-width: 55rem) {
		.shortcuts__intro:where(:has(.shortcuts__heading + .shortcuts__lead)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-space-xl);
		}
		.shortcuts__eyebrow { grid-column: 1 / -1; }
	}

	.shortcuts__controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
		justify-content: space-between;
	}
	.shortcuts__search {
		position: relative;
		min-width: 0;
		flex: 1 1 18rem;
		max-width: var(--so-container-reading);
	}
	.shortcuts__input {
		width: 100%;
		min-height: 3rem;
		min-width: 0;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
		font-size: var(--so-text-body-size);
	}
	.shortcuts__input { padding-inline: max(3rem, var(--so-space-xl)); }
	.shortcuts__input::placeholder { color: var(--so-color-muted); }
	.shortcuts__input::-webkit-search-cancel-button { appearance: none; }
	.shortcuts__clear,
	.shortcuts__glass {
		position: absolute;
		inset-block-start: 50%;
		translate: 0 -50%;
		color: var(--so-color-muted);
	}
	.shortcuts__glass {
		inset-inline-start: var(--so-space-md);
		pointer-events: none;
	}
	.shortcuts__clear {
		display: grid;
		place-items: center;
		inset-inline-end: 2px;
		width: 2.75rem;
		height: 2.75rem;
		border: 0;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		cursor: pointer;
	}
	.shortcuts__platforms {
		display: flex;
		max-width: 100%;
		min-width: 0;
		gap: var(--so-space-sm);
	}
	.shortcuts__platform {
		position: relative;
		display: grid;
		place-items: center;
		padding: var(--so-space-sm) var(--so-space-md);
		min-height: 3rem;
		min-width: 44px;
		border: 1px solid color-mix(in srgb, currentColor 54%, transparent);
		border-radius: var(--so-radius-md);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-button-line-height);
		text-align: center;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.shortcuts__radio {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.shortcuts__platform:where(:has(:checked)) {
		border-color: var(--so-surface-ink, var(--so-color-brand));
		background-color: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
	}
	.shortcuts__platform:where(:has(:focus-visible)),
	.shortcuts__input:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	.shortcuts__clear:where(:focus-visible) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: -3px;
	}
	@media (hover: hover) {
		.shortcuts__platform:where(:hover:not(:has(:checked))) { border-color: currentColor; }
		.shortcuts__clear:where(:hover) { background-color: var(--so-color-surface-alt); }
	}
	.shortcuts__empty {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md);
	}
	:where(.shortcuts__empty) p { margin: 0; }

	.shortcuts__list {
		--shortcuts-size: 34;
		--shortcuts-spacing: 100;
		--shortcuts-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		margin: 0;
	}
	.shortcuts__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-md);
		border-block-start: var(--so-border-default);
		padding-block: calc(var(--so-space-lg) * var(--shortcuts-spacing) / 100);
	}
	.shortcuts__details,
	.shortcuts__bindings {
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs);
	}
	.shortcuts__action {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.shortcuts__note {
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
	}
	.shortcuts__bindings { gap: var(--so-space-sm); }
	.shortcuts__binding {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-2xs) var(--so-space-md);
	}
	.shortcuts__chord,
	.shortcuts__piece {
		display: inline-flex;
		min-width: 0;
		max-width: 100%;
		gap: var(--so-space-2xs);
		align-items: center;
	}
	.shortcuts__chord {
		flex-wrap: wrap;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: normal;
	}
	.shortcuts__key {
		font: inherit;
		min-width: 0;
		text-align: center;
	}
	.shortcuts__plus { font-weight: var(--so-text-body-weight); }
	:where(.shortcuts--keys-caps) .shortcuts__key {
		display: grid;
		place-items: center;
		min-width: calc(var(--shortcuts-size) * 1rem / 16);
		min-height: calc(var(--shortcuts-size) * 1rem / 16);
		padding: var(--so-space-2xs) max(0.5em, calc(var(--shortcuts-size) * 0.015rem));
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 34%, var(--so-color-border));
		border-block-end-width: 3px;
		border-radius: var(--so-radius-sm);
	}
	:where(.shortcuts__inner) > :global(.shortcuts__link) { align-self: flex-start; }
	:where(.shortcuts--tone-inverse) :is(.shortcuts__eyebrow, .shortcuts__lead, .shortcuts__note, .shortcuts__context, .shortcuts__label) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.shortcuts--tone-inverse) .shortcuts__row {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}
	@container (min-width: 42rem) {
		:where(.shortcuts--layout-rows, .shortcuts__list--single) .shortcuts__row {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--shortcuts-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.shortcuts--layout-rows, .shortcuts__list--single) .shortcuts__binding { justify-content: flex-end; }
	}
	@container (min-width: 52rem) {
		:where(.shortcuts--layout-grid) .shortcuts__list:where(:not(.shortcuts__list--single)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.shortcuts--layout-grid .shortcuts__list:not(.shortcuts__list--single)) .shortcuts__row {
			grid-row: span 2;
			grid-template-rows: subgrid;
			align-items: start;
		}
	}
	:where(:global(:root:not(.so-js))) .shortcuts__controls { display: none; }
	@media print {
		.shortcuts__controls,
		.shortcuts__empty { display: none; }
		.shortcuts__row { break-inside: avoid; }
	}
</style>
