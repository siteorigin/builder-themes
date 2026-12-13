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
		opening = 'Say how the conversation starts.',
		turn = 'We can begin there.',
		closing = '',
		signature = 'Your name',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section class={['letter', 'so-section', `letter--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['letter__inner', 'so-container', so_o?.container]}>
		<div class={['letter__page', so_o?.page]}>
			{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['letter__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
			{#if has(opening)}<p data-so-text={so_text?.('opening')} class={['letter__opening', so_o?.opening]}>{opening}</p>{/if}
			{#if has(turn)}<p data-so-text={so_text?.('turn')} class={['letter__turn', so_o?.turn]}>{turn}</p>{/if}
			{#if has(closing)}<p data-so-text={so_text?.('closing')} class={['letter__closing', so_o?.closing]}>{closing}</p>{/if}
			{#if has(signature)}<p data-so-text={so_text?.('signature')} class={['letter__signature', so_o?.signature]}>{signature}</p>{/if}
			{#if has(actionLabel) && has(actionLink)}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={so_o?.action}>{actionLabel}</SoLink>{/if}
		</div>
	</div>
</section>

<style>
	.letter {
		padding-block: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.letter:where(.letter--tone-opening) {
		background: var(--so-color-opening, color-mix(in srgb, var(--so-color-brand) 16%, var(--so-color-surface-alt)));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.letter:where(.letter--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	/* A column, not a grid: a grid's item has no width of its own to take hold of. */
	.letter__inner {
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
		line-height: 1.65;
		white-space: pre-line;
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
	@media (min-width: 768px) {
		.letter__page {
			margin-inline-start: 16.666%;
		}
	}
</style>
