<script>
	/** Keep the notice in the reading face and at full contrast, whether
	 * it sits under a form, in the margin or on a ground of its own.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		label = 'Important information',
		date = '',
		text = 'The value of investments, and the income from them, can fall as well as rise, and you may get back less than you invest. Past performance is not a reliable guide to future returns.',
		linkLabel = '',
		link = null,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const inset = $derived(variant_tone === 'muted' || variant_tone === 'inverse');
	const intro = $derived(has(label) || has(date));
	const action = $derived(has(linkLabel) && (has(link) || so_editing));
	const empty = $derived(!intro && !has(text) && !action);
</script>

<div
	class={['disclosure', variant_tone === 'default' && 'disclosure--ruled', inset && 'disclosure--tone-' + variant_tone, so_o?.root, className]}
	hidden={empty}
	id={so_id}
	role="note"
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['disclosure__inner', variant_layout === 'beside' && intro && 'disclosure__inner--beside']}>
		{#if intro}
			<div class={['disclosure__intro', so_o?.intro]}>
				{#if has(label)}<p data-so-text={so_text?.('label')} class={['disclosure__label', so_o?.label]}>{label}</p>{/if}
				{#if has(date)}<p data-so-text={so_text?.('date')} class={['disclosure__date', so_o?.date]}>{date}</p>{/if}
			</div>
		{/if}
		{#if has(text)}<p data-so-text={so_text?.('text')} class={['disclosure__text', so_o?.text]}>{text}</p>{/if}
		{#if action}
			<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['disclosure__link', so_o?.link]}>{linkLabel}</SoLink>
		{/if}
	</div>
</div>

<style>
	:where(.disclosure) {
		--disclosure-line: color-mix(in srgb, currentColor 24%, transparent);
	}
	.disclosure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		overflow-wrap: anywhere;
		container: disclosure / inline-size;
	}
	.disclosure:where([hidden]) {
		display: none;
	}
	/* The ruled and plain treatments sit on their parent's paper. Keep
	   its ink and links too, including inside a plaque. */
	:where(.disclosure--ruled) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	:where(.disclosure--tone-muted, .disclosure--tone-inverse) {
		padding: min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-sm);
	}
	:where(.disclosure--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.disclosure--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.disclosure) :global(.disclosure__link) {
		align-self: flex-start;
		max-width: 100%;
	}
	:where(.disclosure--tone-inverse) :global(.disclosure__link) {
		color: inherit;
	}
	.disclosure__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		justify-items: start;
		gap: inherit;
	}
	.disclosure__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	.disclosure__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.disclosure__date {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.disclosure__text {
		max-width: var(--so-container-reading);
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.disclosure__inner) :global(.disclosure__link) {
		font-size: var(--so-text-small-size);
	}
	@container disclosure (min-width: 36rem) {
		.disclosure__inner--beside:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-lg);
		}
		.disclosure__intro:where(.disclosure__inner--beside > :nth-last-child(3)) {
			grid-row: span 2;
		}
	}
</style>
