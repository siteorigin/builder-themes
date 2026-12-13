<script>
	/**
	 * A letter from one person, and a record to keep. The signature belongs to the message even
	 * where the dates and enclosures stand alongside it. A letter alone keeps its reading measure.
	 */
	import { onMount, tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		reference = 'From the practice',
		date = '',
		heading = 'A note after our meeting',
		headingLevel = 'h2',
		greeting = 'Dear Alex,',
		body = [],
		closing = 'With best wishes,',
		portrait = { src: null, alt: '' },
		signName = 'Mira Desai',
		signRole = 'Senior planner',
		linkLabel = '',
		link = null,
		recordLabel = 'What we agreed',
		items,
		numbered = false,
		note = '',
		printLabel = '',
		variant_tone = 'sheet',
		variant_layout = 'beside',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	const linked = (label, destination) => has(label) && (has(destination) || so_editing);
	const person = $derived(has(signName) || has(signRole) || linked(linkLabel, link));
	const signed = $derived(has(closing) || person || has(portrait));
	const message = $derived(has(heading) || has(greeting) || has(body) || signed);
	const head = $derived(has(reference) || has(date));
	const record = $derived((items ?? []).filter((item) =>
		has(item.timing) || has(item.title) || has(item.detail) || linked(item.linkLabel, item.link)
	));
	const numbers = $derived(new Map(record.map((item, index) => [item.id, String(index + 1).padStart(2, '0')])));
	const empty = $derived(!message && !head && !record.length && !has(note));
	const subheading = $derived(`h${Math.min(6, Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0))}`);

	// Only this button asks for an individual copy. A normal print command keeps the whole page.
	let ready = $state(false);
	let printing = $state(false);
	onMount(() => {
		ready = true;
	});
	async function printCopy() {
		printing = true;
		await tick();
		window.print();
	}
</script>

<svelte:window onafterprint={() => (printing = false)} />

<section
	class={['letter', !empty && 'so-section', `letter--tone-${variant_tone}`, `letter--layout-${variant_layout}`, so_o?.root, className]}
	data-tenure-print={printing ? 'letter' : undefined}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['letter__inner', so_o?.container]}>
		{#if head}
			<div class={['letter__head', so_o?.head]}>
				{#if has(reference)}<p data-so-text={so_text?.('reference')} class={['letter__reference', so_o?.reference]}>{reference}</p>{/if}
				{#if has(date)}<p data-so-text={so_text?.('date')} class={['letter__date', so_o?.date]}>{date}</p>{/if}
			</div>
		{/if}
		{#if message}
			<div class={['letter__message', so_o?.message]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['letter__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(greeting)}<p data-so-text={so_text?.('greeting')} class={['letter__greeting', so_o?.greeting]}>{greeting}</p>{/if}
				{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['letter__body', so_o?.body]} />{/if}
				{#if signed}
					<div class={['letter__sign', so_o?.sign]}>
						{#if has(closing)}<p data-so-text={so_text?.('closing')} class={['letter__closing', so_o?.closing]}>{closing}</p>{/if}
						{#if has(portrait) || person}
							<div class="letter__author">
								{#if has(portrait)}
									<div class="letter__clip">
										<SoImage image={portrait} eager={so_eager} sizes="116px" class={['letter__portrait', so_o?.portrait]} />
									</div>
								{/if}
								{#if person}
									<div class="letter__byline">
										{#if has(signName)}<p data-so-text={so_text?.('signName')} class={['letter__name', so_o?.signName]}>{signName}</p>{/if}
										{#if has(signRole)}<p data-so-text={so_text?.('signRole')} class={['letter__role', so_o?.signRole]}>{signRole}</p>{/if}
										{#if linked(linkLabel, link)}
											<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['letter__link', so_o?.link]}>{linkLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if record.length}
			<div class={['letter__record', so_o?.record]}>
				{#if has(recordLabel)}
					<svelte:element this={subheading} data-so-text={so_text?.('recordLabel')} class={['letter__record-label', so_o?.recordLabel]}>{recordLabel}</svelte:element>
				{/if}
				<svelte:element this={numbered ? 'ol' : 'ul'} role="list" class="letter__list">
					{#each items as item (item.id)}
						{#if numbers.has(item.id)}
							<li class={['letter__entry', so_o?.entry, so_oi?.[item.id]?.entry]}>
								{#if numbered}<span class="letter__number" aria-hidden="true">{numbers.get(item.id)}</span>{/if}
								<div>
									{#if has(item.timing)}
										<p data-so-text={so_text?.('items.timing', item.id)} class={['letter__timing', so_o?.timing, so_oi?.[item.id]?.timing]}>{item.timing}</p>
									{/if}
									{#if has(item.title)}
										<p data-so-text={so_text?.('items.title', item.id)} class={['letter__subject', so_o?.subject, so_oi?.[item.id]?.subject]}>{item.title}</p>
									{/if}
									{#if has(item.detail)}
										<p data-so-text={so_text?.('items.detail', item.id)} class={['letter__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>
									{/if}
									{#if linked(item.linkLabel, item.link)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['letter__file', so_o?.file, so_oi?.[item.id]?.file]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							</li>
						{/if}
					{/each}
				</svelte:element>
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['letter__note', so_o?.note]}>{note}</p>{/if}
		{#if ready && has(printLabel)}
				<button class={['letter__print', so_o?.print]} type="button" onclick={printCopy}>
					<span data-so-text={so_text?.('printLabel')}>{printLabel}</span>
				</button>
			{/if}
	</div>
</section>

<style>
	.letter {
		container: letter / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
	}
	.letter:where([hidden]) {
		display: none;
	}
	:where(.letter) {
		--letter-mark: var(--so-color-brand);
		--letter-quiet: var(--so-color-muted);
		--letter-rule: var(--so-color-border);
	}
	:where(.letter--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.letter--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.letter--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.letter--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--letter-mark: var(--so-color-accent);
		--letter-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--letter-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.letter__inner {
		--letter-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		max-width: var(--so-container-reading);
		margin-inline: auto;
		row-gap: var(--so-space-xl);
	}
	.letter__head {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		grid-column: 1 / -1;
		gap: var(--so-space-xs) var(--so-space-lg);
		padding-block-end: var(--so-space-md);
		border-block-end: 1px solid currentColor;
	}
	.letter__reference {
		color: var(--letter-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.letter__date {
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.letter__message, .letter__record, .letter__sign {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
	}
	.letter__heading {
		text-wrap: balance;
		max-width: 17em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.letter__greeting, .letter__name, .letter__record-label, .letter__number {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.letter__greeting:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	:where(.letter__message) :global(.letter__body) {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.letter__sign {
		break-inside: avoid;
		container: signature / inline-size;
	}
	.letter__closing, .letter__detail {
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.letter__author {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
	}
	.letter__clip {
		width: min(28%, 6rem);
		flex: none;
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.letter__clip) :global(.letter__portrait) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: center 30%;
	}
	.letter__timing {
		color: var(--letter-quiet);
		margin-block-end: var(--so-space-xs);
	}
	.letter__role, .letter__note, .letter__timing {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.letter__byline {
		min-width: 0;
	}
	:where(.letter__byline) :global(.letter__link),
	:where(.letter__entry) :global(.letter__file) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-width: 100%;
	}
	@container signature (width < 17rem) {
		.letter__author {
			flex-direction: column;
			align-items: start;
		}
		.letter__clip {
			width: min(42%, 6rem);
		}
	}

	.letter__list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-block-start: 1px solid currentColor;
	}
	.letter__entry {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding-block: var(--so-space-md);
		column-gap: var(--so-space-md);
		border-block-end: 1px solid var(--letter-rule);
		break-inside: avoid;
	}
	.letter__entry:where(:has(.letter__number)) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	.letter__number {
		font-variant-numeric: tabular-nums;
		color: var(--letter-mark);
	}
	.letter__subject {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.letter__detail:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.letter__note {
		max-width: var(--so-container-reading);
		grid-column: 1 / -1;
		white-space: pre-line;
	}

	@container letter (min-width: 56rem) {
		.letter__inner:where(:is(.letter--layout-beside *):has(.letter__message + .letter__record)) {
			--letter-columns: max(2, var(--so-grid-columns));
			--letter-span: round(max(1, min(var(--letter-columns) - 1, var(--letter-columns) * var(--letter-split) / 12)), 1);
			grid-template-columns: repeat(var(--letter-columns), minmax(0, 1fr));
			max-width: var(--so-container-content);
			column-gap: var(--so-grid-gutter);
		}
		:where(.letter__inner:is(.letter--layout-beside *):has(.letter__message + .letter__record)) .letter__message {
			grid-column: 1 / span var(--letter-span);
		}
		:where(.letter--layout-beside .letter__message + *).letter__record {
			grid-column: calc(var(--letter-span) + 1) / -1;
		}
	}

	.letter__print {
		grid-column: 1 / -1;
		justify-self: start;
		max-width: 100%;
		min-height: max(44px, 2.75rem);
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: var(--so-text-button-weight);
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.22em;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	@media (hover: hover) {
		.letter__print:where(:hover) {
			text-decoration-thickness: 2px;
		}
	}
	@media print {
		.letter__print {
			display: none;
		}
		.letter:where([data-tenure-print]) {
			--letter-mark: CanvasText;
			--letter-quiet: CanvasText;
			--letter-rule: color-mix(in srgb, CanvasText 32%, transparent);
			background-color: Canvas;
			color: CanvasText;
			padding: var(--so-space-md) 0;
			container-type: normal;
		}
		:where(.letter[data-tenure-print]) .letter__inner {
			max-width: none;
			row-gap: var(--so-space-md);
		}
		:where(.letter[data-tenure-print]) .letter__head,
		:where(.letter[data-tenure-print]) .letter__entry {
			padding-block: var(--so-space-xs);
		}
		:where(.letter[data-tenure-print]) .letter__heading {
			max-width: none;
			font-size: var(--so-text-h3-size);
		}
		:where(.letter[data-tenure-print]) :is(.letter__message, .letter__record, .letter__sign) {
			row-gap: var(--so-space-xs);
		}
		:where(.letter[data-tenure-print]) :is(.letter__greeting, .letter__timing, .letter__detail) {
			margin-block: 0;
		}
		:where(.letter[data-tenure-print]) :is(.letter__greeting, .letter__name, .letter__record-label, .letter__subject) {
			font-size: var(--so-text-lead-size);
		}
		:where(.letter[data-tenure-print] .letter__message) :global(.letter__body),
		:where(.letter[data-tenure-print]) :is(.letter__detail, .letter__note, .letter__closing) {
			max-width: none;
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		:where(.letter[data-tenure-print] .letter__message) :global(.letter__body > p + p) {
			margin-block-start: var(--so-space-xs);
		}
		:where(.letter[data-tenure-print]) :is(.letter__timing, .letter__subject) {
			display: inline;
			margin-inline-end: var(--so-space-xs);
		}
		:where(.letter[data-tenure-print]) .letter__clip {
			max-width: 4rem;
		}
		:where(.letter[data-tenure-print] .letter__byline) :global(.letter__link),
		:where(.letter[data-tenure-print] .letter__entry) :global(.letter__file) {
			color: CanvasText;
			min-height: auto;
		}
		/* The site sets a display mode on text buttons. Omit local navigation on an individual copy. */
		:where(.letter[data-tenure-print] .letter__name) ~ :global(.letter__link:where([href^='/'], [href^='.'], [href^='#'])) {
			display: none !important;
		}
	}
</style>
