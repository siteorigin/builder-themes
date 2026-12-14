<script>
	/**
	 * An opening that stops: a very large raised hand stands in the middle of the sentence that says what raising it does.
	 * The first half of the sentence is at its one side and the second at the other, with who this is under the first and
	 * the way to ask under the second. The hand is drawn in the theme's colours, so it needs no picture. On a phone the
	 * sentence stands down one side and the hand rises beside it. A few practical facts can stand along the foot, on the
	 * page's own ground, which the sleeve runs into.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		before = 'Raise a hand,',
		after = 'and we stop.',
		headingLevel = 'h1',
		title = 'Dentists in Linden Green',
		lead = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		showIcons = true,
		facts,
		variant_tone = 'opening',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const shown = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label)));
	// Longer words need the full measure. On a phone the hand comes up under the sentence.
	const sentence = $derived(`${before ?? ''} ${after ?? ''}`.trim());
	const long = $derived(sentence.length > 36 || sentence.split(/\s+/).some((word) => word.length > 8));

	/**
	 * Gives the facts' band as much room above them as the section leaves below: its padding, an owner's own too, and
	 * its share of a Minimum Height's spare room. Without scripts, the theme's own padding stands.
	 */
	function centreFacts(list) {
		if (typeof ResizeObserver !== 'function') return;
		const section = list.closest('section');
		let frame = 0;
		const match = () => {
			// On a phone the facts stand in the column, with no band of their own.
			if (getComputedStyle(list).display !== 'flex') return;
			const scale = section.getBoundingClientRect().height / section.offsetHeight || 1;
			// Spare height is shared above and below, so room added above takes some from below: it settles in a few steps.
			for (let step = 0; step < 12; step++) {
				const below = (section.getBoundingClientRect().bottom - list.getBoundingClientRect().bottom) / scale;
				// The clip takes one pixel off the top of the band.
				if (Math.abs(parseFloat(getComputedStyle(list).paddingTop) - 1 - below) < 0.25) break;
				list.style.setProperty('--hand-foot', `${Math.max(0, below)}px`);
			}
		};
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(match);
		};
		// A new padding changes the section's border box, or under a Minimum Height only its content box, where a new row
		// gap or a fact that wraps changes neither: the column holding the facts is what grows.
		const observers = [
			[section, 'border-box'],
			[section, 'content-box'],
			[list.parentElement, 'border-box']
		].map(([element, box]) => {
			const observer = new ResizeObserver(schedule);
			observer.observe(element, { box });
			return observer;
		});
		return () => {
			cancelAnimationFrame(frame);
			observers.forEach((observer) => observer.disconnect());
		};
	}
</script>

{#if has(before) || has(after) || has(title) || has(lead) || shown.length || primary || secondary || so_editing}
<section class={['hand', 'so-section', `hand--tone-${variant_tone}`, long && 'hand--long', shown.length > 0 && 'hand--facts', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['hand__inner', 'so-container', so_o?.container]}>
		{#if has(before) || has(after)}
			<svelte:element this={headingLevel} class={['hand__heading', so_o?.heading]}>
				{#if has(before)}<span data-so-text={so_text?.('before')} class="hand__before">{before}</span>{/if}
				{#if has(after)}<span data-so-text={so_text?.('after')} class="hand__after">{after}</span>{/if}
			</svelte:element>
		{/if}
		<svg class={['hand__drawing', so_o?.drawing]} viewBox="0 0 220 296" fill="none" aria-hidden="true">
			<!-- Four fingers and a thumb, each one round-ended stroke, over the palm and the arm. -->
			<g stroke="currentColor" stroke-linecap="round" stroke-width="33">
				<path d="M69 160 60 64" />
				<path d="M105 155V36" />
				<path d="M141 160 149 56" />
				<path d="M175 178 190 98" />
				<path d="M72 232Q44 214 22 168" />
			</g>
			<path d="M52.500 160H192L186 214Q180 252 154 262V300H82V264Q58 248 55 214Z" fill="currentColor" />
			<!-- The sleeve runs on far past the drawing, so the arm reaches the section's edge whatever space the owner leaves. -->
			<path class="hand__crease" d="M76 196Q112 172 160 186M78 218Q108 204 116 250" stroke-width="4" stroke-linecap="round" />
			<path class="hand__cuff" d="M72 290H164V3000H72Z" />
		</svg>
		{#if has(title) || has(lead)}
			<div class={['hand__who', so_o?.who]}>
				{#if has(title)}<p data-so-text={so_text?.('title')} class={['hand__title', so_o?.title]}>{title}</p>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hand__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<ul role="list" class={['hand__facts', so_o?.facts]} {@attach centreFacts}>
				{#each facts ?? [] as fact (fact.id)}
					{#if shown.includes(fact)}
						<li class={['hand__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
							{#if showIcons && has(fact.icon)}<SoIcon name={fact.icon} class="hand__fact-icon" />{/if}
							<span data-so-text={so_text?.('facts.label', fact.id)}><bdi>{fact.label}</bdi></span>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if primary || secondary}
			<div class={['hand__actions', so_o?.actions]}>
				{#if primary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={so_o?.action}>{primaryLabel}</SoLink>{/if}
				{#if secondary}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={so_o?.secondaryAction}>{secondaryLabel}</SoLink>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.hand {
		--hand-figure: var(--so-color-brand);
		--hand-on-figure: var(--so-color-on-brand);
		container-type: inline-size;
		align-content: center;
		padding-block: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		overflow: clip;
	}
	.hand:where(.hand--tone-opening) {
		--hand-figure: var(--so-color-opening-figure, var(--so-color-brand));
		--hand-on-figure: var(--so-color-on-opening-figure, var(--so-color-on-brand));
	}
	.hand:where(.hand--tone-default) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hand__inner {
		position: relative;
		display: grid;
		/* On a phone the drawing can bleed at the outer edge, never into the words. */
		grid-template-columns: minmax(52%, 1fr) minmax(0, 43cqi);
		grid-template-areas: 'words hand' 'who who' 'actions actions';
		row-gap: var(--so-space-md);
	}
	.hand__inner:where(.hand--facts *) {
		grid-template-areas: 'words hand' 'who who' 'facts facts' 'actions actions';
	}
	.hand__heading {
		z-index: 1;
		grid-area: words;
		display: grid;
		align-content: start;
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h2-size), 13cqi, calc(var(--so-text-display-size) * 2));
		line-height: 1.04;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	:is(.hand__before, .hand__after) {
		overflow-wrap: anywhere;
	}
	.hand__drawing {
		--hand-scale: 1;
		grid-area: hand;
		align-self: end;
		display: block;
		width: calc(57cqi * var(--hand-scale));
		max-width: calc(100% + 18cqi);
		height: auto;
		margin-inline-end: -14cqi;
		overflow: visible;
		color: var(--hand-figure);
	}
	.hand__crease {
		stroke: var(--hand-on-figure);
	}
	.hand__cuff {
		fill: var(--so-color-on-brand);
	}

	/* Below the hand on a phone, on the page's own ground, which the sleeve runs into. */
	.hand__who {
		z-index: 1;
		grid-area: who;
		display: grid;
		gap: var(--so-space-2xs);
	}
	.hand__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.hand__lead {
		max-width: 26em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.hand__facts {
		z-index: 1;
		grid-area: facts;
		display: grid;
		gap: var(--so-space-2xs) var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
		color: var(--so-color-text);
	}
	.hand__fact {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
	}
	:where(.hand__fact) :global(.hand__fact-icon) {
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
		color: var(--so-color-brand);
	}
	.hand__actions {
		z-index: 1;
		grid-area: actions;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	@container (max-width: 767.98px) {
		.hand__inner:where(:has(.hand__who, .hand__facts, .hand__actions))::after {
			content: '';
			position: absolute;
			/* It runs on far past the words, so it reaches the section's foot whatever space the owner leaves. */
			inset: 0 calc(-1 * var(--so-container-gutter)) -100rem;
			grid-area: 2 / 1 / 4 / -1;
			background: var(--so-color-background);
		}
		.hand__inner:where(.hand--facts *)::after {
			grid-row-end: 5;
		}
		.hand__who,
		.hand__actions {
			--so-surface-ink: initial;
			--so-surface-ink-text: initial;
			--so-surface-ink-hover: initial;
			--so-surface-ink-secondary: initial;
			--so-surface-ink-secondary-edge: initial;
			color: var(--so-color-text);
		}
		.hand__who {
			padding-block-start: var(--so-space-md);
		}
		.hand__drawing {
			margin-block-end: calc(-1 * var(--so-space-md));
		}
		.hand__inner:where(.hand--long *) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'words' 'hand' 'who' 'actions';
		}
		.hand__inner:where(.hand--long *)::after {
			grid-area: 3 / 1 / 5 / -1;
		}
		.hand__inner:where(.hand--long.hand--facts *) {
			grid-template-areas: 'words' 'hand' 'who' 'facts' 'actions';
		}
		.hand__inner:where(.hand--long.hand--facts *)::after {
			grid-row-end: 6;
		}
		.hand__heading:where(.hand--long *, :has(> :only-child)) {
			font-size: clamp(var(--so-text-h2-size), 10.5cqi, calc(var(--so-text-display-size) * 1.6));
		}
		.hand__drawing:where(.hand--long *) {
			justify-self: end;
			width: calc(56cqi * var(--hand-scale));
			margin-inline: 0;
		}
	}
	@container (min-width: 768px) {
		.hand__inner {
			/* The words keep their width, and the hand gives way to them. */
			grid-template-columns: minmax(min-content, 1fr) minmax(0, auto) minmax(min-content, 1fr);
			grid-template-areas: 'before hand after' 'who hand actions';
			grid-template-rows: 1fr auto;
			column-gap: min(3cqi, 2.5rem);
		}
		.hand__inner:where(.hand--facts *) {
			grid-template-areas: 'before hand after' 'who hand actions' 'facts facts facts';
			grid-template-rows: 1fr auto auto;
		}
		/* A single heading spans the drawing. Its two phrases share the outer grid’s columns. */
		.hand__heading {
			grid-area: 1 / 1 / 2 / -1;
			grid-template-columns: subgrid;
			align-content: center;
			font-size: clamp(var(--so-text-h2-size), 7.6cqi, calc(var(--so-text-display-size) * 1.67));
		}
		.hand__heading:where(.hand--long *) {
			font-size: clamp(var(--so-text-h2-size), 5cqi, calc(var(--so-text-display-size) * 1.13));
		}
		.hand__before {
			grid-column: 1;
		}
		.hand__after:where(:not(:only-child)) {
			grid-column: 3;
		}
		.hand__drawing {
			align-self: center;
			width: calc(min(38cqi, 31rem) * var(--hand-scale));
			max-width: 100%;
			margin-inline: 0;
		}
		.hand__who,
		.hand__actions {
			align-content: start;
			align-self: end;
		}
		/* With the facts under it, the hand is a little smaller, so both are in view when the page opens. */
		.hand__drawing:where(.hand--facts *) {
			width: calc(min(33cqi, 27rem) * var(--hand-scale));
		}
		/* The facts stand on the page's ground, which runs to both edges and the section's foot: only its top is cut. */
		.hand__facts {
			display: flex;
			flex-wrap: wrap;
			justify-content: center;
			/* As much room as is left below them (centreFacts), and the pixel the clip takes off the top. */
			padding-block-start: calc(var(--hand-foot, var(--so-space-xl)) + 1px);
			background: var(--so-color-background);
			box-shadow: 0 0 0 100rem var(--so-color-background);
			clip-path: inset(1px -100rem -100rem);
		}
	}
</style>
