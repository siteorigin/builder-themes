<script>
	/**
	 * A grown-up's hand and a child's, raised from behind the edge where the opening's colour meets the page, each with the
	 * length of its first visit beneath. The hands take the theme's colours, so there is no picture to find. On a phone the
	 * heading comes first and the two hands share the width under it.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'New here? Hands up.',
		headingLevel = 'h1',
		lead = 'Have a look at what happens on a first visit, for you or your child.',
		large = '40 minutes',
		largeText = 'for your first visit',
		small = '20 minutes',
		smallText = 'for a child’s visit',
		note = '',
		primaryLabel = '',
		primaryLink = null,
		variant_tone = 'opening',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(heading) || has(lead) || has(large) || has(largeText) || has(small) || has(smallText) || has(note) || (has(primaryLabel) && has(primaryLink)) || so_editing}
<section class={['hands', 'so-section', `hands--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['hands__inner', 'so-container', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="hands__words">
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['hands__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hands__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="hands__one hands__one--large">
			<svg class={['hands__drawing', so_o?.drawing]} viewBox="0 0 220 296" fill="none" aria-hidden="true">
				<g stroke="currentColor" stroke-linecap="round" stroke-width="33">
					<path d="M69 160 60 64" />
					<path d="M105 155V36" />
					<path d="M141 160 149 56" />
					<path d="M175 178 190 98" />
					<path d="M72 232Q44 214 22 168" />
				</g>
				<path d="M52.5 160H192L186 214Q180 252 154 262V300H82V264Q58 248 55 214Z" fill="currentColor" />
				<path class="hands__crease" d="M76 196Q112 172 160 186M78 218Q108 204 116 250" stroke-width="4" stroke-linecap="round" />
			</svg>
			{#if has(large) || has(largeText)}
				<div class={['hands__label', so_o?.label]}>
					{#if has(large)}<p data-so-text={so_text?.('large')} class="hands__length">{large}</p>{/if}
					{#if has(largeText)}<p data-so-text={so_text?.('largeText')}>{largeText}</p>{/if}
				</div>
			{/if}
		</div>
		<div class="hands__one hands__one--small">
			<svg class={['hands__drawing', so_o?.drawing]} viewBox="0 0 220 296" fill="none" aria-hidden="true">
				<g stroke="currentColor" stroke-linecap="round" stroke-width="33">
					<path d="M69 160 60 64" />
					<path d="M105 155V36" />
					<path d="M141 160 149 56" />
					<path d="M175 178 190 98" />
					<path d="M72 232Q44 214 22 168" />
				</g>
				<path d="M52.5 160H192L186 214Q180 252 154 262V300H82V264Q58 248 55 214Z" fill="currentColor" />
				<path class="hands__crease" d="M76 196Q112 172 160 186M78 218Q108 204 116 250" stroke-width="4" stroke-linecap="round" />
			</svg>
			{#if has(small) || has(smallText)}
				<div class={['hands__label', so_o?.label]}>
					{#if has(small)}<p data-so-text={so_text?.('small')} class="hands__length">{small}</p>{/if}
					{#if has(smallText)}<p data-so-text={so_text?.('smallText')}>{smallText}</p>{/if}
				</div>
			{/if}
		</div>
		{#if (has(primaryLabel) && has(primaryLink)) || has(note)}
			<div class="hands__actions">
				{#if has(primaryLabel) && has(primaryLink)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={so_o?.action}>{primaryLabel}</SoLink>{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hands__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.hands {
		--hands-figure: var(--so-color-brand);
		--hands-on-figure: var(--so-color-on-brand);
		container-type: inline-size;
		align-content: center;
		padding-block: var(--so-space-xl);
		background: var(--so-color-opening, color-mix(in srgb, var(--so-color-brand) 16%, var(--so-color-surface-alt)));
		color: var(--so-color-on-opening, var(--so-color-text));
		overflow: clip;
	}
	.hands:where(.hands--tone-opening) {
		--hands-figure: var(--so-color-opening-figure, var(--so-color-brand));
		--hands-on-figure: var(--so-color-on-opening-figure, var(--so-color-on-brand));
	}
	.hands:where(.hands--tone-default) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hands__inner {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(50%);
		grid-template-rows: auto auto auto auto;
		column-gap: var(--so-space-md);
	}
	/* The page's own ground, which the hands come up from behind. It runs on to the section's foot whatever space the owner leaves. */
	.hands__inner::after {
		content: '';
		position: absolute;
		grid-area: 3 / 1 / 5 / -1;
		inset: 0 -100cqi -100rem;
		background: var(--so-color-background);
	}
	.hands__words {
		grid-area: 1 / 1 / 2 / -1;
		display: grid;
		gap: var(--so-space-sm);
	}
	.hands__heading {
		font-size: clamp(var(--so-text-h1-size), 13.5cqi, calc(var(--so-text-display-size) * 1.7));
		font-family: var(--so-text-display-family);
		line-height: 1.04;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.hands__lead {
		max-width: 27em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.hands__one {
		z-index: 1;
		grid-row: 2 / 4;
		display: grid;
		grid-template-rows: subgrid;
	}
	.hands__drawing {
		align-self: end;
		display: block;
		width: 52cqi;
		max-width: 100%;
		height: auto;
		margin-block-start: var(--so-space-md);
		color: var(--hands-figure);
	}
	.hands__drawing:where(.hands__one--small *) {
		width: 34cqi;
	}
	.hands__crease {
		stroke: var(--hands-on-figure);
	}
	.hands__label {
		padding-block-start: var(--so-space-sm);
		color: var(--so-color-text);
	}
	.hands__length {
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-h2-family);
		font-size: min(var(--so-text-h2-size), 7cqi);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.hands__note {
		max-inline-size: 27em;
	}
	.hands__actions {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		z-index: 1;
		grid-area: 4 / 1 / 5 / -1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block-start: var(--so-space-lg);
		color: var(--so-color-text);
	}
	@container (min-width: 768px) {
		.hands__inner {
			/* Limit each caption’s share so a long duration leaves room for the question. */
			grid-template-columns: minmax(0, 1fr) fit-content(32%) fit-content(23%);
			grid-template-rows: auto auto;
			column-gap: min(4cqi, 3rem);
		}
		.hands__inner::after {
			grid-area: 2 / 1 / 3 / -1;
		}
		.hands__words {
			grid-area: 1 / 1;
			align-self: center;
			padding-block-end: var(--so-space-xl);
		}
		.hands__heading {
			font-size: clamp(var(--so-text-h1-size), 7cqi, calc(var(--so-text-display-size) * 1.6));
		}
		.hands__one {
			grid-row: 1 / 3;
		}
		.hands__one:where(.hands__one--large) {
			grid-column: 2;
		}
		.hands__one:where(.hands__one--small) {
			grid-column: 3;
		}
		.hands__drawing {
			width: min(29cqi, 25rem);
			margin-block-start: 0;
		}
		.hands__drawing:where(.hands__one--small *) {
			width: min(16cqi, 14rem);
		}
		.hands__actions {
			grid-area: 2 / 1;
			align-content: start;
			padding-block-start: var(--so-space-md);
		}
	}
</style>
