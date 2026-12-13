<script>
	/**
	 * Hours on a clock: what something is, when it is, and a large clock with those hours shaded. The start and the end
	 * are read from the words of `hours` ("One Saturday morning a month, 09:30 to 13:30"), in the twenty-four hour clock
	 * or with am and pm, and the hands stand at the start. With no two times in the words, or more than twelve hours
	 * between them, a clock face could not show them, so there is none. The clock is decoration: the words say it all.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Saturday morning host',
		headingLevel = 'h1',
		hours = 'One Saturday morning a month, 09:30 to 13:30',
		showClock = true,
		lead = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'opening',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const TIME = String.raw`(\d{1,2})(?:[:.](\d{2}))?(?:\s*([ap])\.?m\.?)?`;
	const SPAN = new RegExp(String.raw`(?<![\d:.])${TIME}\s*(?:to|until|till|إلى|تا|-|–|—)\s*${TIME}(?![\d:])`, 'i');
	/** The start and the length of the hours in `text`, in minutes, or nothing a clock face can show. */
	const span = (text) => {
		// Keep the written hours intact and read Arabic-Indic and Persian digits on the face too.
		const digits = String(text ?? '').replace(/[٠-٩۰-۹]/g, (n) => String(n.charCodeAt(0) % 16));
		const found = SPAN.exec(digits);
		if (!found) return null;
		const [, h1, m1, half1, h2, m2, half2] = found;
		const valid = (h, m, half) => {
			const hour = Number(h);
			const minute = Number(m ?? 0);
			if (minute > 59) return false;
			if (half) return hour >= 1 && hour <= 12;
			return hour < 24 || (hour === 24 && minute === 0);
		};
		if (!(m1 || half1 || m2 || half2) || !valid(h1, m1, half1) || !valid(h2, m2, half2)) return null;
		const at = (h, m, half) => ((half ? (Number(h) % 12) + (half.toLowerCase() === 'p' ? 12 : 0) : Number(h)) % 24) * 60 + Number(m ?? 0);
		let end = at(h2, m2, half2);
		let start = at(h1, m1, half1 ?? (Number(h1) <= 12 ? half2 : undefined));
		// "11:30 to 1:30 pm" starts in the morning: the half of the day was only said once.
		if (!half1 && half2 && Number(h1) <= 12 && start > end) start -= 720;
		// Likewise, “6 pm to 9” ends in the evening.
		if (half1 && !half2 && Number(h2) <= 12 && (end - start + 1440) % 1440 > 720) end += 720;
		const length = (end - start + 1440) % 1440;
		return length > 0 && length <= 720 ? { start: (start + 1440) % 1440, length } : null;
	};
	const shift = $derived(showClock ? span(hours) : null);
	// A range separated by a dash keeps its start before its end on a right-to-left page.
	const RANGE = /(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})/u;
	const point = (degrees, radius) => `${(200 + radius * Math.sin((degrees * Math.PI) / 180)).toFixed(1)} ${(200 - radius * Math.cos((degrees * Math.PI) / 180)).toFixed(1)}`;
	const from = $derived(shift ? shift.start / 2 : 0);
	const to = $derived(shift ? from + shift.length / 2 : 0);

	const action = $derived(has(actionLabel) && has(actionLink));
	const words = $derived(has(eyebrow) || has(heading) || has(hours) || has(lead) || action);
	const shown = $derived(words || !!so_editing);
</script>

{#if shown}
<section
	class={['clock', 'so-section', `clock--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['clock__inner', so_o?.container]}>
		<div class={['clock__words', so_o?.words]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['clock__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['clock__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
			{#if has(hours)}
				<p data-so-text={so_text?.('hours')} class={['clock__hours', so_o?.hours]}>
					{#each hours.split(RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}
				</p>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['clock__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if action}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['clock__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
		</div>
		{#if shift}
			<div class={['clock__side', so_o?.clockColumn]} aria-hidden="true">
				<div class={['clock__face', so_o?.clock]}>
					<svg class="clock__drawing" viewBox="0 0 400 400">
						{#if shift.length === 720}<circle class="clock__shift" cx="200" cy="200" r="182" />{:else}<path class="clock__shift" d="M200 200L{point(from, 182)}A182 182 0 {to - from > 180 ? 1 : 0} 1 {point(to, 182)}Z" />{/if}
						{#each Array(12).keys() as hour (hour)}{#if hour % 3}<path class="clock__tick" d="M{point(hour * 30, 170)}L{point(hour * 30, 156)}" />{/if}{/each}
						<path class="clock__hand clock__hand--hour" d="M{point(from + 180, 18)}L{point(from, 76)}" />
						<path class="clock__hand" d="M{point(shift.start * 6 + 180, 24)}L{point(shift.start * 6, 114)}" />
						<circle class="clock__pin" cx="200" cy="200" r="13" />
					</svg>
					{#each ['12', '3', '6', '9'] as hour, n (hour)}<span class={['clock__numeral', `clock__numeral--${n}`]}>{hour}</span>{/each}
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.clock {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-lg) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.clock:where(.clock--tone-page) {
		padding-block: var(--so-space-2xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.clock:where(.clock--tone-muted) {
		padding-block: var(--so-space-section);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	/* --clock-heading-share: how many of twelve columns the words take beside the clock. */
	.clock__inner {
		--clock-heading-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.clock__words {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.clock__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.clock__heading {
		max-width: 100%;
		font-family: var(--so-text-display-family);
		font-size: min(12.5cqi, 1.3 * var(--so-text-display-size));
		line-height: 1.02;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.clock__heading:where(:is(.clock--tone-page, .clock--tone-muted) *) {
		font-size: min(12.5cqi, var(--so-text-display-size));
	}
	.clock__hours {
		max-width: min(100%, 22em);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: tabular-nums;
		text-wrap: balance;
	}
	.clock__lead {
		max-width: min(100%, 30em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	/* On the page's opening the button takes that ground's own colours. */
	:where(.clock--tone-opening .clock__words) :global(.clock__action) {
		--so-btn-bg: var(--so-color-board-action, var(--so-color-brand));
		--so-btn-fg: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-btn-bg-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
	}
	:where(.clock--tone-opening .clock__words) :global(.clock__action:where(:focus-visible)) {
		outline-color: var(--so-color-on-opening, var(--so-color-text));
	}

	.clock__side {
		min-width: 0;
	}
	/* The face: white with a thick dark rim, and the hours in the highlight. A clock runs the same way in every language. */
	.clock__face {
		direction: ltr;
		container-type: inline-size;
		position: relative;
		aspect-ratio: 1;
		max-width: 32rem;
		margin-inline: auto;
		border-radius: var(--so-radius-pill);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.clock__drawing {
		display: block;
		width: 100%;
		height: auto;
		border: clamp(0.75rem, 1.4vw, 1.125rem) solid var(--so-color-inverse);
		border-radius: var(--so-radius-pill);
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
	}
	.clock__shift {
		fill: var(--so-color-accent);
		stroke: none;
	}
	.clock__tick {
		stroke-width: 5;
	}
	.clock__hand {
		stroke: var(--so-color-brand);
		stroke-width: 11;
	}
	.clock__hand--hour {
		stroke-width: 17;
	}
	.clock__pin {
		fill: var(--so-color-brand);
		stroke: none;
	}
	.clock__numeral {
		position: absolute;
		translate: -50% -50%;
		font-family: var(--so-text-h2-family);
		font-size: min(var(--so-text-h2-size), 10cqi);
		line-height: 1;
		font-weight: var(--so-text-h2-weight);
	}
	.clock__numeral--0 { inset-block-start: 14%; inset-inline-start: 50%; }
	.clock__numeral--1 { inset-block-start: 50%; inset-inline-start: 87%; }
	.clock__numeral--2 { inset-block-start: 86%; inset-inline-start: 50%; }
	.clock__numeral--3 { inset-block-start: 50%; inset-inline-start: 13%; }

	@media (min-width: 768px) {
		.clock__inner {
			flex-direction: row;
			align-items: center;
		}
		.clock__words {
			flex: var(--clock-heading-share) 1 0;
		}
		.clock__side {
			flex: calc(12 - var(--clock-heading-share)) 1 0;
		}
	}
</style>
