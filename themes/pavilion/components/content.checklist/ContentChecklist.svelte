<script>
	/**
	 * A list on a clipboard, in a backpack pocket, as open rows or in two columns. The ticks belong to this visitor alone.
	 * Each box is a native checkbox outside a form, with no stored value or submission.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Saturday in the garden',
		heading = 'What to bring',
		headingLevel = 'h2',
		lead = 'The tools are in the shed. Come in clothes you don’t mind getting muddy.',
		items,
		interactive = true,
		hint = 'Tick things off as you go. Your marks stay on this page.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'clipboard',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasAction);
	const filled = (item) => has(item.title) || has(item.detail);
	const hasList = $derived(items?.some(filled));
</script>

{#if hasIntro || hasList || so_editing}
<section
	class={['checklist', 'so-section', `checklist--tone-${variant_tone}`, `checklist--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['checklist__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['checklist__rail', so_o?.introColumn]}>
				<div class={['checklist__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['checklist__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['checklist__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['checklist__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasAction}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['checklist__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
				</div>
			</div>
		{/if}
		{#if hasList}
			<div class={['checklist__board', so_o?.board]}>
				{#if variant_layout === 'clipboard'}
					<svg class="checklist__clip" viewBox="0 0 208 64" aria-hidden="true">
						<path class="checklist__metal" fill-rule="evenodd" d="M9 24h62C85 24 78 2 104 2s19 22 33 22h62q6 0 6 6v25q0 6-6 6H9q-6 0-6-6V30q0-6 6-6Zm95-15a6 6 0 1 0 0 12 6 6 0 1 0 0-12Z" />
						<path class="checklist__ridge" d="M5 34h198M28 43h152" />
						<path class="checklist__grip" d="M1 48h206v10a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4Z" />
					</svg>
				{:else if variant_layout === 'backpack'}
					<svg class="checklist__pack" viewBox="0 0 500 144" fill="none" aria-hidden="true">
						<!-- Carry loop, stitched patch, zip and pull. The pocket below grows with its contents. -->
						<path class="checklist__strap" d="M188 19V-8C188-75 312-75 312-8V19" />
						<path class="checklist__tabs" d="M174 10h28v33h-28zM298 10h28v33h-28z" />
						<path class="checklist__thread" d="m179 17 18 19m-18 0 18-19m106 0 18 19m-18 0 18-19" />
						<circle class="checklist__patch" cx="250" cy="50" r="36" />
						<circle class="checklist__stitch" cx="250" cy="50" r="31" />
						<g class="checklist__seed" transform="rotate(24 250 50)">
							<path d="M234 48h32q0 18-16 24-16-6-16-24Zm-3-4q0-10 16-12v-7h6v7q16 2 16 12Z" />
						</g>
						<path class="checklist__packed" d="m232 49 13 14 23-28" />
						<path class="checklist__zip" d="M10 103h480" />
						<path class="checklist__teeth" d="M10 103h480" />
						<path class="checklist__pull" fill-rule="evenodd" d="M54 98h18l15 25q4 7-3 12l-6 4q-7 4-11-4L54 110Zm23 25a5 5 0 1 0 0 10 5 5 0 1 0 0-10Z" />
					</svg>
				{/if}
				<div class={['checklist__paper', so_o?.sheet]}>
					{#if interactive && has(hint)}<p data-so-text={so_text?.('hint')} class={['checklist__hint', so_o?.hint]}>{hint}</p>{/if}
					<ul role="list" class={['checklist__list', so_o?.list]}>
						{#each items as item (item.id)}
							{#if filled(item)}
								<li class={['checklist__row', so_o?.row, so_oi?.[item.id]?.row]}>
									{#if interactive}
										<input
											class="checklist__field" type="checkbox" autocomplete="off"
											aria-labelledby={`${uid}-label-${item.id}`}
											aria-describedby={has(item.title) && has(item.detail) ? `${uid}-detail-${item.id}` : undefined}
											disabled={so_editing}
										/>
									{/if}
									<svg class="checklist__mark" viewBox="0 0 36 36" aria-hidden="true">
										{#if interactive}<rect class="checklist__box" x="3" y="4" width="29" height="29" rx="4" />{/if}
										<path class="checklist__tick" d="M8 16q5 3 9 9Q26 9 34 4" />
									</svg>
									<div class={['checklist__copy', so_o?.copy, so_oi?.[item.id]?.copy]}>
										{#if has(item.title)}
											<p id={`${uid}-label-${item.id}`} data-so-text={so_text?.('items.title', item.id)} class={['checklist__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>
										{/if}
										{#if has(item.detail)}
											<p id={`${uid}-${has(item.title) ? 'detail' : 'label'}-${item.id}`} data-so-text={so_text?.('items.detail', item.id)} class={['checklist__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>
										{/if}
									</div>
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.checklist {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.checklist:where(.checklist--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.checklist:where(.checklist--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.checklist__inner {
		--checklist-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		align-items: start;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.checklist__rail,
	.checklist__board {
		min-width: 0;
	}
	.checklist__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.checklist__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.checklist--tone-inverse) .checklist__eyebrow {
		color: var(--so-color-on-inverse);
	}
	.checklist__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.checklist__lead {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	:where(.checklist__intro) :global(.checklist__action) {
		margin-block-start: var(--so-space-md);
		max-width: 100%;
	}
	@media (max-width: 767.98px) {
		:where(.checklist__intro) :global(.checklist__action) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		.checklist__inner:where(.checklist--layout-backpack *):where(:has(> .checklist__rail + .checklist__board)),
		.checklist__inner:where(.checklist--layout-clipboard *):where(:has(> .checklist__rail + .checklist__board)) {
			column-gap: var(--so-space-2xl);
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--checklist-share) / 12)) minmax(0, 1fr);
		}
	}

	/* The same bag as the one hanging on the nursery pegs. Only its top corners follow the shoulders. */
	:where(.checklist--layout-backpack) .checklist__board {
		--checklist-edge: var(--so-space-md);
		--checklist-shoulder: min(30%, calc(18% + var(--so-radius-lg))) min(20%, calc(var(--so-space-2xl) + var(--so-radius-lg)));
		background: var(--so-color-brand);
		margin-block-start: 13%;
		padding: 0 var(--checklist-edge) var(--checklist-edge);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		border-start-start-radius: var(--checklist-shoulder);
		border-start-end-radius: var(--checklist-shoulder);
	}
	:where(.checklist--layout-backpack) .checklist__board:where(:only-child) {
		margin-block-start: min(13%, calc(var(--so-container-reading) * 0.13));
	}
	.checklist__pack {
		position: relative;
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		pointer-events: none;
	}
	.checklist__strap {
		stroke: var(--so-color-inverse);
		stroke-width: 18;
	}
	:where(.checklist--tone-inverse) .checklist__strap {
		stroke: var(--so-color-on-inverse);
	}
	.checklist__tabs,
	.checklist__seed {
		fill: var(--so-color-inverse);
	}
	.checklist__patch,
	.checklist__pull {
		fill: var(--so-color-accent);
		stroke: var(--so-color-inverse);
		stroke-width: 2;
	}
	.checklist__stitch {
		stroke: var(--so-color-inverse);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.checklist__thread {
		stroke: var(--so-color-on-inverse);
		stroke-width: 2;
	}
	.checklist__zip {
		stroke: var(--so-color-inverse);
		stroke-width: 9;
	}
	.checklist__teeth {
		stroke: var(--so-color-on-inverse);
		stroke-dasharray: 2 4;
		stroke-width: 5;
	}
	.checklist__packed {
		display: none;
		stroke: var(--so-color-inverse);
		stroke-width: 7;
	}
	:where(.checklist__board:has(input:checked):not(:has(input:not(:checked)))) .checklist__packed {
		display: block;
	}
	:where(.checklist__board:has(input:checked):not(:has(input:not(:checked)))) .checklist__seed {
		display: none;
	}

	/* The clip sits astride the top edge. The paper and board corners share a centre. */
	:where(.checklist--layout-clipboard) .checklist__board {
		--checklist-edge: var(--so-space-md);
		position: relative;
		padding: var(--checklist-edge);
		padding-block-start: calc(2 * var(--checklist-edge));
		margin-block-start: var(--so-space-lg);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-brand);
	}
	:where(.checklist--layout-backpack) .checklist__board:where(:only-child),
	:where(.checklist--layout-clipboard) .checklist__board:where(:only-child) {
		width: min(100%, var(--so-container-reading));
		margin-inline: auto;
	}
	.checklist__clip {
		position: absolute;
		width: min(12rem, 62%);
		height: auto;
		inset-inline-start: 50%;
		inset-block-end: calc(100% - 2 * var(--checklist-edge) - var(--so-space-xs));
		translate: -50% 0;
		pointer-events: none;
	}
	.checklist__clip:where(:dir(rtl)) {
		translate: 50% 0;
	}
	.checklist__metal {
		fill: color-mix(in srgb, var(--so-color-surface) 82%, var(--so-color-inverse));
		stroke: var(--so-color-inverse);
		stroke-width: 2;
	}
	.checklist__ridge {
		stroke: var(--so-color-inverse);
		stroke-width: 1.5;
	}
	.checklist__grip {
		fill: var(--so-color-accent);
		stroke: var(--so-color-inverse);
		stroke-width: 2;
	}
	:where(.checklist--layout-backpack) .checklist__paper,
	:where(.checklist--layout-clipboard) .checklist__paper,
	:where(.checklist--layout-columns) .checklist__paper {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.checklist--layout-backpack) .checklist__paper,
	:where(.checklist--layout-clipboard) .checklist__paper {
		padding: var(--so-space-md) var(--so-space-md) 0;
		border-radius: max(0px, var(--so-radius-board, var(--so-radius-lg)) - var(--checklist-edge));
	}
	:where(.checklist--layout-clipboard) .checklist__paper {
		padding-block-start: var(--so-space-lg);
	}
	:where(.checklist--layout-columns) .checklist__paper {
		padding-inline: var(--so-space-md);
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	.checklist__hint {
		padding-block-end: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	:where(.checklist--layout-columns) .checklist__hint {
		padding-block-start: var(--so-space-md);
	}
	.checklist__list {
		--checklist-mark: 30;
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.checklist__row {
		position: relative;
		display: grid;
		grid-template-columns: min(var(--checklist-mark) * 1px, 18%) minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	:where(.checklist--layout-rows) .checklist__list {
		border-block-end: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	:where(.checklist--layout-columns .checklist__list:first-child) .checklist__row:where(:first-child) {
		border-block-start: 0;
	}
	.checklist__copy {
		min-width: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.checklist__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.checklist__detail {
		max-width: 62ch;
		white-space: pre-line;
	}
	@media (min-width: 768px) {
		:where(.checklist--layout-rows) .checklist__copy:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-lg);
		}
		:where(.checklist--layout-columns) .checklist__list:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.checklist--layout-columns) .checklist__row:where(:nth-child(odd):not(:last-child)) {
			padding-inline-end: var(--so-space-lg);
		}
		:where(.checklist--layout-columns) .checklist__row:where(:nth-child(even)) {
			border-inline-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
			padding-inline-start: var(--so-space-lg);
		}
		:where(.checklist--layout-columns .checklist__list:first-child) .checklist__row:where(:nth-child(2)) {
			border-block-start: 0;
		}
		:where(.checklist--layout-columns) .checklist__row:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}

	/* The native field covers the whole item, including the note. Its mark prints beside the words. */
	.checklist__field {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.checklist__field:where(:disabled) {
		pointer-events: none;
	}
	.checklist__mark {
		width: 100%;
		height: auto;
		fill: none;
		stroke: currentColor;
		overflow: visible;
		pointer-events: none;
	}
	.checklist__box {
		stroke-width: 2;
	}
	.checklist__tick {
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	:where(.checklist__field:not(:checked) + .checklist__mark) .checklist__tick {
		display: none;
	}
	:where(.checklist__field:checked + .checklist__mark) .checklist__box {
		fill: currentColor;
		fill-opacity: 0.12;
	}
	:where(.checklist__field:focus-visible) + .checklist__mark {
		border-radius: var(--so-radius-sm);
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}
	:where(.checklist__field:enabled:active + .checklist__mark) .checklist__box {
		stroke-width: 3;
	}
	@media print {
		.checklist__row {
			break-inside: avoid;
		}
		.checklist__pack,
		.checklist__clip,
		.checklist__hint {
			display: none;
		}
		:where(.checklist--layout-backpack) .checklist__board,
		:where(.checklist--layout-backpack) .checklist__paper,
		:where(.checklist--layout-clipboard) .checklist__board,
		:where(.checklist--layout-clipboard) .checklist__paper {
			padding: 0;
			margin: 0;
			background: none;
		}
	}
</style>
