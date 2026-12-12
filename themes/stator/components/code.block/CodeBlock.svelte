<script>
	/**
	 * Code block: a code sample on a dark code surface with a slim header (the file name or label at the start, the
	 * language and a Copy button at the end) and an optional caption under it. The code is plain text: no syntax
	 * highlighting, no line numbers. What the code prints can follow it under a rule; Copy takes the code alone. Long lines scroll sideways inside the block (which stays focusable, so the
	 * keyboard can scroll it) or, when Wrap lines is on, wrap; the page itself never widens.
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
		copyFailedLabel = 'Not copied: the code is selected, copy it by hand',
		output = '',
		caption = '',
		wrap = false,
		so_text,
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
	const regionLabel = $derived(has(title) ? title : has(language) ? language : 'Code');
</script>

<figure class={['codeblock', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(source)}
	<div class={['codeblock__frame', so_o?.frame]}>
		{#if has(title) || has(language) || offerCopy}
			<div class={['codeblock__bar', so_o?.bar]}>
				{#if has(title)}<p data-so-text={so_text?.('title')} class={['codeblock__title', so_o?.title]}>{title}</p>{/if}
				<div class={['codeblock__meta', so_o?.meta]}>
					{#if has(language)}<span data-so-text={so_text?.('language')} class={['codeblock__language', so_o?.language]}>{language}</span>{/if}
					{#if offerCopy}
						<button type="button" class={['codeblock__copy', copied && 'codeblock__copy--done', so_o?.copy]} onclick={copy} aria-label={has(title) ? `${copied && has(copiedLabel) ? copiedLabel : has(copyLabel) ? copyLabel : 'Copy'}: ${title}` : undefined}>
							{#if copied}<SoIcon name="check" class="codeblock__copy-icon" />{/if}
							<span>{copied && has(copiedLabel) ? copiedLabel : has(copyLabel) ? copyLabel : 'Copy'}</span>
						</button>
					{/if}
				</div>
			</div>
		{/if}
		<!-- A code sample reads left to right whatever the page's direction. A scrolling sample is focusable and named,
		     so the keyboard can scroll it; a wrapping one has nothing to scroll. -->
		<div
			class={['codeblock__scroll', so_o?.scroll]}
			dir="ltr"
			role={wrap ? undefined : 'region'}
			aria-label={wrap ? undefined : regionLabel}
			tabindex={wrap ? undefined : 0}
		>
			<pre class={['codeblock__pre', wrap && 'codeblock__pre--wrap']}><code bind:this={codeEl} data-so-text={so_text?.('code')} class={['codeblock__code', so_o?.code]}>{source}</code></pre>
			{#if has(output)}<pre data-so-text={so_text?.('output')} class={['codeblock__pre', 'codeblock__output', wrap && 'codeblock__pre--wrap', so_o?.output]}>{output}</pre>{/if}
		</div>
		<!-- The status line: hidden while it only confirms a copy (the button says so), shown when a copy was refused. -->
		<span class={[failed && has(copyFailedLabel) ? 'codeblock__status' : 'so-visually-hidden']} role="status" aria-live="polite">{copied && has(copiedLabel) ? copiedLabel : failed && has(copyFailedLabel) ? copyFailedLabel : ''}</span>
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
		min-width: 0;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-on-inverse);
		overflow-wrap: anywhere;
	}
	.codeblock__meta {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		margin-inline-start: auto;
	}
	.codeblock__language {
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
		overflow-x: auto;
		overscroll-behavior-x: contain;
	}
	.codeblock__scroll:where(:focus-visible) {
		outline-offset: -3px;
	}
	.codeblock__pre {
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
</style>
