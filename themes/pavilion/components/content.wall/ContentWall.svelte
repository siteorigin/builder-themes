<script>
	/**
	 * Along the wall: a few steps or parts of a day in order, each drawn as what is on the wall by then. On pegs, a board
	 * runs the width of the page and each part is what hangs there: a big coat beside a small one, then the small one
	 * alone. Pinned up, each part is a paper larger than the last, from a note to a painting. The drawings are
	 * decoration; the words under each say what happens. On a phone every part has the drawing beside its words.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The first two weeks',
		headingLevel = 'h2',
		lead = '',
		items = [
			{ id: 'item-1', time: '', title: 'You stay, they look round', description: 'An hour on the rug together, with you beside them.', drawing: 'two-coats' },
			{ id: 'item-2', time: '', title: 'You pop out for a cup of tea', description: 'Ten minutes in the hall, and your scarf stays behind.', drawing: 'scarf' },
			{ id: 'item-3', time: '', title: 'They stay for lunch and a sleep', description: 'Their own routine, down to the blanket.', drawing: 'blanket' },
			{ id: 'item-4', time: '', title: 'A whole day', description: 'You hear how it went at the door.', drawing: 'bag' }
		],
		drawingColor,
		actionLabel = '',
		actionLink = null,
		variant_arrangement = 'pegs',
		variant_tone = 'page',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const LEAF = 'M0 -34C8 -30 8 -24 6 -20 16 -22 20 -14 14 -8 24 -8 26 2 16 6 24 10 20 20 8 18 8 22 4 26 2 28V44H-2V28C-4 26 -8 22 -8 18 -20 20 -24 10 -16 6 -26 2 -24 -8 -14 -8 -20 -14 -16 -22 -6 -20 -8 -24 -8 -30 0 -34Z';
	const clockRange = /^\s*\p{Nd}{1,2}:\p{Nd}{2}\s*[–—-]\s*\p{Nd}{1,2}:\p{Nd}{2}\s*$/u;
	const rows = $derived((items ?? []).filter((item) => has(item.title) || has(item.description) || has(item.time)));
	const action = $derived(has(actionLabel) && has(actionLink));
	const aside = $derived(has(lead) || action);
	const hasHead = $derived(has(eyebrow) || has(heading) || aside);
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
</script>

{#snippet peg(x)}<circle class="wall__peg" cx={x} cy="21" r="8" />{/snippet}

{#snippet smallCoat()}
	<path class="wall__a" d="M170 22C163 22 158 29 157 37L142 46 127 118 143 123 150 92 145 166H195L190 92 197 123 213 118 198 46 183 37C182 29 177 22 170 22Z" />
	<path class="wall__d" d="M161 38C161 30 179 30 179 38 179 46 161 46 161 38Z" />
	<path class="wall__line" d="M170 50V166M152 132H162M178 132H188" />
	<circle class="wall__ink" cx="178" cy="68" r="3.5" /><circle class="wall__ink" cx="178" cy="90" r="3.5" /><circle class="wall__ink" cx="178" cy="112" r="3.5" />
	{@render peg(170)}
{/snippet}

{#snippet boots()}
	<path class="wall__b" d="M140 218H164V244C176 246 180 250 180 260H140ZM184 218H208V244C220 246 224 250 224 260H184Z" /><path class="wall__c" d="M140 218H164V227H140ZM184 218H208V227H184Z" />
{/snippet}

{#snippet drawing(subject)}
	{#if subject === 'two-coats'}
		<path class="wall__d" d="M68 22C57 22 50 31 48 42L27 55 8 168 31 173 42 122 34 262H102L96 122 110 176 132 169 109 55 88 42C86 31 79 22 68 22Z" />
		<path class="wall__c" d="M54 43C54 32 82 32 82 43 82 53 54 53 54 43Z" /><path class="wall__cut" d="M68 56V262M44 196H58M78 196H92" />
		{@render smallCoat()}
		{@render peg(68)}
	{:else if subject === 'scarf'}
		<path class="wall__b" d="M62 20H80L88 182H66ZM58 20H74L60 222H36Z" /><path class="wall__stripe" d="M45 176 64 178M43 198 62 200M69 140H86M68 160H87" /><path class="wall__fringe" d="M38 222V236M46 222V236M54 222V236M68 182V195M76 182V195M85 182V195" />
		{@render smallCoat()}
		{@render peg(68)}
	{:else if subject === 'blanket'}
		<path class="wall__b" d="M60 22H78L124 58V150H14V58Z" /><path class="wall__c" d="M60 22H78L112 66V214H2V66Z" /><path class="wall__stripe wall__stripe--b" d="M2 96H112M2 124H112" /><path class="wall__stripe" d="M2 110H112M2 176H112M2 190H112" /><path class="wall__b" d="M112 214H72L112 168Z" /><path class="wall__cut" d="M62 28 34 214" />
		{@render smallCoat()}
		{@render peg(68)}
	{:else if subject === 'bag'}
		<path class="wall__strap" d="M68 18C50 40 48 60 48 76M68 18C86 40 88 60 88 76" /><path class="wall__b" d="M28 100C28 76 46 66 68 66S108 76 108 100V180C108 190 102 194 94 194H42C34 194 28 190 28 180Z" /><path class="wall__c" d="M38 134H98V184H38Z" /><path class="wall__line" d="M38 150H98M68 146V158" /><circle class="wall__a" cx="68" cy="98" r="13" />
		{@render smallCoat()}{@render boots()}
		{@render peg(68)}
	{:else if subject === 'apron'}
		<path class="wall__strap" d="M92 62C92 10 148 10 148 62M56 142C34 150 30 176 34 206M184 142C206 150 210 176 206 206" /><path class="wall__c" d="M90 58H150L156 112 186 130 178 252H62L54 130 84 112Z" /><path class="wall__line" d="M88 176H152V214H88ZM120 176V214" />
		<circle class="wall__b" cx="106" cy="88" r="11" /><circle class="wall__b" cx="122" cy="80" r="5" /><circle class="wall__a" cx="138" cy="142" r="14" /><circle class="wall__a" cx="156" cy="156" r="5" /><circle class="wall__d" cx="78" cy="150" r="9" /><circle class="wall__b" cx="158" cy="234" r="8" />
		{@render peg(120)}
	{:else if subject === 'raincoat'}
		<path class="wall__a" d="M86 20C73 20 65 31 63 45L42 58 20 156 44 163 55 118 46 202H126L117 118 128 163 152 156 130 58 109 45C107 31 99 20 86 20Z" /><path class="wall__d" d="M71 47C71 34 101 34 101 47 101 58 71 58 71 47Z" /><path class="wall__line" d="M86 62V202M60 158H74M98 158H112" /><circle class="wall__ink" cx="96" cy="84" r="4" /><circle class="wall__ink" cx="96" cy="112" r="4" /><circle class="wall__ink" cx="96" cy="140" r="4" />
		{@render boots()}<path class="wall__mud" d="M128 262H234" />
		{@render peg(86)}
	{:else if subject === 'towel'}
		<path class="wall__strap" d="M112 40C106 12 134 12 128 40" /><path class="wall__c" d="M120 34C132 52 172 54 178 70V236H62V70C68 54 108 52 120 34Z" /><path class="wall__stripe wall__stripe--d" d="M62 190H178M62 208H178" /><path class="wall__cut" d="M120 40C108 80 100 110 100 236M124 50C142 90 146 130 146 236" /><path class="wall__drop" d="M150 246C156 256 160 261 160 267A10 10 0 0 1 140 267C140 261 144 256 150 246Z" />
		{@render peg(120)}
	{:else if subject === 'bib'}
		<path class="wall__strap" d="M84 84C78 8 162 8 156 84" /><path class="wall__c" d="M78 70C70 88 96 116 120 116S170 88 162 70C194 84 206 124 196 168 186 214 158 232 120 232S54 214 44 168C34 124 46 84 78 70Z" /><path class="wall__c" d="M62 176H178V196C170 214 150 224 120 224S70 214 62 196Z" /><path class="wall__line" d="M62 176H178" /><path class="wall__b" d="M96 132C108 124 122 134 118 146 130 152 122 168 110 162 98 170 88 158 94 148 86 142 88 134 96 132Z" /><circle class="wall__b" cx="136" cy="140" r="5" /><circle class="wall__a" cx="152" cy="156" r="8" />
		{@render peg(120)}
	{:else if subject === 'question'}
		<path class="wall__paper" d="M26 34 206 24 214 244 34 252Z" /><path class="wall__rule" d="M36 74 206 66M38 110 207 102M39 146 208 138M41 182 210 174M42 218 211 210" /><path class="wall__write" d="M84 92C82 56 152 50 154 90 155 118 122 120 122 156" /><path class="wall__b" d={LEAF} transform="translate(124 204) rotate(24) scale(.82)" /><path class="wall__tape" d="M88 12 148 8 150 34 90 38Z" />
	{:else if subject === 'leaves'}
		<path class="wall__b" d={LEAF} transform="translate(84 70) rotate(-28) scale(1.5)" /><path class="wall__a" d={LEAF} transform="translate(128 56) rotate(8) scale(1.6)" /><path class="wall__e" d={LEAF} transform="translate(170 78) rotate(36) scale(1.45)" /><path class="wall__kraft" d="M44 102 58 92 72 102 86 92 100 102 114 92 128 102 142 92 156 102 170 92 184 102 196 94 202 258H36Z" /><path class="wall__write wall__write--thin" d="M78 168C92 152 100 184 112 166S132 180 142 164 158 172 162 166M92 200H148" />
	{:else if subject === 'prints'}
		<path class="wall__paper" d="M14 26 222 20 228 256 20 260Z" />{#each [[60, 80, -12, 'a'], [122, 74, 10, 'b'], [184, 80, -6, 'e'], [62, 150, 14, 'b'], [124, 146, -10, 'e'], [186, 152, 8, 'a']] as [x, y, turn, colour] (`${x}-${y}`)}<path class={`wall__${colour}`} d={LEAF} transform={`translate(${x} ${y}) rotate(${turn}) scale(.86)`} />{/each}<path class="wall__write wall__write--thin" d="M40 208V232M52 208V232M64 208V232M76 208V232M34 226 84 212M110 208V232M122 208V232M172 208V232M184 208V232M196 208V232" /><path class="wall__tape" d="M4 22 44 8 50 28 10 44ZM194 8 236 18 230 40 188 28Z" />
	{:else}
		<path class="wall__frame" d="M4 14H236V266H4Z" /><path class="wall__paper" d="M18 28H222V252H18Z" /><path class="wall__sky" d="M18 28H222V206C160 194 90 218 18 202Z" /><path class="wall__ink" d="M104 220C112 190 112 160 108 128L92 104 100 98 114 116 116 84H126L126 118 144 98 152 104 132 132C130 164 132 194 142 220Z" /><path class="wall__d" d="M58 104C40 92 46 62 70 62 74 38 110 34 122 50 140 34 172 44 172 66 196 70 198 104 176 110 166 126 144 122 136 112 124 124 106 122 98 112 84 124 64 118 58 104Z" /><path class="wall__b" d={LEAF} transform="translate(58 150) rotate(-34) scale(.5)" /><path class="wall__a" d={LEAF} transform="translate(88 172) rotate(22) scale(.5)" /><path class="wall__b" d={LEAF} transform="translate(176 156) rotate(48) scale(.5)" /><path class="wall__a" d={LEAF} transform="translate(198 192) rotate(-20) scale(.5)" /><path class="wall__b" d={LEAF} transform="translate(62 224) rotate(80) scale(.5)" /><circle class="wall__a" cx="186" cy="50" r="12" /><path class="wall__write wall__write--thin" d="M164 232C172 222 176 242 184 230S198 238 206 228" />
	{/if}
{/snippet}

{#if hasHead || rows.length || so_editing}
<section
	class={['wall', 'so-section', `wall--${variant_arrangement}`, `wall--tone-${variant_tone}`, so_o?.root, className]}
	style:--wall-accent={drawingColor}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['wall__inner', so_o?.container]}>
		{#if hasHead}
			<div class={['wall__head', so_o?.intro]}>
				{#if has(eyebrow) || has(heading)}
					<div class={['wall__say', so_o?.headingColumn]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['wall__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['wall__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					</div>
				{/if}
				{#if aside}
					<div class={['wall__aside', so_o?.asideColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['wall__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if action}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={variant_tone === 'inverse' ? 'light' : 'primary'} class={['wall__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if rows.length}
			<ol role="list" class={['wall__list', `wall__list--${rows.length > 4 ? 'many' : rows.length}`, so_o?.list]}>
				{#each items as item (item.id)}
					{#if rows.includes(item)}
						<li class={['wall__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<div class="wall__place" aria-hidden="true"><svg class="wall__thing" viewBox="0 0 240 280">{@render drawing(item.drawing)}</svg></div>
							<div class={['wall__text', so_o?.text, so_oi?.[item.id]?.text]}>
								{#if has(item.time)}
									<p data-so-text={so_text?.('items.time', item.id)} class={['wall__time', so_o?.time, so_oi?.[item.id]?.time]}>
										{#if clockRange.test(item.time)}<bdo dir="ltr">{item.time}</bdo>{:else}<bdi>{item.time}</bdi>{/if}
									</p>
								{/if}
								{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['wall__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>{/if}
								{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['wall__description', so_o?.description, so_oi?.[item.id]?.description]}>{item.description}</p>{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
	</div>
</section>
{/if}

<style>
	.wall {
		--wall-brick: color-mix(in srgb, var(--so-color-error) 78%, var(--wall-accent, var(--so-color-accent)));
		--wall-board: color-mix(in srgb, var(--so-color-brand) 30%, var(--so-color-background));
		--wall-cloth: var(--so-color-surface);
		--wall-dark: var(--so-color-brand);
		--wall-edge: color-mix(in srgb, var(--so-color-text) 26%, transparent);
		align-content: center;
		overflow-wrap: anywhere;
		overflow: clip;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.wall:where(.wall--tone-muted) {
		--wall-board: color-mix(in srgb, var(--so-color-brand) 30%, var(--so-color-surface-alt));
		background: var(--so-color-surface-alt);
	}
	.wall:where(.wall--tone-inverse) {
		--wall-board: color-mix(in srgb, var(--so-color-on-inverse) 22%, var(--so-color-inverse));
		--wall-dark: color-mix(in srgb, var(--so-color-brand) 72%, var(--so-color-on-inverse));
		--wall-edge: transparent;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.wall:where(.wall--tone-opening) {
		--wall-board: color-mix(in srgb, var(--so-color-on-opening, var(--so-color-text)) 22%, var(--so-color-opening, var(--so-color-background)));
		--wall-dark: color-mix(in srgb, var(--so-color-brand) 72%, var(--so-color-on-opening, var(--so-color-text)));
		--wall-edge: color-mix(in srgb, var(--so-color-on-opening, var(--so-color-text)) 26%, transparent);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.wall--tone-opening .wall__aside) :global(.wall__action) {
		--so-btn-bg: var(--so-color-board-action, var(--so-color-brand));
		--so-btn-fg: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-btn-bg-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
	}
	:where(.wall--tone-opening .wall__aside) :global(.wall__action:where(:focus-visible)) {
		outline-color: var(--so-color-on-opening, var(--so-color-text));
	}
	.wall__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* --wall-heading-share: how many of twelve columns the heading takes beside the introduction. */
	.wall__head {
		--wall-heading-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.wall__say,
	.wall__aside {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.wall__aside {
		gap: var(--so-space-md);
	}
	.wall__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.wall__heading {
		max-width: 100%;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.wall--tone-opening) .wall__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	.wall__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}

	/* Isolated, so every board lies behind everything that hangs in the row. */
	.wall__list {
		--wall-size: 100;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.wall__item {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 42%) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: center;
		min-width: 0;
	}
	.wall__place {
		position: relative;
		min-width: 0;
	}
	/* The board the pegs are on, from one edge of the page to the other. */
	.wall__place:where(.wall--pegs *) {
		align-self: start;
	}
	.wall__place:where(.wall--pegs *)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block-start: 0;
		inset-inline: -100vw;
		height: 1.5rem;
		background: var(--wall-board);
	}
	.wall__text:where(.wall--pegs *) {
		padding-block-start: max(2rem, var(--so-space-xl));
	}
	.wall__thing {
		position: relative;
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* Each paper is larger than the one before it. */
	.wall__thing:where(.wall--pinned .wall__item:nth-child(1) *) {
		width: 68%;
		margin-inline: auto;
	}
	.wall__thing:where(.wall--pinned .wall__item:nth-child(2) *) {
		width: 80%;
		margin-inline: auto;
	}
	.wall__thing:where(.wall--pinned .wall__item:nth-child(3) *) {
		width: 90%;
		margin-inline: auto;
	}
	.wall__a {
		fill: var(--wall-accent, var(--so-color-accent));
		stroke: var(--wall-edge);
		stroke-width: 2;
	}
	.wall__b {
		fill: var(--wall-brick);
	}
	.wall__c {
		fill: var(--wall-cloth);
		stroke: var(--wall-edge);
		stroke-width: 2;
	}
	.wall__d {
		fill: var(--wall-dark);
	}
	.wall__e {
		fill: color-mix(in srgb, var(--so-color-brand) 55%, var(--so-color-surface));
	}
	.wall__ink {
		fill: var(--so-color-inverse);
	}
	.wall__peg {
		fill: var(--so-color-inverse);
		stroke: var(--wall-board);
		stroke-width: 3;
	}
	.wall__peg:where(.wall--tone-inverse *) {
		fill: var(--wall-accent, var(--so-color-accent));
	}
	.wall__line,
	.wall__strap {
		stroke: var(--so-color-inverse);
		stroke-width: 3;
	}
	.wall__strap {
		stroke: var(--wall-dark);
		stroke-width: 7;
	}
	.wall__cut {
		stroke: color-mix(in srgb, var(--so-color-inverse) 30%, transparent);
		stroke-width: 3;
	}
	.wall__stripe {
		stroke: var(--wall-accent, var(--so-color-accent));
		stroke-width: 9;
		stroke-linecap: butt;
	}
	.wall__stripe:where(.wall__stripe--b) {
		stroke: var(--wall-brick);
	}
	.wall__stripe:where(.wall__stripe--d) {
		stroke: var(--so-color-brand);
	}
	.wall__fringe {
		stroke: var(--wall-brick);
		stroke-width: 4;
	}
	.wall__fringe:where(.wall__fringe--c) {
		stroke: var(--wall-brick);
	}
	.wall__mud {
		stroke: color-mix(in srgb, var(--wall-brick) 50%, var(--so-color-inverse));
		stroke-width: 9;
	}
	.wall__drop {
		fill: color-mix(in srgb, var(--so-color-brand) 50%, var(--so-color-surface));
	}
	.wall__paper {
		fill: var(--so-color-surface);
		stroke: var(--wall-edge);
		stroke-width: 2;
	}
	.wall__rule {
		stroke: color-mix(in srgb, var(--so-color-brand) 26%, var(--so-color-surface));
		stroke-width: 2;
	}
	.wall__write {
		stroke: var(--so-color-inverse);
		stroke-width: 13;
	}
	.wall__write:where(.wall__write--thin) {
		stroke-width: 4;
	}
	.wall__tape {
		fill: color-mix(in srgb, var(--wall-accent, var(--so-color-accent)) 88%, transparent);
	}
	.wall__kraft {
		fill: color-mix(in srgb, var(--wall-brick) 34%, var(--so-color-surface-alt));
	}
	.wall__frame {
		fill: var(--wall-brick);
	}
	.wall__sky {
		fill: color-mix(in srgb, var(--wall-accent, var(--so-color-accent)) 30%, var(--so-color-surface));
	}

	.wall__text {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.wall__time {
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	.wall__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.wall__description {
		max-width: 30em;
		text-wrap: pretty;
	}

	@media (min-width: 768px) {
		.wall__head {
			flex-direction: row;
			align-items: end;
			gap: var(--so-space-xl);
		}
		.wall__say {
			flex: var(--wall-heading-share) 1 0;
		}
		.wall__aside {
			flex: calc(12 - var(--wall-heading-share)) 1 0;
		}
		.wall__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-xl) var(--so-space-lg);
		}
		.wall__list:where(.wall__list--1) {
			grid-template-columns: minmax(0, 21rem);
		}
		.wall__list:where(.wall__list--3, .wall__list--many) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.wall__item {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-md);
		}
		.wall__text:where(.wall--pegs *) {
			padding-block-start: 0;
		}
		.wall__place {
			width: calc(var(--wall-size) * 1%);
		}
		.wall__thing:where(.wall--pegs *) {
			width: min(calc(21rem * var(--wall-size) / 100), 100%);
		}
		.wall__place:where(.wall--pegs *)::before {
			height: 2.25rem;
		}
		/* Pinned papers stand with their words on one line, however tall each paper is. */
		.wall__item:where(.wall--pinned *, .wall--level *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			grid-row: span 2;
			align-items: end;
		}
		.wall__text:where(.wall--pinned *, .wall--level *) {
			align-self: start;
		}
	}
	@media (min-width: 1024px) {
		.wall__list:where(.wall__list--4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.wall__list:where(.wall--pinned .wall__list--4) {
			grid-template-columns: 5fr 6fr 7.5fr 10fr;
		}
		.wall__list:where(.wall--pinned .wall__list--3) {
			grid-template-columns: 5fr 7fr 10fr;
		}
		.wall__thing:where(.wall--pinned .wall__list--3 *, .wall--pinned .wall__list--4 *) {
			width: 100%;
		}
	}
</style>
