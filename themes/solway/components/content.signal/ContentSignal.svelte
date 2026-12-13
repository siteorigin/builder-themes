<script>
	/**
	 * The raised hand: the one signal someone can give at any time, drawn as large as the sentence that explains it. The
	 * hand comes up from the section's own lower edge, in the theme's colours, and is part of the section, so it needs no
	 * picture. On a phone it rises under the words, at the far side.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Raise a hand, and we stop.',
		headingLevel = 'h2',
		text = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'opening',
		variant_side = 'end',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const acts = $derived(has(actionLabel) && has(actionLink));
</script>

{#if has(heading) || has(text) || acts || so_editing}
<section class={['signal', 'so-section', `signal--tone-${variant_tone}`, `signal--side-${variant_side}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['signal__inner', 'so-container', so_o?.container]}>
		<div class={['signal__words', so_o?.words]}>
			{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['signal__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['signal__text', so_o?.text]}>{text}</p>{/if}
			{#if acts}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={so_o?.action}>{actionLabel}</SoLink>{/if}
		</div>
		<svg class={['signal__hand', so_o?.hand]} viewBox="0 0 220 296" fill="none" aria-hidden="true">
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
			<path class="signal__crease" d="M76 196Q112 172 160 186M78 218Q108 204 116 250" stroke-width="4" stroke-linecap="round" />
			<path class="signal__cuff" d="M72 290H164V3000H72Z" />
		</svg>
	</div>
</section>
{/if}

<style>
	.signal {
		--signal-figure: var(--so-color-brand);
		--signal-on-figure: var(--so-color-on-brand);
		padding-block: var(--so-space-2xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow: clip;
	}
	.signal:where(.signal--tone-opening) {
		--signal-figure: var(--so-color-opening-figure, var(--so-color-brand));
		--signal-on-figure: var(--so-color-on-opening-figure, var(--so-color-on-brand));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.signal:where(.signal--tone-inverse) {
		--signal-figure: var(--so-color-on-inverse);
		--signal-on-figure: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.signal:where(.signal--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.signal__inner {
		container-type: inline-size;
		display: grid;
		gap: var(--so-space-lg);
	}
	.signal__words {
		display: grid;
		align-content: center;
		justify-items: start;
		gap: var(--so-space-md);
		min-width: 0;
		max-width: 44rem;
	}
	.signal__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.signal__text {
		max-width: 27em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.signal__hand {
		pointer-events: none;
		display: block;
		justify-self: end;
		width: 100%;
		max-width: 9rem;
		height: auto;
		overflow: visible;
		color: var(--signal-figure);
	}
	.signal__crease {
		stroke: var(--signal-on-figure);
	}
	.signal__cuff {
		fill: var(--so-color-on-brand);
	}
	.signal__cuff:where(.signal--tone-inverse *) {
		fill: var(--so-color-accent);
	}
	.signal__hand:where(.signal--side-start *) {
		justify-self: start;
	}
	.signal__hand:where(.signal--side-start :dir(ltr), .signal--side-end :dir(rtl)) {
		scale: -1 1;
	}
	@container (min-width: 40rem) {
		.signal__words {
			grid-column: 1;
			grid-row: 1;
		}
		.signal__words:where(.signal--side-start *) {
			grid-column: 2;
		}
		.signal__hand {
			grid-column: 2;
			grid-row: 1;
			align-self: center;
			width: min(30cqi, 15rem);
			max-width: 15rem;
		}
		.signal__hand:where(.signal--side-start *) {
			grid-column: 1;
		}
	}
</style>
