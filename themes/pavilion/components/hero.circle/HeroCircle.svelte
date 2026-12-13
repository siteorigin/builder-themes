<script>
	/** An invitation seen from above. The furniture belongs to the edges, leaving the middle as tall as the words need. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		backLabel = '',
		backLink = null,
		heading = 'Conversation circle',
		headingLevel = 'h1',
		schedule = 'First and third Mondays, 7:30 pm to 9:00 pm',
		place = 'The quiet room at Millbrook Community Hall',
		arrangement = 'circle',
		actionLabel = '',
		actionLink = null,
		invitation = 'Come along any time. You’re welcome to listen first.',
		image = { src: null, alt: '' },
		variant_tone = 'page',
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

	const back = $derived(has(backLabel) && has(backLink));
	const ask = $derived(has(actionLabel) && has(actionLink));
	const meeting = $derived(has(heading) || has(schedule) || has(place));
	const pictured = $derived(!!image?.src);
</script>

<!-- The back rail, its two tenons and the scooped front of a wooden seat. Each chair faces down before turning. -->
{#snippet chair(x, y, angle, size = 1)}
	<g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
		<path class="circle__wood" d="M-32-28l8-2 4 22-8 1ZM23-30l8 3-3 21-8-1Z"/>
		<path d="M-34-12Q-32-22-20-21Q5-25 25-20Q33-19 34-10L38 26Q39 40 27 39Q1 35-26 39Q-39 40-38 26Z"/>
		<path class="circle__wood" d="M-38 26Q-38 34-27 33Q2 29 27 33Q38 34 38 25Q40 42 26 41Q0 37-27 41Q-40 42-38 26Z"/>
		<path d="M-44-27C-42-47 38-49 44-28Q45-18 36-20Q0-36-36-19Q-45-17-44-27Z"/>
		<path class="circle__grain" d="M-33-30Q-8-40 17-35M-25 3l-1 15M-19 12v6"/>
	</g>
{/snippet}

{#snippet cup(x, y, angle)}
	<g transform={`translate(${x} ${y}) rotate(${angle})`}>
		<path class="circle__china" d="M18-10C47-18 46 16 18 10L19 4C37 9 37-9 18-4Z"/>
		<circle class="circle__china" r="24"/>
		<circle class="circle__wood" r="18"/>
		<path class="circle__glint" d="M-12-3q2-7 10-9"/>
	</g>
{/snippet}

<!-- A teapot from above: handle, spout, lid and knob. Two cups alone side by side look back at you. -->
{#snippet pot(x, y, angle)}
	<g transform={`translate(${x} ${y}) rotate(${angle})`}>
		<path d="M-30-16C-72-20-72 20-30 16V7C-54 9-54-9-30-7Z"/>
		<path d="M28-15Q46-12 58-7V5Q46 10 28 14Z"/>
		<circle r="36"/>
		<circle class="circle__grain" r="21"/>
		<circle class="circle__wood" r="7"/>
	</g>
{/snippet}

{#snippet setting(x, y, angle, size = 1)}
	<g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
		<circle class="circle__china" r="36"/>
		<circle class="circle__rim" r="27"/>
		<path class="circle__rim" d="M-44-30v13q0 8-6 8t-6-8v-13m6 0v59M49 30V-30Q40-24 41 3L49 4"/>
	</g>
{/snippet}

{#snippet loaf(x, y, angle)}
	<g transform={`translate(${x} ${y}) rotate(${angle})`}>
		<path d="M-60 5C-54-33 55-37 61-3C69 35-67 39-60 5Z"/>
		<path class="circle__glint" d="M-34-11q12 3 17 16M-9-16Q4-10 8 2M17-17q10 4 15 15"/>
	</g>
{/snippet}

{#snippet blocks(x, y, angle)}
	<g transform={`translate(${x} ${y}) rotate(${angle})`}>
		<path d="M-42 31v-39h84v39H21C21 1-20 1-20 31ZM-31-12 0-44 32-12Z"/>
		<path class="circle__wood" d="M-42 31v6h22v-6m41 0v6h21v-6M-31-12h63l-5-5h-53Z"/>
		<circle class="circle__china" cy="-23" r="5"/>
	</g>
{/snippet}

{#snippet book(x, y, angle)}
	<g transform={`translate(${x} ${y}) rotate(${angle})`}>
		<path d="M-54-32H54v70H-54Z"/>
		<path class="circle__china" d="M-49-37Q-18-42 0-30Q19-44 49-38V29Q20 23 0 34Q-20 23-49 28Z"/>
		<path class="circle__rim" d="M0-29v61M14-14h24M14-4h15M14 6h20"/>
		<path d="M-41 12l15-22 9 12 7-6v16Z"/>
		<circle cx="-16" cy="-19" r="6"/>
	</g>
{/snippet}

{#snippet ball(x, y)}
	<g transform={`translate(${x} ${y})`}>
		<circle r="35"/>
		<path class="circle__china" d="M-32-14Q-6-3 6-34Q6-1 34 7Q10 7 1 35Q5 8-32-14Z"/>
		<circle class="circle__wood" cx="3" cy="1" r="7"/>
	</g>
{/snippet}

{#snippet drawing()}
	<!-- Separate strips preserve the scale and tilt of the drawings even when a translated title adds several lines. -->
	<div class="circle__drawing" aria-hidden="true">
		<svg class="circle__top" viewBox="0 0 1000 190">
			{#if arrangement === 'circle'}
				{@render chair(142, 110, -33)}
				{@render chair(326, 65, -8)}
				{@render chair(502, 48, 4)}
				{@render chair(680, 69, 17)}
				{@render chair(856, 105, 26)}
			{:else if arrangement === 'mat'}
				{@render blocks(187, 56, -9)}
				{@render book(591, 59, 9)}
				{@render ball(861, 77)}
			{:else if arrangement === 'facing'}
				{@render chair(117, 126, -63)}
				{@render chair(277, 66, -18)}
				{@render cup(398, 88, -143)}
				{@render pot(503, 66, -14)}
				{@render cup(609, 92, 24)}
				{@render chair(732, 72, 25)}
				{@render chair(884, 127, 57)}
			{:else if arrangement === 'lunch'}
				{@render chair(157, 109, -29)}
				{@render setting(308, 109, 165, 0.8)}
				{@render cup(426, 86, -143)}
				{@render setting(567, 89, 184, 0.88)}
				{@render cup(697, 106, -16)}
				{@render chair(849, 110, 26)}
			{:else if arrangement === 'supper'}
				{#each [164, 390, 607, 836] as x, i (x)}
					{@render chair(x, 41, i % 2 ? 3 : -4, 0.86)}
					{@render setting(x, 113, 180, 0.76)}
				{/each}
			{/if}
		</svg>
		<svg class="circle__sides" viewBox="0 0 1000 140">
			{#if arrangement === 'mat'}
				<g transform="translate(114 51) rotate(12)">
					<path d="M-25-25H25V25H-25Z"/>
					<path class="circle__wood" d="M-25 19H25V25H-25Z"/>
					<circle class="circle__china" r="10"/>
				</g>
				<g transform="translate(878 79) rotate(-18)">
					<path class="circle__wood" d="M-34 22 0-30 34 22Z"/>
					<path d="M-34 30H34V48H-34Z"/>
				</g>
			{:else if arrangement === 'supper'}
				{@render loaf(112, 70, -70)}
				{@render cup(892, 72, -29)}
			{:else if arrangement !== 'open'}
				{@render chair(53, 65, -85)}
				{@render chair(946, 78, 94)}
				{#if arrangement === 'lunch'}
					{@render setting(132, 68, 86, 0.85)}
					{@render setting(868, 73, -86, 0.85)}
				{/if}
			{/if}
		</svg>
		<svg class="circle__foot" viewBox="0 0 1000 180">
			{#if arrangement === 'circle'}
				{@render chair(144, 57, -139)}
				{@render chair(277, 109, -166)}
				{@render chair(724, 107, 158)}
				{@render chair(861, 60, 131)}
			{:else if arrangement === 'mat'}
				{@render ball(209, 119)}
				{@render blocks(782, 121, 14)}
			{:else if arrangement === 'facing'}
				{@render chair(115, 54, -110)}
				{@render chair(248, 114, -142)}
				{@render chair(755, 113, 150)}
				{@render chair(888, 54, 114)}
			{:else if arrangement === 'supper'}
				{@render chair(164, 137, 177, 0.86)}
				{@render setting(164, 65, 0, 0.76)}
				{@render chair(836, 135, 185, 0.86)}
				{@render setting(836, 63, 0, 0.76)}
			{:else if arrangement === 'lunch'}
				{@render chair(147, 64, -141)}
				{@render setting(272, 67, -14, 0.81)}
				{@render chair(856, 63, 146)}
				{@render setting(728, 67, 12, 0.81)}
			{/if}
		</svg>
		<svg class="circle__small" viewBox="0 0 360 122">
			{#if arrangement === 'circle'}
				{@render chair(32, 88, -55, 0.54)}
				{@render chair(99, 48, -21, 0.59)}
				{@render chair(179, 32, 4, 0.62)}
				{@render chair(261, 47, 19, 0.58)}
				{@render chair(328, 86, 49, 0.54)}
			{:else if arrangement === 'mat'}
				<g transform="scale(.69)">
					{@render blocks(87, 84, -9)}
					{@render book(277, 68, 9)}
					{@render ball(439, 93)}
				</g>
			{:else if arrangement === 'facing'}
				{@render chair(33, 82, -66, 0.58)}
				{@render chair(104, 43, -25, 0.61)}
				<g transform="scale(.76)">{@render cup(233, 77, -25)}</g>
				{@render chair(252, 43, 17, 0.61)}
				{@render chair(326, 79, 71, 0.58)}
			{:else if arrangement === 'lunch'}
				{@render chair(46, 76, -54, 0.63)}
				{@render setting(119, 65, 163, 0.57)}
				<g transform="scale(.77)">{@render cup(237, 77, 24)}</g>
				{@render setting(246, 65, 195, 0.57)}
				{@render chair(318, 79, 51, 0.63)}
			{:else if arrangement === 'supper'}
				{@render chair(74, 29, -5, 0.63)}
				{@render setting(74, 80, 180, 0.61)}
				<g transform="scale(.73)">{@render loaf(245, 77, -16)}</g>
				{@render chair(284, 29, 4, 0.63)}
				{@render setting(284, 80, 180, 0.61)}
			{/if}
		</svg>
	</div>
{/snippet}

{#if back || meeting || ask || has(invitation) || pictured || so_editing}
<section
	class={['hero', 'circle', 'so-section', `circle--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['circle__inner', so_o?.container]}>
		{#if back}
			<SoLink link={backLink} appearance="plain" class={['circle__back', so_o?.back]}>
				<SoIcon name="arrow-left" />
				<span data-so-text={so_text?.('backLabel')}>{backLabel}</span>
			</SoLink>
		{/if}
		{#if meeting || ask}
			<div class={['circle__scene', arrangement === 'facing' && 'circle__scene--wide', so_o?.scene]}>
				{#if meeting}
					<div class={[
						'circle__room',
						(!has(arrangement) || arrangement === 'open') && 'circle__room--open',
						arrangement === 'mat' && 'circle__room--mat',
						arrangement === 'supper' && 'circle__room--long'
					]}>
						{#if has(arrangement) && arrangement !== 'open'}{@render drawing()}{/if}
						<div class={['circle__words', so_o?.words]}>
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['circle__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(schedule)}<p class={['circle__when', so_o?.schedule]} data-so-text={so_text?.('schedule')}>{schedule}</p>{/if}
							{#if has(place)}<p class={['circle__place', so_o?.place]} data-so-text={so_text?.('place')}>{place}</p>{/if}
						</div>
					</div>
				{/if}
				{#if ask}
					<SoLink link={actionLink} appearance="primary" class={['circle__ask', so_o?.action]}>
						<span data-so-text={so_text?.('actionLabel')}>{actionLabel}</span>
					</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(invitation)}
			<p class={['circle__invitation', so_o?.invitation]} data-so-text={so_text?.('invitation')}>{invitation}</p>
		{/if}
		{#if pictured}
			<figure class={['circle__frame', arrangement === 'mat' && 'circle__frame--floor', arrangement === 'supper' && 'circle__frame--faces', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 940px) 860px, 100vw" frame={so_px?.media} class={['circle__photo', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	.circle {
		align-content: center;
		padding-block: var(--so-space-md) 0;
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.circle:where(.circle--tone-muted, .circle--tone-surface) {
		padding-block-end: var(--so-space-section);
		background: var(--so-color-surface-alt);
	}
	.circle:where(.circle--tone-surface) {
		background: var(--so-color-surface);
	}
	.circle__inner {
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.circle__inner) :global(.circle__back) {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		max-inline-size: 100%;
		min-inline-size: min(100%, 44px);
		min-block-size: 44px;
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.circle__inner:dir(rtl), :global([dir="rtl"]) .circle__inner) :global(.so-icon) {
		scale: -1 1;
	}
	.circle__scene {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-inline-size: 1000px;
		margin-inline: auto;
		text-align: center;
	}
	.circle__scene:where(.circle__scene--wide) {
		max-inline-size: 1100px;
	}
	.circle__room {
		--circle-inset: 0%;
		--circle-top: 9cqi;
		--circle-curve: 50% / min(50%, 40cqi);
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		padding: 34% 8% 20%;
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	.circle__room::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-inline: var(--circle-inset);
		inset-block: var(--circle-top) 0;
		background: var(--so-color-accent);
		border-radius: var(--circle-curve);
	}
	.circle__room:where(.circle__room--long) {
		--circle-curve: var(--so-radius-board, var(--so-radius-lg));
	}
	.circle__room:where(.circle__room--mat) {
		--circle-curve: 12% / 9cqi;
	}
	.circle__room:where(.circle__room--mat)::before {
		outline: 2px dashed color-mix(in srgb, var(--so-color-brand) 55%, transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	.circle__room:where(.circle__room--open) {
		--circle-top: 0px;
		padding-block-start: 20%;
	}
	.circle__drawing {
		position: absolute;
		inset: 0;
		pointer-events: none;
		fill: var(--so-color-brand);
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.circle__wood { fill: var(--so-color-inverse); }
	.circle__china { fill: var(--so-color-surface); }
	.circle__rim, .circle__grain, .circle__glint {
		fill: none;
		stroke: var(--so-color-brand);
		stroke-width: 4;
	}
	.circle__grain {
		stroke: var(--so-color-accent);
		stroke-width: 2.4;
	}
	.circle__glint { stroke: var(--so-color-surface); }
	.circle__top, .circle__sides, .circle__foot, .circle__small {
		display: none;
		position: absolute;
		inline-size: 100%;
		inset-inline-start: 0;
		inset-block-start: 0;
	}
	.circle__small { display: block; }

	.circle__words {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.circle__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(0.94 * var(--so-text-display-size));
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	.circle__when, .circle__place, .circle__invitation {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: 1.32;
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: balance;
	}
	.circle__heading:where(:not(:last-child)) { margin-block-end: var(--so-space-xs); }
	.circle__when {
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
	}
	.circle__place { font-size: var(--so-text-body-size); }
	:where(.circle__scene) :global(.circle__ask) {
		position: relative;
		justify-self: center;
		max-inline-size: 100%;
		min-block-size: 52px;
		padding-inline: var(--so-space-xl);
		text-wrap: balance;
	}
	:where(.circle__scene) :global(.circle__ask:where(:not(:first-child))) {
		margin-block-start: calc(-1 * var(--so-space-lg));
	}
	:where(.circle__scene) :global(.circle__ask:where(:focus-visible)),
	:where(.circle__inner) :global(.circle__back:where(:focus-visible)) {
		outline: 3px solid var(--so-color-text);
		outline-offset: 3px;
	}
	.circle__invitation {
		max-inline-size: 28em;
		margin-inline: auto;
		margin-block-start: var(--so-space-lg);
		text-align: center;
		line-height: var(--so-text-lead-line-height);
	}
	.circle__frame {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		max-inline-size: 860px;
		aspect-ratio: 4 / 3;
		margin-inline: auto;
		margin-block-start: var(--so-space-xl);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		overflow: hidden;
	}
	:where(.circle__frame) :global(.circle__photo) {
		/* The frame controls the crop even if the original photograph is very tall. */
		contain: size;
		min-inline-size: 0;
		min-block-size: 0;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}

	/* One unit of the drawing is a thousandth of the scene. The chairs straddle the rim, 50 units in.
	   Leave the middle 640 units for type and the gap at the near edge for the question. */
	@container (min-width: 600px) {
		.circle__room {
			--circle-inset: 5%;
			--circle-top: 5cqi;
			--circle-curve: 50% / min(50%, 18cqi);
			min-block-size: 41cqi;
			padding: 17% 18% 11%;
		}
		.circle__room:where(.circle__room--open) {
			--circle-top: 0px;
			padding-block-start: 10%;
			min-block-size: 0;
		}
		.circle__room:where(.circle__room--mat) { --circle-curve: 8cqi; }
		.circle__room:where(.circle__room--long) { --circle-curve: var(--so-radius-board, var(--so-radius-lg)); }
		/* With no button, the near chairs still need room before the invitation. */
		.circle__room:where(:only-child:not(.circle__room--open)) { margin-block-end: 5cqi; }
		.circle__small { display: none; }
		.circle__top, .circle__sides, .circle__foot { display: block; }
		.circle__sides {
			inset-block-start: calc(50% + 2.5cqi);
			translate: 0 -50%;
		}
		.circle__foot {
			inset-block-start: auto;
			inset-block-end: -5cqi;
		}
		.circle__when { font-size: calc(1.06 * var(--so-text-lead-size)); }
		.circle__place { font-size: calc(0.92 * var(--so-text-lead-size)); }
		:where(.circle__scene) :global(.circle__ask) {
			max-inline-size: 32%;
			padding-inline: min(3.2cqi, var(--so-space-xl));
		}
	}

	@media (min-width: 768px) {
		.circle__frame { aspect-ratio: 86 / 37; }
		:where(.circle__frame--floor) :global(.circle__photo) { object-position: 50% 80%; }
		:where(.circle__frame--faces) :global(.circle__photo) { object-position: 50% 25%; }
	}
	@media (forced-colors: active) {
		.circle__drawing { display: none; }
		:where(.circle__scene) :global(.circle__ask:where(:focus-visible)),
		:where(.circle__inner) :global(.circle__back:where(:focus-visible)) {
			outline-color: Highlight;
		}
	}
</style>
