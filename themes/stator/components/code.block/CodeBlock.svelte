<script>
	/**
	 * Code block: a code sample on a dark code surface with a slim header (the file name or label at the start, the
	 * language and a Copy button at the end) and an optional caption under it. In the open prompt layout, a command
	 * wraps beside its prompt and a trailing long option stands out. Copy takes the code alone. Long lines of
	 * output scroll inside a keyboard-focusable region or wrap when Wrap lines is on.
	 *
	 * The Copy button exists only where the browser can copy (the Clipboard API, or the textarea fallback) and shows
	 * after the page's script has run. It says "Copied" only when the copy happened; when it did not, the code is
	 * selected for the visitor to copy by hand and a line under the block says so. Both are announced through a polite
	 * live region, a refusal each time it happens.
	 */
	import { onDestroy, tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		title = 'Quick start',
		language = 'Shell',
		code = 'example-cli init my-team\nexample-cli add "Review the launch checklist" --due friday\nexample-cli list --assigned-to me',
		showCopy = true,
		copyLabel = 'Copy',
		copiedLabel = 'Copied',
		copyFailedLabel = 'The code is selected. Copy it by hand.',
		output = '',
		caption = '',
		wrap = false,
		heightLimit = 0,
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const source = $derived(typeof code === 'string' ? code : '');

	// Copying is offered only where it can work; the server and a page without scripts show no button.
	let canCopy = $state(false);
	let copied = $state(false);
	let failed = $state(false);
	let codeEl = $state(null);
	let timer;
	$effect(() => {
		canCopy = typeof navigator !== 'undefined' && (!!navigator.clipboard?.writeText || !!document.queryCommandSupported?.('copy'));
	});
	onDestroy(() => clearTimeout(timer));

	/** Copies `text`; true only when the browser says it did. */
	async function write(text) {
		try {
			if (navigator.clipboard?.writeText) {
				await navigator.clipboard.writeText(text);
				return true;
			}
		} catch {
			// Refused (a frame without permission, an insecure page): fall through to the textarea.
		}
		const was = document.activeElement;
		const area = document.createElement('textarea');
		try {
			area.value = text;
			area.setAttribute('readonly', '');
			area.style.cssText = 'position:fixed;inset-block-start:0;inset-inline-start:0;opacity:0;pointer-events:none';
			document.body.append(area);
			area.select();
			return document.execCommand('copy');
		} catch {
			return false;
		} finally {
			// The textarea took focus to be selected: it goes, and focus goes back to the control that asked.
			area.remove();
			if (was instanceof HTMLElement) was.focus({ preventScroll: true });
		}
	}

	async function copy() {
		if (await write(source)) {
			copied = true;
			failed = false;
			clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 2200);
		} else if (codeEl) {
			// Nothing was copied, so nothing is claimed: the code is selected for the visitor to copy.
			// The message is cleared first, so a second refusal is announced again.
			copied = false;
			failed = false;
			await tick();
			getSelection()?.selectAllChildren(codeEl);
			failed = true;
		}
	}

	const offerCopy = $derived(showCopy && canCopy && has(source));
	const prompt = $derived(variant_layout === 'prompt');
	const limited = $derived(heightLimit > 0 && !so_editing);
	const scrollable = $derived(!wrap || limited);
	// Reverse video on a trailing long option keeps a preview flag conspicuous even on a wrapped
	// command. Leave a single text node for inline editing. Neither path adds a character to Copy.
	const flag = $derived(prompt && !so_editing ? source.match(/ (--[a-zA-Z][\w-]*)$/)?.[1] : undefined);
	/** The command with its short options set apart, so a line never ends between a dash and its letter. */
	const pieces = $derived((flag ? source.slice(0, -flag.length) : source).split(/(?<=\s)(?=-)|(?<=\s-[^\s]*)(?=\s)/));
	const option = (piece) => /^--?[a-zA-Z][^\s]{0,22}$/.test(piece);
	const buttonText = $derived(copied && has(copiedLabel) ? copiedLabel : has(copyLabel) ? copyLabel : 'Copy');
	const shortCommand = $derived(prompt && source.length < 100 && !source.includes('\n'));
	const regionLabel = $derived(has(title) ? title : has(language) ? language : shortCommand ? source : 'Code');
	const feedback = $derived(failed ? (has(copyFailedLabel) ? copyFailedLabel : 'The code is selected. Copy it by hand.')
		: copied ? (has(copiedLabel) ? copiedLabel : 'Copied') : '');
</script>

{#snippet result()}
	<pre data-so-text={so_text?.('output')} class={['codeblock__pre', 'codeblock__output', wrap && 'codeblock__pre--wrap', so_o?.output]}>{output}</pre>
{/snippet}

<figure class={['codeblock', `codeblock--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(source)}
	<div class={['codeblock__frame', so_o?.frame]} style:--codeblock-limit={limited ? `${Math.max(4, heightLimit)}rem` : undefined}>
		{#if has(title) || has(language) || offerCopy}
			<div class={['codeblock__bar', !has(title) && !has(language) && 'codeblock__bar--alone', so_o?.bar]}>
				{#if has(title)}<p data-so-text={so_text?.('title')} class={['codeblock__title', so_o?.title]}>{title}</p>{/if}
				<div class={['codeblock__meta', so_o?.meta]}>
					{#if has(language)}<span data-so-text={so_text?.('language')} class={['codeblock__language', so_o?.language]}>{language}</span>{/if}
					{#if offerCopy}
						<button type="button" class={['codeblock__copy', copied && 'codeblock__copy--done', so_o?.copy]} onclick={copy} aria-label={shortCommand || has(title) ? `${buttonText}: ${regionLabel}` : undefined}>
							{#if copied}<SoIcon name="check" class="codeblock__copy-icon" />{/if}
							<span>{buttonText}</span>
						</button>
					{/if}
				</div>
			</div>
		{/if}
		<!-- Prompt and Copy stay outside the selectable command. Prompt commands wrap, with a separate
		     keyboard scroll area for columnar output. The framed sample scrolls as one piece. -->
		{#if prompt}<span class="codeblock__prompt" aria-hidden="true">$</span>{/if}
		<!-- svelte-ignore a11y_no_noninteractive_tabindex (The scrolling region needs keyboard access.) -->
		<div
			class={['codeblock__scroll', so_o?.scroll]}
			dir="ltr"
			role={!scrollable || prompt ? undefined : 'region'}
			aria-label={!scrollable || prompt ? undefined : regionLabel}
			tabindex={!scrollable || prompt ? undefined : 0}
		>
			<pre class={['codeblock__pre', (wrap || prompt) && 'codeblock__pre--wrap', so_o?.commandBlock]}><code bind:this={codeEl} data-so-text={so_text?.('code')} class={['codeblock__code', so_o?.code]}>{#if prompt && !so_editing}{#each pieces as piece}{#if option(piece)}<span class="codeblock__option">{piece}</span>{:else}{piece}{/if}{/each}{#if flag}<span class="codeblock__flag">{flag}</span>{/if}{:else}{source}{/if}</code></pre>
			{#if !prompt && has(output)}{@render result()}{/if}
		</div>
		{#if prompt && has(output)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (The scrolling output needs keyboard access.) -->
			<div class={['codeblock__result', so_o?.result]} dir="ltr" role={!scrollable ? undefined : 'region'} aria-label={!scrollable ? undefined : regionLabel} tabindex={!scrollable ? undefined : 0}>
				{@render result()}
			</div>
		{/if}
		<!-- The status line: hidden while it only confirms a copy (the button says so), shown when a copy was refused. -->
		<span class={[failed ? 'codeblock__status' : 'so-visually-hidden']} role="status" aria-live="polite">{feedback}</span>
	</div>
	{/if}
	{#if has(source) && has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['codeblock__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	.codeblock {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}

	/* Always the inverse ground, on every section's tone, with its own ink for focus rings and links. */
	.codeblock__frame {
		--codeblock-prompt-indent: 100;
		display: block;
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--codeblock-edge: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--codeblock-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		min-width: 0;
		overflow: clip;
		border: 1px solid var(--codeblock-edge);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		text-align: start;
	}

	.codeblock__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-md) var(--so-space-xs);
		border-block-end: 1px solid var(--codeblock-edge);
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	.codeblock__title {
		display: block;
		min-width: 0;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-on-inverse);
		overflow-wrap: anywhere;
	}
	.codeblock__meta {
		display: flex;
		flex-wrap: wrap;
		min-width: 0;
		max-width: 100%;
		overflow-wrap: anywhere;
		align-items: center;
		gap: var(--so-space-sm);
		margin-inline-start: auto;
	}
	.codeblock__language {
		display: inline;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--codeblock-quiet);
	}

	.codeblock__copy {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		min-width: 44px;
		max-width: 100%;
		overflow-wrap: anywhere;
		min-height: 44px;
		padding-inline: var(--so-space-sm);
		border: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 45%, transparent);
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: var(--codeblock-quiet);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		cursor: pointer;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.codeblock__copy:where(:hover) {
			border-color: color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
			background: color-mix(in srgb, var(--so-color-on-inverse) 10%, transparent);
			color: var(--so-color-on-inverse);
		}
	}
	.codeblock__copy:where(.codeblock__copy--done) {
		color: var(--so-color-accent);
	}
	@media print {
		.codeblock__copy {
			display: none;
		}
	}

	/* The block's own scroll container: long lines scroll here and never widen the page. The focus ring sits inside. */
	.codeblock__scroll {
		display: block;
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	:where(.codeblock--layout-default) .codeblock__scroll, .codeblock__result {
		max-height: var(--codeblock-limit, none);
	}
	.codeblock__scroll:where(:focus-visible) {
		outline-offset: -3px;
	}
	.codeblock__pre {
		display: block;
		margin: 0;
		padding-block: var(--so-space-md);
		padding-inline: var(--so-space-md);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: 1.55;
		letter-spacing: var(--so-text-small-tracking);
		tab-size: 2;
		white-space: pre;
		width: max-content;
		min-width: 100%;
	}
	.codeblock__pre:where(.codeblock__pre--wrap) {
		width: auto;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.codeblock__code {
		display: inline;
		font: inherit;
		letter-spacing: inherit;
	}
	/* With its output under it, the code is what was typed: it stands out from what came back. */
	.codeblock__code:where(.codeblock__pre:has(+ .codeblock__output) *) {
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-accent);
	}
	@media (min-width: 768px) {
		.codeblock__pre {
			padding-inline: var(--so-space-lg);
		}
	}

	.codeblock__caption {
		display: block;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		/* A shade of the text around it, so it reads on a light page and inside a dark section alike. */
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	/* A refused copy, said under the code on the frame's own ground, at the code's inset. */
	.codeblock__status {
		display: block;
		padding: var(--so-space-xs) var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-on-inverse);
	}
	@media (min-width: 768px) {
		.codeblock__status {
			padding-inline: var(--so-space-lg);
		}
	}
	/* A small phone: a 36-column line, a terminal table's width, fits with its inset. */
	@media (max-width: 479.98px) {
		.codeblock__pre {
			padding-inline: var(--so-space-sm);
			font-size: calc(var(--so-text-small-size) * 0.93);
		}
	}

	/* What the code prints: the same sheet under a rule, in the quieter ink. */
	.codeblock__output {
		border-block-start: 1px solid var(--codeblock-edge);
		color: var(--codeblock-quiet);
	}

	/* An open prompt, set directly on the page. The gutter is shared with the install prompt.
	   Its ink follows the surrounding ground, including a section with its own tone. */
	.codeblock:where(.codeblock--layout-prompt) {
		container-type: inline-size;
	}
	:where(.codeblock--layout-prompt) .codeblock__frame {
		--so-surface-ink: inherit;
		--so-surface-ink-text: inherit;
		--so-surface-ink-secondary: inherit;
		--so-surface-ink-secondary-edge: inherit;
		--prompt-ink: var(--so-surface-ink, var(--so-color-brand));
		--prompt-width: calc(var(--so-space-2xl) * var(--codeblock-prompt-indent) / 100);
		--prompt-gap: calc(var(--so-space-lg) * var(--codeblock-prompt-indent) / 100);
		--prompt-size: var(--so-text-h2-size);
		display: grid;
		grid-template-columns: var(--prompt-width) minmax(0, 1fr) fit-content(40%);
		align-items: start;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
		overflow: visible;
	}
	:where(.codeblock--layout-prompt) .codeblock__bar {
		grid-column: 2 / -1;
		grid-row: 1;
		padding: 0;
		padding-inline-start: var(--prompt-gap);
		border: 0;
		background: none;
	}
	:where(.codeblock--layout-prompt) .codeblock__bar:where(.codeblock__bar--alone) {
		grid-column: 3;
		grid-row: 2;
		padding-inline-start: var(--so-space-xs);
	}
	:where(.codeblock--layout-prompt) .codeblock__title,
	:where(.codeblock--layout-prompt) .codeblock__language {
		color: inherit;
	}
	:where(.codeblock--layout-prompt) .codeblock__copy {
		/* Its own size before padding, so more padding makes a larger button and takes no room from the label. */
		box-sizing: content-box;
		min-width: calc(min(11.5ch, 32cqi) - 2 * var(--so-space-xs) - 2px);
		min-height: 42px;
		max-width: calc(100% - 2 * var(--so-space-xs) - 2px);
		padding-block: 0;
		padding-inline: var(--so-space-xs);
		border-color: color-mix(in srgb, currentColor 52%, transparent);
		color: inherit;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		:where(.codeblock--layout-prompt) .codeblock__copy:where(:hover) {
			color: var(--prompt-ink);
			background: transparent;
		}
	}
	:where(.codeblock--layout-prompt) .codeblock__copy:where(:active, .codeblock__copy--done) {
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		background: var(--prompt-ink);
		border-color: transparent;
	}
	.codeblock__prompt,
	:where(.codeblock--layout-prompt) .codeblock__scroll {
		grid-row: 2;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--prompt-size);
		line-height: 1.25;
		padding-block: max(0px, (44px - 1lh) / 2);
		font-weight: var(--so-text-h2-weight);
		color: var(--prompt-ink);
	}
	.codeblock__prompt {
		grid-column: 1;
		text-align: center;
		user-select: none;
		/* A page that runs a line down the gutter names the ground here, so the line passes behind the sign. */
		background: var(--codeblock-prompt-ground, transparent);
	}
	:where(.codeblock--layout-prompt) .codeblock__scroll {
		grid-column: 2;
		margin-inline-start: var(--prompt-gap);
		overflow: visible;
	}
	:where(.codeblock--layout-prompt .codeblock__scroll) .codeblock__pre {
		padding: 0;
		font: inherit;
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		font-variant-ligatures: none;
	}
	.codeblock__option {
		display: inline-block;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.codeblock__flag {
		display: inline-block;
		max-width: 100%;
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		background: var(--prompt-ink);
		box-shadow: 0.12em 0 0 var(--prompt-ink), -0.12em 0 0 var(--prompt-ink);
	}
	:where(.codeblock--layout-prompt) .codeblock__status,
	.codeblock__result {
		grid-column: 2 / -1;
		margin-inline-start: var(--prompt-gap);
		padding: 0;
		border: 0;
		color: inherit;
	}
	:where(.codeblock--layout-prompt) .codeblock__status {
		grid-row: 4;
	}
	.codeblock__result {
		grid-row: 3;
		min-height: 44px;
		margin-block-start: var(--so-space-md);
		min-width: 0;
		container-type: inline-size;
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	/* A 38-column transcript at 0.6em per character fits a 360px phone whole. Below that keep the type legible and scroll
	   the output alone. */
	:where(.codeblock__result) .codeblock__output {
		padding: 0;
		border: 0;
		color: inherit;
		font-size: clamp(calc(var(--so-text-small-size) * 0.85), 100cqi / 23, calc(var(--so-text-lead-size) * 1.05));
		line-height: 1.4;
		font-variant-numeric: tabular-nums;
		font-variant-ligatures: none;
	}
	@media (max-width: 767.98px) {
		:where(.codeblock--layout-prompt) .codeblock__frame {
			--prompt-width: calc(var(--so-space-lg) * var(--codeblock-prompt-indent) / 100);
			--prompt-gap: calc(var(--so-space-xs) * var(--codeblock-prompt-indent) / 100);
		}
	}
	@container (max-width: 479.98px) {
		:where(.codeblock--layout-prompt) .codeblock__frame {
			/* Keep a 16-character command beside Copy, including its confirmation icon. */
			--prompt-size: clamp(var(--so-text-button-size), (100cqi - var(--prompt-width) - var(--prompt-gap) - var(--so-text-small-size) * 7.6) / 8.8, var(--so-text-h2-size));
		}
	}
	@media print {
		:where(.codeblock--layout-default) .codeblock__scroll, .codeblock__result {
			max-height: none;
			overflow: visible;
		}
		.codeblock__pre {
			width: auto;
			white-space: pre-wrap;
			overflow-wrap: anywhere;
		}
	}
</style>
