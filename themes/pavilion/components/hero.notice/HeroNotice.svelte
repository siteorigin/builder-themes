<script>
	/**
	 * Notice: an event's opening, set as the poster by the door. A calendar leaf hangs from the top of the page with the
	 * day as large as it goes, the title and the place stand beside it on the brand colour, and the picture runs across the
	 * foot, half on the poster and half on the page under it.
	 *
	 * The date is one written out with its time, as an entry's date field gives it in the site's language ("December 17,
	 * 2026 at 6:30 PM"). The day leads when the words hold exactly one; a date written in figures alone is shown whole.
	 * On a phone the leaf is the full width, the day beside its month and time, and the title follows it.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		backLabel = '',
		backLink = null,
		eyebrow = '',
		heading = 'Bring a dish to the shared supper',
		headingLevel = 'h1',
		dateStyle = 'calendar',
		date = 'March 18, 2027 at 6:30 PM',
		ends = '',
		place = 'Main hall',
		past = false,
		pastLabel = 'This event has taken place',
		image = null,
		variant_tone = 'brand',
		so_text,
		so_editing,
		so_eager = false,
		so_px = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A time of day, with the words or letters that say which half of the day it is on either side of it. Hours and minutes
	 * may be parted by a full stop, but three numbers in a row parted by stops are a date, never a time.
	 */
	const CLOCK = /(?:(?:오전|오후|上午|下午|午前|午後)\s*)?(?<![\p{Nd}.])\p{Nd}{1,2}(?::|\.| ?h ?)\p{Nd}{2}(?!\p{Nd}|\.\p{Nd})(?:\s*(?:[AaPp]\.?\s?[Mm](?:\.|\b)|[صم](?=[\s,،]|$)|[πμ]\.\s?μ\.|(?:SA|CH)\b))?/u;
	/** Words that only join a date to its time, left hanging at either end of the date once the time is taken out. */
	const JOINING = /^(?:[\s,.،]|(?:at|um|à|às|a las|alle ore|alle|στις|στη|בשעה|pukul|om|kl\.?|klo|kell|o|ob|в|у|о|de|v|lúc|في)(?=[\s,]))+|(?:[\s,،]|\s(?:at|um|à|às|a las|alle ore|alle|στις|στη|בשעה|pukul|om|kl\.?|klo|kell|o|ob|в|у|о|v|lúc|في))+$/giu;
	/** A date and time written out as one, in its parts: the day's figures, the rest of the date, and the time of day. */
	const parts = (text) => {
		const words = String(text ?? '').trim();
		const time = CLOCK.exec(words)?.[0] ?? '';
		// A time range belongs together, whether or not a separate end field was supplied.
		if (time && CLOCK.test(words.replace(time, ''))) return { day: '', rest: words, time: '' };
		const whole = words.replace(time, '').replace(JOINING, '').trim();
		const days = whole.match(/(?<!\p{Nd})\p{Nd}{1,2}(?!\p{Nd})/gu) ?? [];
		if (days.length !== 1 || !/\p{L}/u.test(whole)) return { day: '', rest: whole, time };
		const rest = whole.replace(/(?<!\p{Nd})\p{Nd}{1,2}(?!\p{Nd})(?:st|nd|rd|th|\.|º)?/u, '').replace(/\s*,\s*/g, ' ').replace(JOINING, '').replace(/\s+/g, ' ').trim();
		return { day: days[0], rest, time };
	};
	const start = $derived(parts(date));
	const end = $derived(parts(ends));
	/** An end on the same day is its time alone; on another day, its whole date too. */
	const until = $derived(!has(ends) ? '' : end.day === start.day && end.rest === start.rest && has(end.time) ? end.time : String(ends).trim());
	/** Two times in figures alone read from the start time whichever way the page runs; with words, as the language has it. */
	const figures = $derived(!/\p{L}/u.test(start.time + until));
	const pictured = $derived(!!image?.src);
	const hasLeaf = $derived(has(date) || has(ends) || (past && has(pastLabel)));
	const hasBack = $derived(has(backLabel) && has(backLink));
	const hasTitle = $derived(has(eyebrow) || has(heading) || has(place));
	const hasCopy = $derived(hasBack || hasTitle);
	const shown = $derived(hasCopy || hasLeaf || pictured || !!so_editing);
</script>

{#if shown}
<section
	class={['hero', 'notice', 'so-section', `notice--tone-${variant_tone}`, pictured && 'notice--pictured', past && 'notice--past', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['notice__sheet', so_o?.container]}>
		{#if hasCopy || hasLeaf || so_editing}
			<div class={['notice__opening', so_o?.opening]}>
				{#if hasCopy || so_editing}
					<div class={['notice__words', so_o?.words]}>
						{#if hasBack}
							<SoLink data-so-text={so_text?.('backLabel')} link={backLink} appearance="plain" class={['notice__back', so_o?.back]}>{backLabel}</SoLink>
						{/if}
						{#if hasTitle}
							<div class="notice__title">
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['notice__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
								{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['notice__heading', String(heading).length > 34 && 'notice__heading--long', so_o?.heading]}>{heading}</svelte:element>{/if}
								{#if has(place)}<p data-so-text={so_text?.('place')} class={['notice__place', so_o?.place]}>{place}</p>{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if hasLeaf || pictured}
					<div class={['notice__side', !hasLeaf && 'notice__side--clear']}>
						{#if hasLeaf}
							<div class={['notice__leaf', so_o?.leaf]}>
								{#if so_editing || dateStyle === 'written'}
									{#if has(date)}<p class={['notice__date', so_o?.date]}><span data-so-text={so_text?.('date')} class={['notice__rest', 'notice__rest--whole']}>{date}</span></p>{/if}
									{#if has(ends)}<p data-so-text={so_text?.('ends')} class={['notice__time', so_o?.time]}>{ends}</p>{/if}
								{:else}
									{#if has(start.day) || has(start.rest)}
										<p class={['notice__date', so_o?.date]}>
											{#if start.day}<span class="notice__day">{start.day}</span>{' '}{/if}<span class={['notice__rest', !start.day && 'notice__rest--whole']}>{start.rest}</span>
										</p>
									{/if}
									{#if has(start.time) || has(until)}
										<p class={['notice__time', so_o?.time]}>
											{#if has(start.time) && has(until)}{#if figures}<bdo dir="ltr">{start.time} – {until}</bdo>{:else}<bdi>{start.time}</bdi> – <bdi>{until}</bdi>{/if}{:else}{start.time || until}{/if}
										</p>
									{/if}
								{/if}
								{#if past && has(pastLabel)}<p data-so-text={so_text?.('pastLabel')} class={['notice__past', so_o?.past]}>{pastLabel}</p>{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if pictured}
			<figure class={['notice__figure', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 1240px) 1190px, 100vw" frame={so_px?.media} class={['notice__media', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The poster's colour, and under a picture the page's own ground for the picture's foot to stand on. */
	.notice {
		align-content: center;
		overflow-wrap: anywhere;
		--notice-ground: var(--so-color-brand);
		--notice-foot: 0px;
		--notice-picture-reveal: 100;
		padding-inline: var(--so-container-gutter);
		padding-block-end: var(--so-space-2xl);
		background: var(--notice-ground);
		color: var(--so-color-on-brand);
	}
	.notice:where(.notice--pictured) {
		--notice-foot: calc(clamp(4rem, 12vw, 10rem) * var(--notice-picture-reveal) / 100);
		padding-block-end: 0;
		background: linear-gradient(to top, var(--so-color-background) var(--notice-foot), var(--notice-ground) var(--notice-foot));
	}
	.notice:where(.notice--tone-inverse) {
		--notice-ground: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.notice:where(.notice--tone-page) {
		--notice-ground: var(--so-color-background);
		color: var(--so-color-text);
	}
	.notice:where(.notice--tone-muted) {
		--notice-ground: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.notice__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The leaf and the words, one over the other on a phone and side by side from tablet. The poster's gap is theirs too. */
	.notice__opening {
		--notice-leaf-share: 4;
		display: flex;
		flex-direction: column;
		gap: inherit;
		min-width: 0;
	}
	/* The leaf's column. With no date over a picture, the column stays clear from tablet. */
	.notice__side {
		order: -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.notice__side:where(.notice__side--clear) {
		display: none;
	}

	/* The leaf hangs from the top of the page: square where it is torn off, round at its foot. */
	.notice__leaf {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-md) var(--so-space-lg) var(--so-space-lg);
		border-radius: 0 0 var(--so-radius-board, var(--so-radius-lg)) var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	.notice__date {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--so-space-md);
	}
	.notice__day {
		flex: none;
		white-space: nowrap;
		font-family: var(--so-text-date-family, var(--so-text-display-family));
		/* design-lint-allow literal-font-size: two figures stay inside the leaf at any text size, so they are held to the page's width */
		font-size: min(calc(2.9 * var(--so-text-display-size)), 34vw, 72cqi);
		line-height: 0.9;
		font-weight: var(--so-text-display-weight);
		font-variant-numeric: lining-nums;
		letter-spacing: var(--so-text-display-tracking);
	}
	.notice__rest {
		font-family: var(--so-text-h2-family);
		/* A month's name stays whole in a narrow leaf, so it is held to the leaf's width */
		font-size: min(var(--so-text-h2-size), 20cqi);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		/* Give ordinary month names a full line before wrapping a very long word. */
		flex: 1 1 min-content;
		max-width: min(100%, 6em);
		overflow-wrap: break-word;
	}
	.notice__rest:where(.notice__rest--whole) {
		max-width: 100%;
		overflow-wrap: anywhere;
		font-size: min(var(--so-text-display-size), 17cqi);
	}
	.notice__time {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	.notice__past {
		font-weight: var(--so-text-eyebrow-weight);
	}

	.notice__words {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	:where(.notice__words) :global(.notice__back) {
		display: inline-block;
		align-content: center;
		align-self: start;
		margin-block-end: auto;
		min-width: min(100%, 44px);
		max-width: 100%;
		min-height: 44px;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* A box of its own, so the hover underline stays on the words. */
	:where(.notice__words) :global(.notice__back)::before {
		display: inline-block;
		margin-inline-end: var(--so-space-xs);
		content: '←';
		content: '←' / '';
	}
	:where(.notice__words) :global(.notice__back:where(:dir(rtl)))::before {
		content: '→';
		content: '→' / '';
	}
	:where(.notice__words) :global(.notice__back:where(:focus-visible)) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		:where(.notice__words) :global(.notice__back:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.notice__words:where(:first-child:last-child, :has(+ .notice__side--clear)) {
		padding-block-start: var(--so-space-lg);
	}
	.notice__title {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.notice__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.notice__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(1.15 * var(--so-text-display-size));
		line-height: 1.02;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.notice__heading:where(.notice__heading--long) {
		font-size: var(--so-text-display-size);
	}
	.notice__place {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.notice__figure {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		aspect-ratio: 4 / 3;
		margin: 0;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	:where(.notice__figure) :global(.notice__media) {
		contain: size;
		min-width: 0;
		min-height: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	@media (min-width: 768px) {
		.notice__sheet {
			gap: var(--so-space-xl) var(--so-space-2xl);
		}
		.notice__opening {
			flex-direction: row;
		}
		.notice__side {
			flex: var(--notice-leaf-share) 1 0;
		}
		.notice__side:where(.notice__side--clear) {
			display: block;
		}
		.notice__leaf {
			justify-content: flex-end;
			min-height: clamp(20rem, 32vw, 27rem);
		}
		.notice__date {
			flex-flow: column nowrap;
			align-items: start;
			gap: var(--so-space-xs);
		}
		.notice__day {
			/* design-lint-allow literal-font-size: two figures stay inside the leaf at any text size, so they are held to the page's width */
			font-size: min(calc(2.9 * var(--so-text-display-size)), 19.5vw, 80cqi);
		}
		.notice__rest {
			flex: none;
			max-width: 100%;
		}
		.notice__words {
			/* A hair of width of its own, so that a third of the row never rounds up to the next. */
			flex: calc(12 - var(--notice-leaf-share)) 1 0.02px;
			justify-content: flex-end;
			padding-block: var(--so-space-lg) 0;
		}
		.notice__figure {
			aspect-ratio: 5 / 2;
		}
	}
	@media (min-width: 1024px) {
		.notice__day {
			/* design-lint-allow literal-font-size: two figures stay inside the leaf at any text size, so they are held to the page's width */
			font-size: min(calc(3.4 * var(--so-text-display-size)), 19.5vw, 80cqi);
		}
		.notice__heading {
			font-size: calc(1.4 * var(--so-text-display-size));
		}
		.notice__heading:where(.notice__heading--long) {
			font-size: calc(1.1 * var(--so-text-display-size));
		}
	}
</style>
