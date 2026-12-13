<script>
	/**
	 * A question and its answers, each a size larger than the one before, so the list grows as it is read. The last is as
	 * large as the page allows. How fast it grows depends on how many there are, so a list of two and of six both end big.
	 */
	import { has } from '../runtime/util.js';

	let {
		heading = 'What would you like to be able to do?',
		headingLevel = 'h2',
		answers,
		text = '',
		variant_tone = 'default',
		variant_align = 'start',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shown = $derived((Array.isArray(answers) ? answers : []).filter((answer) => so_editing || has(answer?.text)));
	// An unbroken word in a large answer must still fit the reading column.
	const longestWord = (text) => Math.max(1, ...String(text ?? '').split(/\s+/).map((word) => word.length));
</script>

{#if shown.length || has(heading) || has(text) || so_editing}
<section class={['growing', 'so-section', `growing--tone-${variant_tone}`, `growing--align-${variant_align}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['growing__inner', 'so-container', so_o?.container]}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['growing__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if shown.length}
			<!-- list-style: none drops the list in Safari; the role keeps it. -->
			<ul class={['growing__list', so_o?.list]} role="list">
				{#each answers ?? [] as answer (answer.id)}
					{@const i = shown.indexOf(answer)}
					{#if i >= 0}<li class={['growing__answer', so_o?.answer, so_oi?.[answer.id]?.answer]} style:--growing-at={shown.length < 2 ? 1 : (i / (shown.length - 1)).toFixed(3)}
						style:--growing-word={longestWord(answer.text)} data-so-text={so_text?.('answers.text', answer.id)}>{answer.text}</li>{/if}
				{/each}
			</ul>
		{/if}
		{#if has(text)}<p data-so-text={so_text?.('text')} class={['growing__text', so_o?.text]}>{text}</p>{/if}
	</div>
</section>
{/if}

<style>
	.growing {
		container-type: inline-size;
		padding-block: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow: clip;
	}
	.growing:where(.growing--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.growing:where(.growing--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.growing:where(.growing--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.growing__inner {
		container-type: inline-size;
		display: grid;
		row-gap: var(--so-space-lg);
	}
	.growing__inner:where(.growing--align-center *) {
		text-align: center;
	}
	.growing__text:where(.growing--align-center *) {
		justify-self: center;
	}
	.growing__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--so-color-brand);
	}
	.growing__heading:where(.growing--tone-opening *) {
		color: var(--so-color-opening-label, currentColor);
	}
	.growing__heading:where(.growing--tone-inverse *) {
		color: inherit;
	}
	.growing__list {
		--growing-peak: 14;
		--growing-first: clamp(var(--so-text-h3-size), 8cqi, var(--so-text-h2-size));
		display: grid;
		gap: 0.1em;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.growing__answer {
		--growing-most: max(var(--growing-first), min(var(--growing-peak) * 1cqi, 170cqi / var(--growing-word), var(--so-text-display-size) * 1.9));
		font-family: var(--so-text-display-family);
		font-size: calc(var(--growing-first) + (var(--growing-most) - var(--growing-first)) * var(--growing-at));
		line-height: 1.06;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.growing__text {
		max-width: 27em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
	}
</style>
