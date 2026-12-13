<script>
	/**
	 * What happens when someone asks to stop, shown rather than promised: a count set as large as the line, which breaks
	 * off and leaves the rest of the line empty, then the words for what happens next on a pool of the opening colour that
	 * runs to the page's far edge. On a phone the silence is a clear stretch of the page between the two.
	 */
	import { has } from '../runtime/util.js';

	let {
		lead = 'The dentist starts counting your teeth.',
		count = 'One. Two. Three.',
		cue = 'You put your hand up.',
		heading = 'The counting stops.',
		headingLevel = 'h2',
		text = '',
		variant_tone = 'default',
		variant_side = 'end',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const starts = $derived(has(lead) || has(count));
	const ends = $derived(has(cue) || has(heading) || has(text));
</script>

{#if starts || ends || so_editing}
<section class={['pause', 'so-section', `pause--tone-${variant_tone}`, `pause--side-${variant_side}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['pause__inner', 'so-container', so_o?.container]}>
		{#if starts}
			<div class={['pause__counting', so_o?.counting]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pause__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(count)}<p data-so-text={so_text?.('count')} class={['pause__count', so_o?.count]}>{count}</p>{/if}
			</div>
		{/if}
		{#if ends}
			<div class={['pause__pool', so_o?.pool]}>
				{#if has(cue)}<p data-so-text={so_text?.('cue')} class={['pause__cue', so_o?.cue]}>{cue}</p>{/if}
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pause__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(text)}<p data-so-text={so_text?.('text')} class={['pause__text', so_o?.text]}>{text}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.pause {
		container-type: inline-size;
		padding-block: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow: clip;
	}
	.pause:where(.pause--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.pause:where(.pause--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.pause:where(.pause--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.pause__inner {
		display: grid;
		row-gap: var(--so-space-3xl);
	}
	.pause__counting {
		container-type: inline-size;
		display: grid;
		gap: var(--so-space-xs);
	}
	:is(.pause__lead, .pause__cue) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.pause__count {
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h1-size), 12.2cqi, calc(var(--so-text-display-size) * 1.9));
		line-height: 1.05;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	/* It reaches the page's far edge, as if the colour came in from there. */
	.pause__pool {
		--pause-inset: 42;
		display: grid;
		gap: var(--so-space-xs);
		margin-inline: calc(-1 * var(--so-container-gutter));
		padding: var(--so-space-xl) var(--so-container-gutter);
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.pause__pool:where(.pause--tone-opening *) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.pause__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.pause__text {
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	@container (min-width: 768px) {
		.pause__inner {
			row-gap: var(--so-space-xl);
		}
		.pause__pool {
			margin-inline: clamp(0px, 100% - 25rem, var(--pause-inset) * 1%) calc(50% - 50cqi);
			padding: var(--so-space-xl) var(--so-space-2xl);
		}
		.pause__pool:where(.pause--side-start *) {
			margin-inline: calc(50% - 50cqi) clamp(0px, 100% - 25rem, var(--pause-inset) * 1%);
			border-start-end-radius: var(--so-radius-lg);
			border-end-end-radius: var(--so-radius-lg);
			padding-inline-start: max(var(--so-space-2xl), 50cqi - 50%);
		}
		.pause__pool:where(.pause--side-end *) {
			padding-inline-end: max(var(--so-space-2xl), 50cqi - 50%);
			border-start-start-radius: var(--so-radius-lg);
			border-end-start-radius: var(--so-radius-lg);
		}
	}
</style>
