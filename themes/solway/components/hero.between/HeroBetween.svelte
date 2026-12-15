<script>
	/**
	 * The space between two people: two faces in profile look at each other from the page's two edges, one about to speak
	 * and one listening, and the sentence stands in the quiet between them. Both are drawn in the theme's main colour, so
	 * the opening needs no picture. On a phone they face each other above, and their shoulders run into a ground of it that
	 * holds the words. With a portrait, the person a visitor would meet stands beside who they are.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Say as much or as little as you like.',
		headingLevel = 'h1',
		title = 'Counselling in Redland and online',
		lead = '',
		primaryLabel = '',
		primaryLink = null,
		note = '',
		image = null,
		variant_tone = 'opening',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_px = undefined,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	const acts = $derived(has(primaryLabel) && has(primaryLink));
</script>

{#if has(heading) || pictured || has(title) || has(lead) || acts || has(note) || so_editing}
<section class={['between', 'so-section', `between--tone-${variant_tone}`, pictured && (has(title) || has(lead)) && 'between--pictured', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="between__faces" aria-hidden="true">
		<!-- Each is cropped at the crown and carried on past the page's edge, so a wider page never shows where it ends. -->
		<svg class={['between__face', so_o?.faces]} viewBox="0 18 197 493" fill="currentColor">
			<path d="M-3000 18H12V514H-3000Z" />
			<path d="M31.8 3.5Q29.6 4 26.8 6.2Q24 8.3 21 7.8Q18 7.2 12.5 9Q7 10.7 3.5 10.3Q0 9.8 -0.2 10.4Q-0.3 11 -0.2 11.4Q0 11.8 1.4 12.4Q2.9 13 2.4 13.8Q2 14.7 1 14.4Q0 14.2 -0.2 16.6L-0.5 19L-0.5 265L-0.5 511L70.9 511L142.3 511L134.2 490Q126.2 469 121.4 460.5Q116.7 452 111.7 446.5Q106.8 441 93.4 430.3Q80 419.6 73.1 412.8Q66.1 406 66.9 403Q67.6 400 69.2 396.5Q70.8 393 77.1 385Q83.5 377 88 367Q92.5 357 95.7 352.9Q99 348.9 103.5 346.3Q108 343.8 125 340.4Q142 336.9 150 336.2Q158 335.5 161.5 333.7Q164.9 332 167.3 329.5Q169.7 327 171.4 323Q173.1 319 173.3 316Q173.4 313 172.4 309.5Q171.4 306 169.5 302.5Q167.6 299 167.5 297Q167.3 295 168.2 292.5Q169.2 290 171.3 287.5Q173.4 285 173.7 283Q174 281 173.3 279Q172.6 277 171.4 275.5Q170.1 274 166.6 272.7Q163 271.4 161.6 270.2Q160.2 269 162.1 268.9Q164 268.8 165.5 267.2Q167 265.5 170 265.3Q173 265.1 175.4 263.1Q177.7 261 178.6 258Q179.5 255 177.7 250.5Q175.9 246 175.5 241.5Q175.1 237 176.6 235.4Q178 233.9 182.5 232.1Q187 230.4 189.9 228.2Q192.7 226 194.2 223.5Q195.7 221 196 218Q196.4 215 195.6 212.5Q194.7 210 192.9 207.5Q191 205 172.9 187Q154.8 169 153.8 165.5Q152.9 162 153.4 160Q154 158 156.1 155Q158.1 152 158.2 149.5Q158.2 147 156.6 145.2Q155 143.4 152.5 136.7Q150 130 145 122.5Q140 115 134.1 104.5Q128.2 94 128.1 93.5Q128 93 128.5 92.5Q129 92.1 131.5 91.3Q134 90.5 137 87.5Q140 84.5 141.3 86.8Q142.6 89 142.6 90.5Q142.6 92 142.1 93Q141.5 94 141.8 94.9Q142 95.8 143.6 93.4Q145.2 91 144.7 88.5Q144.2 86 142.8 83Q141.5 80 141.6 79Q141.8 78 141.3 77Q140.9 76 142.3 69.5Q143.7 63 143.5 61.5Q143.2 60 142.1 57.9Q141 55.8 140 54.9Q139 53.9 138.2 53.9Q137.5 54 138.9 57Q140.3 60 140.1 60.9Q140 61.8 139 62.4Q138 63.1 136 60.5Q134 57.9 127 54.4Q120 50.9 119.4 49.4Q118.8 48 120.2 43.5Q121.7 39 121.3 37.6Q121 36.1 120 34.6Q119 33.1 118.6 33.5Q118.3 34 119.3 36.5Q120.3 39 119.9 41Q119.5 43 117.7 45Q116 46.9 114.7 47Q113.4 47 113.8 42.5Q114.1 38 113 35Q112 32 112.5 31.6Q113 31.2 115.5 32.5Q118 33.8 118.5 33.4Q118.9 33 116.8 31.5Q114.7 30 112.3 29.6Q110 29.1 106 26Q102 22.9 99.5 22Q97 21 95 21Q93 21 91 21.7Q89 22.4 87.5 23.7Q86 25 86 26.2Q86 27.3 88 25.9Q90 24.4 92.5 24.3Q95 24.3 97.4 25.6Q99.7 27 100.8 28.5Q101.8 30 102.1 31.5Q102.4 33 100.7 35.2Q99 37.4 98.5 37.5Q98 37.7 97 36.4Q96 35.1 95.4 35.5Q94.8 36 94.7 37Q94.6 38 93.3 38.3Q92 38.5 91.7 38.3Q91.5 38 92 37.5Q92.6 37 92.4 36.5Q92.1 36 90.6 34.8Q89 33.5 88 33.9Q87 34.2 86.1 33.6Q85.2 33 85.1 32.5Q84.9 32 85.5 31.5Q86.2 31 85.6 30.2Q85 29.5 81.8 27.2Q78.6 25 75.8 21.8Q73 18.5 72.5 18.8Q71.9 19 73.2 20.5Q74.5 22 74.7 23Q75 24 74.5 24.2Q74 24.4 72 21.8Q70 19.2 66.7 17.6Q63.4 16 62.7 15.2Q62 14.5 60 14.2Q58 14 55 14.6Q52 15.3 50.5 14.9Q49 14.4 47.4 11.7Q45.9 9 43.4 6.7Q41 4.4 37.5 3.8Q34 3.1 31.8 3.5Z" />
		</svg>
		<svg class={['between__face', so_o?.faces]} viewBox="557 18 211 493" fill="currentColor">
			<path d="M756 18H3768V514H756Z" />
			<path d="M752.7 17.1Q743.4 17 736.2 17.9Q729 18.8 722.5 20.5Q716 22.2 709 22.3Q702 22.5 700.5 22Q699 21.4 694.8 23.2Q690.5 25 687.3 27.9Q684 30.8 682.5 30.9Q681 31 679 30.3Q677 29.6 675 30.2Q673 30.9 670.7 32.4Q668.4 34 668.2 35.2Q668 36.4 666.8 37.2Q665.7 38 658.8 37.8Q652 37.6 651 37Q650 36.3 649 36.7Q648 37 643.1 39.5Q638.3 42 633.6 49.4Q629 56.8 625.8 57.9Q622.6 59 616.8 62.3Q611 65.7 607 69.1Q603 72.5 599.5 78.3Q595.9 84 594.5 88.3Q593 92.5 592 97.3Q591 102 591.5 104.1Q592 106.2 592.5 104.6Q593 103 593.2 98.5Q593.5 94 594.1 92.5Q594.7 91 597.8 85.5Q601 80.1 602.5 78.6Q604 77.1 604.6 77Q605.2 77 603.1 81.4Q601 85.9 600 89.6Q599 93.4 597.8 105.2Q596.6 117 598.1 123.5Q599.6 130 597.1 137Q594.6 144 593.4 149.5Q592.2 155 593.6 164.5Q595 174 594.6 177Q594.2 180 592.2 184Q590.3 188 579.9 199.5Q569.6 211 565 215.5Q560.4 220 559 223Q557.5 226 557.5 228.5Q557.6 231 559.3 234Q561 237 563 238.6Q565 240.1 569.5 242.1Q574 244.2 575.2 246.1Q576.5 248 576 252Q575.4 256 573.6 260Q571.9 264 572.5 266.5Q573.2 269 574.9 271.5Q576.7 274 575.4 276.1Q574 278.3 573.6 280.6Q573.1 283 575.2 286.5Q577.3 290 577.9 292.5Q578.4 295 576.1 301.5Q573.9 308 573.5 310.5Q573.1 313 573.3 315.5Q573.6 318 574.6 320.5Q575.6 323 577.9 325.5Q580.3 328 584.1 329.6Q588 331.1 610.5 331.5Q633 331.9 635.5 332.4Q638 333 641 334.4Q644 335.9 645.5 341.9Q646.9 348 646.9 355.5Q647 363 645.7 367.5Q644.4 372 641.1 377Q637.9 382 638.5 382.5Q639 383 638.9 383.5Q638.7 384 637 386Q635.3 388 635.7 388.5Q636 389 636.5 388.6Q637 388.2 639.5 385.2Q642 382.2 645.5 374.8Q649 367.5 649.5 366.7Q650 365.9 650.9 366Q651.8 366 651.9 361Q651.9 356 652.5 354.8Q653 353.6 653.2 358.8Q653.5 364 653.2 365.2Q653 366.4 652.5 366.2Q652 366 651.6 366.5Q651.2 367 651.2 369.5Q651.3 372 650.4 375.5Q649.6 379 647.3 382.9Q645 386.8 642.5 388.9Q640 391 636 392.5Q632 394 631 394Q630 394 629.5 393.3Q629 392.6 626.6 393.3Q624.2 394 626.1 395Q628 396 631.6 397Q635.1 398 635.5 398.5Q635.8 399 634.7 399.5Q633.6 400 634.8 400.6Q636 401.1 641 399.3Q646 397.6 646.3 397.8Q646.7 398 645.7 399Q644.7 400 645.4 400.5Q646 401 646.5 400.8Q647 400.6 649.9 398.8Q652.8 397 652.8 396Q652.8 395 654.4 393.2Q656 391.4 656.1 392.2Q656.2 393 655.3 394Q654.4 395 653.8 395.5Q653.2 396 653.6 397Q654 398 652 400.5Q650 403 646.1 405.5Q642.3 408 639.8 408.5Q637.3 409 637.6 409.5Q637.8 410 642.4 411.3Q647 412.5 648 413.1Q649 413.8 651.5 413.7Q654 413.7 657.5 412.5Q661 411.3 664.5 409.5Q668 407.6 668.2 408.3Q668.4 409 667.7 410.1Q667 411.1 663.6 413.6Q660.3 416 660.4 416.5Q660.5 417 661.3 417.2Q662 417.3 666.2 417.2Q670.5 417 671.2 416Q671.9 415 675.9 412.5Q680 409.9 678.5 412Q677 414 675.3 415Q673.6 416 673.2 416.5Q672.8 417 673.6 417Q674.3 417 677.2 415.8Q680 414.5 683 412.2Q686 410 687.6 414.5Q689.2 419 689.8 423.5Q690.4 428 674.2 440.4Q658 452.7 652.9 457.9Q647.8 463 641.7 472Q635.7 481 632.2 488Q628.7 495 625.3 503L622 511L694.7 511L767.5 511L767.5 265.5L767.5 20L767.2 19Q767 17.9 764.5 17.5Q762 17.2 752.7 17.1Z" />
		</svg>
	</div>
	<div class={['between__words', so_o?.words]}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['between__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if pictured}
			<figure class={['between__portrait', so_o?.portrait]}><SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 15rem, (min-width: 768px) 8rem, 6rem" frame={so_px?.media} class={['between__media', so_o?.media]} /></figure>
		{/if}
		{#if has(title)}<p data-so-text={so_text?.('title')} class={['between__title', so_o?.title]}>{title}</p>{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['between__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if acts || has(note)}
			<div class={['between__actions', so_o?.actions]}>
				{#if acts}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={so_o?.action}>{primaryLabel}</SoLink>{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['between__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.between {
		--between-figure: var(--so-color-brand);
		--between-on-figure: var(--so-color-on-brand);
		--between-space: 1;
		container-type: inline-size;
		align-content: center;
		position: relative;
		display: grid;
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		overflow: clip;
	}
	.between:where(.between--tone-opening) {
		--between-figure: var(--so-color-opening-figure, var(--so-color-brand));
		--between-on-figure: var(--so-color-on-opening-figure, var(--so-color-on-brand));
	}
	.between:where(.between--tone-default) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The faces always look at each other, so in a right-to-left page they keep their sides. */
	.between__faces {
		display: flex;
		justify-content: space-between;
		direction: ltr;
		height: 72cqi;
		padding-block-start: var(--so-space-lg);
	}
	.between__face {
		display: block;
		width: auto;
		max-width: none;
		height: 100%;
		overflow: visible;
		color: var(--between-figure);
	}
	.between__words {
		display: grid;
		justify-items: center;
		gap: var(--so-space-md);
		padding: var(--so-space-lg) var(--so-container-gutter) var(--so-space-xl);
		text-align: center;
	}
	.between__heading {
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h1-size), 11.5cqi, calc(var(--so-text-display-size) * 1.5));
		line-height: 1.08;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.between__portrait {
		overflow: hidden;
		width: 100%;
		max-width: 15rem;
		aspect-ratio: 4 / 5;
		margin: 0;
		border-radius: var(--so-radius-lg);
	}
	.between__portrait:where(.between--pictured *) {
		grid-area: portrait;
		align-self: center;
	}
	:where(.between__portrait) :global(.between__media) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.between__title {
		max-inline-size: 27em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		text-wrap: balance;
	}
	.between__lead {
		max-width: 27em;
		text-wrap: balance;
	}
	.between__actions {
		display: grid;
		justify-items: center;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-xs);
	}
	.between__note {
		max-inline-size: 27em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	@container (max-width: 767.98px) {
		/* On a phone they are drawn small and close, so the sentence and the way to ask reach a short screen. Each face's
		   ground runs on to the page's edge, so neither is seen to end. */
		.between__faces {
			justify-content: center;
			column-gap: 25cqi;
			height: 44cqi;
			padding-block-start: var(--so-space-md);
		}
		.between__words {
			--so-surface-ink: var(--between-on-figure);
			--so-surface-ink-text: var(--between-figure);
			--so-surface-ink-hover: color-mix(in srgb, var(--between-on-figure) 88%, var(--between-figure));
			--so-surface-ink-secondary: currentColor;
			--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
			margin-block-start: -1px;
			background: var(--between-figure);
			color: var(--between-on-figure);
		}
	}
	@container (min-width: 768px) {
		.between__faces {
			position: absolute;
			inset-block: 0;
			inset-inline: max(0px, 50cqi - 50rem * var(--between-space));
			align-items: end;
			height: auto;
			padding: 0;
		}
		.between__face {
			/* Even on an ultrawide screen, leave the centre clear at the closest spacing. */
			height: min(100%, 56cqi, calc(100rem * var(--between-space) - 42rem));
		}
		.between__words {
			z-index: 1;
			align-content: center;
			justify-self: center;
			width: min(45cqi, 42rem);
			min-height: min(58cqi, 48rem);
			padding: var(--so-space-2xl) 0;
		}
		.between__heading {
			font-size: clamp(var(--so-text-h1-size), 6.1cqi, calc(var(--so-text-display-size) * 1.47));
		}
		.between__title {
			margin-block-start: var(--so-space-md);
		}
	}

	/* The portrait at the start, who it is and the way to ask beside it. */
	.between__words:where(.between--pictured *) {
		grid-template-columns: minmax(0, min(8rem, 38%)) minmax(0, 1fr);
		grid-template-areas: 'heading heading' 'portrait title' 'portrait lead' 'actions actions';
		gap: 0 var(--so-space-md);
	}
	.between__heading:where(.between--pictured *) {
		grid-area: heading;
		margin-block-end: var(--so-space-lg);
	}
	.between__title:where(.between--pictured *) {
		grid-area: title;
		align-self: end;
		justify-self: start;
		margin-block-start: 0;
		text-align: start;
	}
	.between__lead:where(.between--pictured *) {
		grid-area: lead;
		justify-self: start;
		margin-block-start: var(--so-space-xs);
		text-align: start;
		text-wrap: pretty;
	}
	.between__actions:where(.between--pictured *) {
		grid-area: actions;
		margin-block-start: var(--so-space-lg);
	}
	/* On a phone the portrait row sits closer to the sentence and the button, so all three fit a short screen. */
	@container (max-width: 767.98px) {
		.between__words:where(.between--pictured *) {
			grid-template-columns: minmax(0, min(6rem, 32%)) minmax(0, 1fr);
		}
		.between__heading:where(.between--pictured *) {
			margin-block-end: var(--so-space-sm);
		}
		.between__actions:where(.between--pictured *) {
			margin-block-start: var(--so-space-md);
		}
	}
	@container (min-width: 1024px) {
		.between__words:where(.between--pictured *) {
			grid-template-columns: minmax(0, min(15rem, 42%)) minmax(0, 1fr);
			grid-template-areas: 'heading heading' 'portrait title' 'portrait lead' 'portrait actions';
			column-gap: var(--so-space-lg);
		}
		.between__actions:where(.between--pictured *) {
			align-content: start;
			justify-self: start;
			justify-items: start;
			text-align: start;
			margin-block-start: var(--so-space-md);
		}
	}
</style>
