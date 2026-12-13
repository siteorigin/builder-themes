<script>
	/**
	 * A pass drawn as what it buys: one mark for each class on it, in a row across the page. A class of the second kind
	 * that uses more than one is a single long mark over as many places, so what is left is seen and not worked out. The
	 * visitor picks how many of the second kind they would take and the row is dealt again; the number of each kind is
	 * written under it, and read out as it changes. With no second kind the marks stand alone and there is nothing to
	 * pick. On a phone the marks run five across.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'How the class pass works',
		headingLevel = 'h2',
		lead = 'Bring your pass to each class. We’ll mark off a credit when you arrive.',
		total = 10,
		firstOne = 'class',
		firstMany = 'classes',
		secondOne = '',
		secondMany = '',
		secondCost = 2,
		secondCount = 2,
		question = 'How many of each?',
		price = '£110',
		terms = 'for the pass',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'opening',
		variant_mix = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const whole = (value, low, high, other) => Math.min(high, Math.max(low, Math.round(Number(value)) || other));
	const places = $derived(whole(total, 1, 20, 10));
	const cost = $derived(whole(secondCost, 1, 5, 2));
	const hasClasses = $derived(has(firstOne) || has(firstMany));
	const mixed = $derived(hasClasses && (has(secondOne) || has(secondMany)));
	const most = $derived(mixed ? Math.floor(places / cost) : 0);
	/** The visitor's choice; until they make one, the number the owner starts it on. */
	let picked = $state(null);
	const second = $derived(Math.min(most, Math.max(0, picked ?? Math.round(Number(secondCount)) ?? 0)) || 0);
	const first = $derived(places - second * cost);
	const named = (count, one, many) => `${count} ${count === 1 ? (has(one) ? one : many) : (has(many) ? many : one)}`;
	const choose = $derived(most > 0 && variant_mix !== 'fixed');
	const charges = $derived(has(price) || has(terms));
	const acts = $derived(has(actionLabel) && has(actionLink));
</script>

{#if has(heading) || has(lead) || hasClasses || charges || acts || so_editing}
<section class={['pass', 'so-section', `pass--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['pass__inner', 'so-container', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['pass__intro', so_o?.intro]}>
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pass__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pass__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasClasses}
			<!-- A picture of the line under it, which is what a screen reader hears. -->
			<div class={['pass__marks', so_o?.marks]} style:--pass-places={places} aria-hidden="true">
				{#each { length: first } as _, i (`one-${i}`)}<span class="pass__mark"></span>{/each}
				{#each { length: second } as _, i (`two-${i}`)}<span class="pass__mark pass__mark--long" style:--pass-cost={cost}></span>{/each}
			</div>
			<p class={['pass__tally', places <= 10 && first > 0 && second > 0 && 'pass__tally--under', so_o?.tally]} aria-live="polite" aria-atomic="true">
				{#if first || !second}<span class="pass__count" style:--pass-used={first}>{named(first, firstOne, firstMany)}</span>{/if}
				{#if second}<span class="pass__count" style:--pass-used={second * cost}>{named(second, secondOne, secondMany)}</span>{/if}
			</p>
		{/if}
		{#if choose || charges || acts}
			<div class={['pass__foot', so_o?.foot]}>
				{#if choose}
					<fieldset class="pass__pick">
						<legend data-so-text={so_text?.('question')} class="pass__question">{has(question) ? question : has(secondMany) ? secondMany : secondOne}</legend>
						<div class="pass__choices">
							{#each { length: most + 1 } as _, n (n)}
								<label class="pass__choice">
									<input class="pass__radio" type="radio" name={`${uid}-second`} value={n} aria-label={named(n, secondOne, secondMany)} checked={n === second} onchange={() => (picked = n)} />
									<span class="pass__number">{n}</span>
								</label>
							{/each}
						</div>
					</fieldset>
				{/if}
				{#if charges || acts}
					<div class={['pass__buy', so_o?.buy]}>
						{#if charges}
							<p class="pass__cost">
								{#if has(price)}<span data-so-text={so_text?.('price')} class={['pass__price', so_o?.price]}>{price}</span>{/if}
								{#if has(terms)}<span data-so-text={so_text?.('terms')} class={['pass__terms', so_o?.terms]}>{terms}</span>{/if}
							</p>
						{/if}
						{#if acts}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={so_o?.action}>{actionLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.pass {
		--pass-ink: var(--so-color-brand);
		--pass-on-ink: var(--so-color-on-brand);
		--pass-quiet: var(--so-color-muted);
		align-content: center;
		padding-block: var(--so-space-3xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.pass:where(.pass--tone-opening) {
		--pass-ink: var(--so-color-on-opening, var(--so-color-brand));
		--pass-on-ink: var(--so-color-opening, var(--so-color-on-brand));
		--pass-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.pass:where(.pass--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.pass:where(.pass--tone-inverse) {
		--pass-ink: var(--so-color-on-inverse);
		--pass-on-ink: var(--so-color-inverse);
		--pass-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.pass__inner {
		container-type: inline-size;
		display: grid;
		row-gap: var(--so-space-xl);
	}
	.pass__intro {
		display: grid;
		gap: var(--so-space-sm);
		max-width: 46rem;
	}
	.pass__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.pass__lead {
		max-width: 27em;
		color: var(--pass-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	/* The marks: a round one for a class, a long one over as many places as it uses. Five across on a phone. */
	.pass__marks {
		--pass-limit: 12;
		--pass-across: min(var(--pass-places), 5);
		--pass-gap: var(--so-space-xs);
		container-type: inline-size;
		/* One place's width, so a long mark is as tall as a round one whether or not it has one beside it. */
		--pass-size: calc((100cqi - (var(--pass-across) - 1) * var(--pass-gap)) / var(--pass-across));
		display: grid;
		grid-template-columns: repeat(var(--pass-across), minmax(0, 1fr));
		align-items: center;
		grid-auto-flow: row dense;
		gap: var(--pass-gap);
		width: min(100%, calc(var(--pass-across) * var(--pass-limit) * 1rem + (var(--pass-across) - 1) * var(--pass-gap)));
	}
	.pass__mark {
		aspect-ratio: 1;
		border-radius: var(--so-radius-pill);
		background: var(--pass-ink);
	}
	.pass__mark--long {
		grid-column: span var(--pass-cost, 2);
		height: var(--pass-size);
		aspect-ratio: auto;
		background: transparent;
		box-shadow: inset 0 0 0 clamp(3px, 0.5vw, 6px) var(--pass-ink);
	}
	.pass__tally {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xl);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.pass__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		justify-content: space-between;
		gap: var(--so-space-xl);
	}
	.pass__pick {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.pass__question {
		margin-block-end: var(--so-space-xs);
		padding: 0;
	}
	.pass__choices {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
	}
	.pass__choice {
		position: relative;
		display: grid;
		cursor: pointer;
	}
	.pass__radio {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.pass__number {
		display: grid;
		place-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
		border-radius: var(--so-radius-pill);
		font-weight: var(--so-text-button-weight);
	}
	.pass__number:where(.pass__radio:checked + .pass__number) {
		border-color: var(--pass-ink);
		background: var(--pass-ink);
		color: var(--pass-on-ink);
	}
	.pass__number:where(.pass__radio:focus-visible + .pass__number) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.pass__buy {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-xl);
	}
	.pass__cost {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-sm);
	}
	.pass__price {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: 1;
		font-weight: var(--so-text-h1-weight);
	}
	.pass__terms {
		color: var(--pass-quiet);
	}
	@media (hover: hover) {
		.pass__number:where(.pass__choice:hover .pass__number) {
			border-color: currentColor;
		}
	}
	@media (scripting: none), print {
		.pass__pick {
			display: none;
		}
	}
	@media (forced-colors: active) {
		.pass__number:where(.pass__radio:checked + .pass__number) {
			border: 3px solid Highlight;
			text-decoration: underline;
		}
		.pass__mark {
			background: CanvasText;
		}
		.pass__mark--long {
			background: Canvas;
			border: 3px solid CanvasText;
		}
	}
	@container (min-width: 40rem) {
		.pass__marks {
			--pass-across: min(var(--pass-places), 10);
		}
	}
	@container (min-width: 56rem) {
		.pass__marks {
			--pass-gap: var(--so-space-sm);
		}
		/* Each count starts under its own marks, when it has the room. */
		.pass__tally:where(.pass__tally--under) {
			column-gap: var(--so-space-sm);
		}
		.pass__count:where(.pass__tally--under > *) {
			flex: var(--pass-used) 1 0;
			min-width: fit-content;
			max-width: 100%;
		}
	}
</style>
