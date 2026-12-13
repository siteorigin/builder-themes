<script>
	/** A work sheet to fill with the owner's own words, pictures and blocks. Either space can stand alone. */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Site visit',
		heading = 'What happens on the day',
		headingLevel = 'h2',
		lead = 'First we look at the job with you. Then we agree on the work and the next step.',
		reference = '',
		note = '',
		variant_tone = 'default',
		variant_binding = 'clip',
		variant_layout = 'columns',
		slot_work = undefined,
		slot_details = undefined,
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if intro || has(reference) || has(note) || slot_work || slot_details || so_editing}
<section
	class={['docket', 'so-section', `docket--tone-${variant_tone}`, `docket--binding-${variant_binding}`, `docket--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['docket__container', so_o?.container]}>
		<div class={['docket__paper', so_o?.paper]}>
			{#if variant_binding === 'clip'}
				<!-- A spring clip grips the top of the sheet. The slots and the two rivets show the paper through it. -->
				<svg class="docket__clip" aria-hidden="true" focusable="false" viewBox="0 0 224 54" fill="currentColor">
					<path fill-rule="evenodd" d="M76 22V12Q76 2 86 2h52q10 0 10 10v10h66q8 0 8 8v13H2V30q0-8 8-8zM85 22h54v-9q0-3-3-3H88q-3 0-3 3zM25 32a4 4 0 1 0 8 0 4 4 0 1 0-8 0m166 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0M47 30v4h130v-4z" />
					<path d="M2 46h220v5H2z" />
				</svg>
			{/if}
			{#if intro || has(reference)}
				<div class="docket__head">
					{#if intro}
						<div class={['docket__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['docket__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['docket__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['docket__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if has(reference)}
						<p data-so-text={so_text?.('reference')} class={['docket__reference', so_o?.reference]}>{reference}</p>
					{/if}
				</div>
			{/if}
			{#if slot_work || slot_details}
				<div class={['docket__columns', so_o?.columns]}>
					{#if slot_work}
						<div class={['docket__work', so_o?.work]}>
							{@render slot_work()}
						</div>
					{/if}
					{#if slot_details}
						<div class={['docket__details', so_o?.details]}>
							{@render slot_details()}
						</div>
					{/if}
				</div>
			{/if}
			{#if has(note)}
				<p class={['docket__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	.docket {
		align-content: center;
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.docket:where(.docket--tone-muted) { background-color: var(--so-color-surface-alt); }
	.docket:where(.docket--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	.docket:where(.docket--tone-brand) { background-color: var(--so-color-brand); color: var(--so-color-on-brand); }
	.docket__container {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		container-type: inline-size;
	}
	.docket__paper {
		--docket-edge: color-mix(in srgb, currentColor 42%, transparent);
		--docket-inset: clamp(var(--so-space-sm), 4cqi, var(--so-space-xl));
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding: var(--docket-inset);
		border-radius: var(--so-radius-sm);
		border: 1px solid var(--docket-edge);
	}
	:where(.docket--binding-clip) .docket__paper {
		margin-block-start: 1.5rem;
		padding-block-start: calc(var(--docket-inset) + 1.625rem);
	}
	.docket__clip {
		position: absolute;
		inset-block-start: 0;
		inset-inline: 0;
		width: min(64%, 14rem);
		height: auto;
		margin-inline: auto;
		transform: translateY(-45%);
		pointer-events: none;
	}
	:where(.docket--binding-tear) .docket__paper { border-block-start: 0.5rem dashed currentColor; }
	:where(.docket--binding-rule) .docket__paper { border-block-start: 0.25rem solid currentColor; }
	.docket__head {
		display: flex;
		align-items: start;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	.docket__intro {
		display: grid;
		gap: var(--so-space-sm);
		flex: 1 1 24rem;
		min-width: 0;
		max-width: 46rem;
	}
	.docket__eyebrow, .docket__reference {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.docket__reference {
		border: 2px solid currentColor;
		border-radius: var(--so-radius-sm);
		padding: var(--so-space-xs) var(--so-space-sm);
		font-variant-numeric: tabular-nums;
		max-width: min(100%, 21rem);
		margin-inline-start: auto;
	}
	.docket__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.docket__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.docket__lead { max-width: 36em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); text-wrap: pretty; }
	.docket__columns {
		--docket-share: 7;
		/* Switch to two full rows when the sheet itself is narrow, including inside another layout. */
		--docket-basis: clamp(0px, (42rem - 100%) * 1000, 100%);
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-lg) var(--so-space-xl);
	}
	:where(.docket--layout-stack) .docket__columns { --docket-basis: 100%; }
	.docket__work, .docket__details {
		--so-container-gutter: 0px;
		--so-space-section: 0px;
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--docket-edge);
	}
	.docket__work { flex: var(--docket-share) 1 var(--docket-basis); }
	.docket__details { flex: calc(12 - var(--docket-share)) 1 var(--docket-basis); }
	.docket__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		border-block-start: 1px dashed var(--docket-edge);
		padding-block-start: var(--so-space-sm);
		text-wrap: pretty;
	}
	@media print {
		.docket__clip { display: none; }
		.docket__paper { break-inside: avoid; }
	}
</style>
