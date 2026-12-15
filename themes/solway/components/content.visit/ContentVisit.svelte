<script>
	/**
	 * The first visit, told the way this practice would tell it. Each layout is a different telling of the same stages (a
	 * when, a title, words and a note), never a numbered list:
	 *   phrase: the heading is the start of a sentence, large and still; each title is another way to end it. With the
	 *           heading cleared there is no sentence to end, so the titles stand as large headings of their own.
	 *   sheet: an assessment sheet: each stage beside what the practice does and, marked with a highlighter, what you can do.
	 *   aloud: two accounts at once: the title a plain sentence to read aloud to a child, a bracket joining them, the fuller
	 *          words for an adult beside it.
	 *   mirror: one stage inside a lit mirror, with the ones before and after on its two sides.
	 *   mat: the stages stand along a mat unrolled across the floor; on a phone it runs down the screen.
	 *   questions: the title a question in the largest type, the answer in a narrow column at the far side.
	 * On a phone each keeps its own form. A stage with nothing to show is left out. An empty list keeps the page title.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Your first visit',
		headingLevel = 'h2',
		lead = 'What happens, from asking for a time to going home.',
		steps,
		showLabels = true,
		mirrorStage = 0,
		textLabel = '',
		noteLabel = '',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'secondary',
		variant_tone = 'default',
		variant_layout = 'sheet',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const hasStory = (step) => has(step?.title) || has(step?.description) || has(step?.note);
	const usable = (step) => (showLabels && has(step?.when)) || hasStory(step);
	const shown = $derived((Array.isArray(steps) ? steps : []).filter((step) => so_editing || usable(step)));
	const hasWords = $derived(shown.some((step) => has(step.description)));
	const hasNotes = $derived(shown.some((step) => has(step.note)));
	const key = (step) => String(step?.when ?? '').trim().toLowerCase();
	/** Unless a stage is chosen, the mirror holds the first stage of the second "when" (with one "when", the middle stage). -1 in every other telling. */
	const mirror = $derived.by(() => {
		if (variant_layout !== 'mirror' || !shown.length) return -1;
		if (mirrorStage > 0) return Math.min(shown.length, Math.round(mirrorStage)) - 1;
		const turn = shown.findIndex((step) => key(step) !== key(shown[0]));
		return turn < 1 ? Math.floor(shown.length / 2) : turn;
	});
	/** The stages beside the mirror share its height: as many rows as the longer side has, the shorter side's spread over them. */
	const rows = $derived(Math.max(1, mirror, shown.length - mirror - 1));
	const row = (i) => {
		if (mirror < 0) return undefined;
		if (i === mirror) return `1 / span ${rows}`;
		const [k, count] = i < mirror ? [i, mirror] : [i - mirror - 1, shown.length - mirror - 1];
		const from = Math.floor((k * rows) / count);
		return `${from + 1} / span ${Math.max(1, Math.floor(((k + 1) * rows) / count) - from)}`;
	};
	/** Round the mirror a "when" is said once, over the first stage it names. */
	const opens = (step) => {
		if (variant_layout !== 'mirror' || !hasStory(step)) return true;
		const at = shown.indexOf(step);
		return at < 1 || key(step) !== key(shown[at - 1]);
	};
</script>

{#if shown.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['visit', 'so-section', `visit--tone-${variant_tone}`, `visit--layout-${variant_layout}`, has(heading) && 'visit--stem', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['visit__inner', hasIntro && 'visit__inner--intro', so_o?.container]}>
		{#if hasIntro}
			<div class={['visit__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="visit__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['visit__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['visit__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<!-- role="list": the reset's list-style: none would otherwise cost the list its count in Safari. -->
		{#if shown.length}
			<ol role="list" class={[
				'visit__list',
				hasWords && 'visit__list--words',
				hasNotes && 'visit__list--notes',
				mirror >= 0 && 'visit__list--mirrored',
				mirror === 0 && 'visit__list--first',
				mirror >= 0 && mirror === shown.length - 1 && 'visit__list--last',
				variant_layout !== 'sheet' && so_o?.telling,
				variant_layout === 'mat' && so_o?.mat
			]}>
				{#each steps ?? [] as step (step.id)}
					{#if shown.includes(step)}
						{@const i = shown.indexOf(step)}
						<li class={['visit__stage', i === mirror && 'visit__stage--mirror', mirror >= 0 && i > mirror && 'visit__stage--after', so_o?.stage, so_oi?.[step.id]?.stage, i === mirror && so_o?.mirrorPanel]} style:--stage-row={row(i)}>
							{#if showLabels && has(step.when) && opens(step)}
								<p data-so-text={so_text?.('steps.when', step.id)} class={['visit__when', so_o?.stepWhen, so_oi?.[step.id]?.stepWhen]}>{step.when}</p>
							{/if}
							{#if has(step.title) || so_editing}
								<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', step.id)} class={['visit__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>
							{/if}
							{#if has(step.description)}
								<div class="visit__said">
									{#if showLabels && has(textLabel)}<p data-so-text={so_text?.('textLabel')} class="visit__label">{textLabel}</p>{/if}
									<p data-so-text={so_text?.('steps.description', step.id)} class={['visit__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{step.description}</p>
								</div>
							{/if}
							{#if has(step.note)}
								<div class="visit__yours">
									{#if showLabels && has(noteLabel)}<p data-so-text={so_text?.('noteLabel')} class="visit__label">{noteLabel}</p>{/if}
									<p class={['visit__note', so_o?.stepNote, so_oi?.[step.id]?.stepNote]}><span data-so-text={so_text?.('steps.note', step.id)} class="visit__note-words">{step.note}</span></p>
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if has(actionLabel) && has(actionLink)}
			<div class="visit__close">
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle === 'text' ? 'text' : actionStyle === 'primary' ? 'primary' : 'secondary'} class={['visit__action', so_o?.action]}>{actionLabel}</SoLink>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.visit {
		--visit-ground: var(--so-color-background);
		--visit-quiet: var(--so-color-muted);
		--visit-label: var(--so-color-brand);
		--visit-mark: var(--so-color-opening, var(--so-color-surface-alt));
		--visit-on-mark: var(--so-color-on-opening, var(--so-color-text));
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--visit-ground);
		color: var(--so-color-text);
	}
	.visit:where(.visit--tone-muted) {
		--visit-ground: var(--so-color-surface-alt);
	}
	.visit:where(.visit--tone-opening) {
		--visit-ground: var(--so-color-opening, var(--so-color-surface-alt));
		--visit-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--visit-label: var(--so-color-opening-label, var(--so-color-brand));
		--visit-mark: var(--so-color-background);
		--visit-on-mark: var(--so-color-text);
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.visit:where(.visit--tone-inverse) {
		--visit-ground: var(--so-color-inverse);
		--visit-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--visit-label: var(--so-color-accent);
		color: var(--so-color-on-inverse);
	}
	.visit__inner {
		--visit-split: 5;
		container: visit / inline-size;
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.visit__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.visit__eyebrow {
		color: var(--visit-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.visit__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.visit__lead {
		max-width: 27em;
		color: var(--visit-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.visit__list {
		--visit-roll-scale: 1;
		display: grid;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.visit__stage {
		--visit-bulb-scale: 1;
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.visit__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	.visit__when,
	.visit__label {
		color: var(--visit-label);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.visit__text,
	.visit__note {
		max-width: 27em;
		color: var(--visit-quiet);
	}
	.visit__close {
		display: grid;
		justify-items: start;
	}
	/* Phrase: the sentence's start stands still and large while its endings pass beside it, in the same size and face, so
	   each reads on from it. On a phone it stands over them and the endings step in. */
	.visit__inner:where(.visit--layout-phrase > *) {
		gap: var(--so-space-xl);
	}
	/* In a narrow column a host's large heading size could split a word of an ending: the column caps it. */
	:is(.visit__heading, .visit__title):where(.visit--layout-phrase *) {
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-h1-size), 14cqi);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.visit__title:where(.visit--layout-phrase *) {
		text-wrap: balance;
	}
	.visit__title:where(.visit--layout-phrase.visit--stem *) {
		color: var(--visit-label);
		font-style: italic;
	}
	.visit__list:where(.visit--layout-phrase *) {
		gap: var(--so-space-2xl);
	}
	.visit__list:where(.visit--layout-phrase.visit--stem *) {
		padding-inline-start: var(--so-space-xl);
	}
	.visit__stage:where(.visit--layout-phrase *) {
		gap: var(--so-space-xs);
	}
	:is(.visit__text, .visit__note):where(.visit--layout-phrase *) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.visit__close:where(.visit--layout-phrase.visit--stem *) {
		padding-inline-start: var(--so-space-xl);
	}
	.visit__inner--intro:where(.visit--layout-phrase > *) {
		grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--visit-split) / 12) minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
	}
	:is(.visit__intro, .visit__list, .visit__close):where(.visit--layout-phrase *) {
		grid-column: 1 / -1;
	}
	@container visit (min-width: 60rem) {
		.visit__intro:where(.visit--layout-phrase *) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
			grid-column: 1;
			grid-row: 1;
		}
		.visit__intro:where(.visit--layout-phrase *:has(~ .visit__close)) {
			grid-row: 1 / span 2;
		}
		:is(.visit__list, .visit__close):where(.visit--layout-phrase .visit__inner--intro > *) {
			grid-column: 2;
		}
		/* Beside the heading, each side's cap follows its share of the split: 10cqi on the endings' side at the original
		   split. With no heading beside them, the endings have the whole width. */
		:is(.visit__heading, .visit__title):where(.visit--layout-phrase *) {
			font-size: min(var(--so-text-display-size), 10cqi);
			line-height: var(--so-text-display-line-height);
		}
		.visit__heading:where(.visit--layout-phrase *) {
			font-size: min(var(--so-text-display-size), calc(2cqi * var(--visit-split)));
		}
		.visit__title:where(.visit--layout-phrase .visit__inner--intro *) {
			font-size: min(var(--so-text-display-size), calc(10cqi * (12 - var(--visit-split)) / 7));
		}
		.visit__list:where(.visit--layout-phrase *) {
			gap: var(--so-space-2xl);
			padding: 0;
		}
		.visit__close:where(.visit--layout-phrase *) {
			padding: 0;
		}
	}

	/* Sheet: a stage to a row, its name large; what the practice does, then what you can do, the visitor's own part drawn
	   over with a highlighter so that column can be read on its own. */
	.visit__list:where(.visit--layout-sheet *) {
		gap: 0;
		border-block-start: 2px solid currentColor;
	}
	.visit__stage:where(.visit--layout-sheet *) {
		gap: var(--so-space-xs);
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:is(.visit__title):where(.visit--layout-sheet *) {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
	}
	.visit__yours:where(.visit--layout-sheet *) {
		margin-block-start: var(--so-space-xs);
		padding-inline-start: var(--so-space-md);
	}
	.visit__label:where(.visit--layout-sheet *) {
		margin-block-end: var(--so-space-2xs);
	}
	.visit__note:where(.visit--layout-sheet *) {
		color: var(--visit-on-mark);
		line-height: 1.85;
	}
	.visit__note-words:where(.visit--layout-sheet *) {
		padding: var(--so-space-2xs) var(--so-space-xs);
		margin-inline-start: calc(-1 * var(--so-space-xs));
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
		background: var(--visit-mark);
	}
	@container visit (min-width: 48rem) {
		.visit__stage:where(.visit--layout-sheet *) {
			grid-template-columns: minmax(0, 5fr) var(--visit-words,) var(--visit-notes,);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-xl);
			padding-block: var(--so-space-xl);
		}
		.visit__list--words:where(.visit--layout-sheet *) {
			--visit-words: minmax(0, 4fr);
		}
		.visit__list--notes:where(.visit--layout-sheet *) {
			--visit-notes: minmax(0, 4fr);
		}
		.visit__when:where(.visit--layout-sheet *) {
			grid-column: 1;
			grid-row: 1;
		}
		.visit__title:where(.visit--layout-sheet *) {
			grid-column: 1;
			grid-row: 2;
		}
		:is(.visit__said, .visit__yours):where(.visit--layout-sheet *) {
			grid-row: 1 / -1;
			margin: 0;
			padding: 0;
		}
		.visit__said:where(.visit--layout-sheet *) {
			grid-column: 2;
		}
		.visit__yours:where(.visit--layout-sheet *) {
			grid-column: -2;
		}
		.visit__title:where(.visit--layout-sheet *:first-child) {
			grid-row: 1 / -1;
		}
	}

	/* Aloud: the sentences to read aloud, large, held together by one bracket down their start; the fuller account beside. */
	.visit__list:where(.visit--layout-aloud *) {
		position: relative;
		gap: var(--so-space-2xl);
		padding-block: var(--so-space-xl);
		padding-inline-start: var(--so-space-xl);
	}
	.visit__list:where(.visit--layout-aloud *)::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: var(--so-space-md);
		border: 6px solid var(--visit-mark);
		border-inline-end: 0;
		border-start-start-radius: var(--so-radius-lg);
		border-end-start-radius: var(--so-radius-lg);
	}
	.visit__title:where(.visit--layout-aloud *) {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		text-wrap: balance;
	}
	.visit__note:where(.visit--layout-aloud *) {
		margin-block-start: var(--so-space-xs);
		color: inherit;
		font-weight: var(--so-text-eyebrow-weight);
	}
	@container visit (min-width: 48rem) {
		.visit__stage:where(.visit--layout-aloud :is(.visit__list--words, .visit__list--notes) > *) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-2xl);
		}
		:is(.visit__when, .visit__title):where(.visit--layout-aloud *) {
			grid-column: 1;
		}
		.visit__title:where(.visit--layout-aloud *) {
			grid-row: 2 / 4;
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
		}
		:is(.visit__said, .visit__yours):where(.visit--layout-aloud *) {
			grid-column: 2;
		}
		.visit__said:where(.visit--layout-aloud *) {
			grid-row: 2;
			padding-block-start: var(--so-space-xs);
		}
		.visit__yours:where(.visit--layout-aloud *) {
			grid-row: 3;
		}
	}

	/* Mirror: the one stage that happens in front of it, in the glass, bulbs alight down the frame; what comes before and
	   after stands plainly on each side. */
	.visit__inner:where(:has(> .visit__list--mirrored > :only-child)) {
		max-width: var(--so-container-reading);
	}
	.visit__when:where(.visit--layout-mirror *) {
		margin-block-end: var(--so-space-xs);
	}
	.visit__stage--mirror {
		--bulb: min(7cqi, calc(var(--so-space-lg) * var(--visit-bulb-scale)));
		align-content: center;
		padding: var(--so-space-3xl) calc(var(--bulb) * 2 + var(--so-space-md));
		min-height: 24rem;
		border-radius: var(--so-radius-lg);
		background:
			radial-gradient(circle, var(--so-color-surface) 0 22%, color-mix(in srgb, var(--so-color-opening, var(--so-color-accent)) 60%, transparent) 30%, transparent 62%) left center / calc(var(--bulb) * 2) calc(var(--bulb) * 2) no-repeat space,
			radial-gradient(circle, var(--so-color-surface) 0 22%, color-mix(in srgb, var(--so-color-opening, var(--so-color-accent)) 60%, transparent) 30%, transparent 62%) right center / calc(var(--bulb) * 2) calc(var(--bulb) * 2) no-repeat space,
			linear-gradient(112deg, transparent 0 30%, color-mix(in srgb, var(--so-color-surface) 60%, transparent) 30% 44%, transparent 44% 49%, color-mix(in srgb, var(--so-color-surface) 60%, transparent) 49% 52%, transparent 52%) center / calc(100% - var(--bulb) * 4) calc(100% - var(--bulb) * 1.5) no-repeat,
			linear-gradient(var(--so-color-surface-alt), var(--so-color-surface-alt)) center / calc(100% - var(--bulb) * 4) calc(100% - var(--bulb) * 1.5) no-repeat,
			var(--so-color-inverse);
		box-shadow: var(--so-shadow-lg);
		color: var(--so-color-text);
		--visit-quiet: var(--so-color-text);
		--visit-label: var(--so-color-brand);
	}
	.visit__title:where(.visit__stage--mirror *) {
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		text-wrap: balance;
	}
	@container visit (min-width: 60rem) {
		.visit__list--mirrored {
			--wing: minmax(0, 3fr);
			--glass: minmax(0, 5fr);
			grid-template-columns: var(--wing) var(--glass) var(--wing);
			gap: var(--so-space-xl) var(--so-space-2xl);
			align-items: center;
		}
		.visit__list--first {
			grid-template-columns: var(--glass) var(--wing);
		}
		.visit__list--last {
			grid-template-columns: var(--wing) var(--glass);
		}
		.visit__list--first:where(.visit__list--last) {
			grid-template-columns: var(--glass);
		}
		.visit__stage:where(.visit__list--mirrored > *) {
			grid-column: 1;
			grid-row: var(--stage-row);
		}
		.visit__stage--mirror:where(.visit__list--mirrored > *) {
			grid-column: 2;
		}
		.visit__stage--mirror:where(.visit__list--first > *) {
			grid-column: 1;
		}
		.visit__stage--after:where(.visit__list--mirrored > *) {
			grid-column: -2;
		}
		.visit__stage--mirror {
			min-height: 34rem;
			padding-inline: calc(var(--bulb) * 2 + var(--so-space-xl));
		}
	}

	/* Questions: what the practice will ask you, as large as it will be heard; the answer narrow, across at the far side. */
	.visit__list:where(.visit--layout-questions *) {
		gap: var(--so-space-2xl);
	}
	.visit__title:where(.visit--layout-questions *) {
		max-width: 18ch;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:is(.visit__when, .visit__said, .visit__yours):where(.visit--layout-questions *) {
		margin-inline-start: 20%;
	}
	.visit__when:where(.visit--layout-questions *) {
		order: 1;
		margin-block-start: var(--so-space-xs);
	}
	:is(.visit__said, .visit__yours):where(.visit--layout-questions *) {
		order: 2;
	}
	.visit__note:where(.visit--layout-questions *) {
		color: inherit;
		font-weight: var(--so-text-eyebrow-weight);
	}
	@container visit (min-width: 48rem) {
		.visit__title:where(.visit--layout-questions *) {
			font-size: calc(1.15 * var(--so-text-display-size));
		}
		:is(.visit__when, .visit__said, .visit__yours):where(.visit--layout-questions *) {
			margin-inline-start: 58%;
		}
	}

	/* Mat: unrolled across the floor. The list is the unrolled sheet. Its two ends share the same grain and the roll
	   takes half its diameter beyond the sheet, with the other half reserved inside the padding. */
	:where(.visit--layout-mat) .visit__list {
		--roll: calc(clamp(4rem, 20cqi, 5rem) * var(--visit-roll-scale));
		--radius: calc(var(--roll) / 2);
		--rim: min(calc(var(--roll) * .22), var(--so-container-gutter));
		--grain: 180deg;
		--foam: var(--so-color-brand);
		--light: var(--so-color-on-brand);
		--shade: oklch(from var(--so-color-inverse) calc(l * .48) c h);
		--ribs: repeating-linear-gradient(var(--grain),
			color-mix(in srgb, var(--light) 4%, transparent) 0 1px,
			transparent 1px 3px, color-mix(in srgb, var(--shade) 9%, transparent) 3px 4px);
		--visit-quiet: var(--light);
		--visit-label: var(--light);
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		margin-block-end: var(--radius);
		padding-block: var(--so-space-2xl) calc(var(--roll) + var(--so-space-2xl));
		padding-inline: var(--so-space-xl);
		border-radius: var(--so-radius-sm);
		color: var(--light);
		background: var(--ribs),
			linear-gradient(155deg, color-mix(in srgb, var(--light) 8%, transparent), transparent 75%),
			var(--foam);
		box-shadow: inset 0 1px color-mix(in srgb, var(--light) 32%, transparent),
			0 4px var(--so-color-brand-strong), 0 6px 4px var(--shade), 0 16px 24px -10px var(--shade);
	}
	:where(.visit--layout-mat) .visit__list::before,
	:where(.visit--layout-mat) .visit__list::after {
		content: '';
		position: absolute;
		inset-block-end: calc(-1 * var(--radius));
		inset-inline-end: calc(-1 * var(--rim));
		block-size: var(--roll);
		border-radius: var(--rim) / var(--radius);
		pointer-events: none;
	}
	/* Light falls over the crown, then away to the contact shadow beneath the curl. */
	:where(.visit--layout-mat) .visit__list::before {
		inset-inline-start: calc(-1 * var(--rim));
		background: var(--ribs), linear-gradient(var(--grain),
			var(--so-color-brand-strong), var(--foam) 7%,
			color-mix(in srgb, var(--light) 32%, var(--foam)) 28%,
			var(--foam) 65%, var(--so-color-brand-strong) 83%, var(--shade) 98%);
		box-shadow: 0 4px 6px var(--shade), 0 12px 20px -4px var(--shade);
	}
	/* Two sets of half turns. The lower centre and starting radius shift by half a turn
	   so the arcs join at one edge and advance one layer at the other. */
	:where(.visit--layout-mat) .visit__list::after {
		--edge: color-mix(in srgb, var(--light) 48%, var(--foam));
		inline-size: calc(2 * var(--rim));
		background:
			radial-gradient(ellipse closest-side, var(--shade) 12%, transparent 24%),
			repeating-radial-gradient(ellipse 50% 100% at 50% 100%,
				var(--shade) 0%, var(--foam) 10%, var(--edge) 17%, var(--shade) 20%) top / 100% 50% no-repeat,
			repeating-radial-gradient(ellipse 50% 100% at 45% 0%,
				var(--shade) -10%, var(--foam) 0%, var(--edge) 7%, var(--shade) 10%) bottom / 100% 50% no-repeat,
			var(--shade);
		box-shadow: inset 0 1px 2px var(--edge), inset 0 0 6px var(--shade);
	}
	:where(.visit--layout-mat) .visit__stage {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
		padding-block-end: 0;
		overflow-wrap: anywhere;
		hyphens: auto;
	}
	:where(.visit--layout-mat) .visit__stage:where(:last-child:not(:only-child)) {
		padding-block-start: var(--so-space-xl);
	}
	:where(.visit--layout-mat) .visit__title {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	@container visit (min-width: 54rem) {
		:where(.visit--layout-mat) .visit__list {
			--roll: calc(10cqi * var(--visit-roll-scale));
			--grain: 90deg;
			flex-flow: row wrap;
			align-content: center;
			column-gap: var(--so-space-xl);
			inline-size: calc(100% - var(--radius));
			min-block-size: 29cqi;
			margin-block: var(--rim) 0;
			padding-block: var(--so-space-2xl);
			padding-inline: var(--so-space-2xl) calc(var(--radius) + var(--so-space-2xl));
		}
		:where(.visit--layout-mat) .visit__list::before,
		:where(.visit--layout-mat) .visit__list::after {
			inset-inline: auto calc(-1 * var(--radius));
			inset-block-end: 0;
			inline-size: var(--roll);
			border-radius: var(--radius) / var(--rim);
		}
		:where(.visit--layout-mat) .visit__list::before {
			inset-block-start: calc(-2 * var(--rim));
			block-size: auto;
		}
		:where(.visit--layout-mat) .visit__list::after {
			block-size: calc(2 * var(--rim));
		}
		:where(.visit--layout-mat) .visit__stage {
			flex: 1 1 20%;
		}
		:where(.visit--layout-mat .visit__list:has(> :nth-child(5)):not(:has(> :nth-child(7)))) .visit__stage {
			flex-basis: 26%;
		}
		:where(.visit--layout-mat) .visit__stage:where(:last-child:not(:only-child)) {
			flex-grow: 4;
			padding-block-start: 0;
		}
	}
</style>
