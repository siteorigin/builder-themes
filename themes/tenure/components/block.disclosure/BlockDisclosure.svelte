<script>
	/**
	 * A disclosure notice: a short label and the required wording (general advice, investment risk, past performance,
	 * no client relationship from a form), set under a hairline at a readable size, never as fine print. It is a block:
	 * place it in a section's column, under the table, fees or form it qualifies, so the words sit beside what they are
	 * about. An optional link leads to the full wording.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		label = 'Important information',
		text = 'The value of investments, and the income from them, can fall as well as rise, and you may get back less than you invest. Past performance is not a reliable guide to future returns. [Replace with the wording your regulator requires.]',
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div
	class={['disclosure', `disclosure--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	role="note"
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	{#if has(label)}<p data-so-text={so_text?.('label')} class={['disclosure__label', so_o?.label]}>{label}</p>{/if}
	{#if has(text)}<p data-so-text={so_text?.('text')} class={['disclosure__text', so_o?.text]}>{text}</p>{/if}
	{#if has(linkLabel)}
		<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['disclosure__link', so_o?.link]}>{linkLabel}</SoLink>
	{/if}
</div>

<style>
	.disclosure {
		--disclosure-quiet: var(--so-color-muted);
		display: grid;
		justify-items: start;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
		color: var(--so-color-text);
	}
	.disclosure--tone-muted {
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg);
		border-block-start: 0;
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
	}
	.disclosure--tone-inverse {
		--disclosure-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, transparent);
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg);
		border-block-start: 0;
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.disclosure__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.disclosure__text {
		color: var(--disclosure-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.disclosure) :global(.disclosure__link) {
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
	}
</style>
