<script>
	/**
	 * A few lines from the person themselves, as a letter: one narrow column of their words with the rest of the page left
	 * empty beside it, the sentence that matters in a larger italic, and their name under it.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'What if you don’t know what to say?',
		headingLevel = 'h2',
		opening = 'Sometimes the only words you have ready are “I’m not sure where to begin.”',
		turn = 'We can begin there.',
		closing = 'I’ll ask a few questions, and you can take your time.',
		signature = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_position = 'inset',
		slot_postscript = undefined,
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(heading) || has(opening) || has(turn) || has(closing) || has(signature) || (has(actionLabel) && has(actionLink)) || slot_postscript || so_editing}
<section class={['letter', 'so-section', `letter--tone-${variant_tone}`, `letter--position-${variant_position}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['letter__inner', 'so-container', so_o?.container]}>
		<div class={['letter__page', so_o?.page]}>
			{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['letter__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
			{#if has(opening)}<p data-so-text={so_text?.('opening')} class={['letter__opening', so_o?.opening]}>{opening}</p>{/if}
			{#if has(turn)}<p data-so-text={so_text?.('turn')} class={['letter__turn', so_o?.turn]}>{turn}</p>{/if}
			{#if has(closing)}<p data-so-text={so_text?.('closing')} class={['letter__closing', so_o?.closing]}>{closing}</p>{/if}
			{#if has(signature)}<p data-so-text={so_text?.('signature')} class={['letter__signature', so_o?.signature]}>{signature}</p>{/if}
			{#if has(actionLabel) && has(actionLink)}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={so_o?.action}>{actionLabel}</SoLink>{/if}
			{@render slot_postscript?.()}
		</div>
	</div>
</section>
{/if}

<style>
	.letter {
		padding-block: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.letter:where(.letter--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.letter:where(.letter--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.letter:where(.letter--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	/* A column, not a grid: a grid's item has no width of its own to take hold of. */
	.letter__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
	}
	.letter__page {
		display: grid;
		justify-items: start;
		gap: var(--so-space-md);
		max-width: 34rem;
	}
	.letter__heading {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	:is(.letter__opening, .letter__closing) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-body-line-height);
		white-space: pre-line;
		max-width: 27em;
	}
	.letter__turn {
		margin-block: var(--so-space-xs);
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		font-style: italic;
	}
	.letter__signature {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-style: italic;
	}
	@container (min-width: 40rem) {
		.letter__page:where(.letter--position-inset *) {
			margin-inline-start: calc(100% / 6);
		}
		.letter__page:where(.letter--position-center *) {
			margin-inline: auto;
			width: 100%;
		}
	}
</style>
