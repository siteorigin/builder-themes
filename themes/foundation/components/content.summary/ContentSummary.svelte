<script>
	/** The opening words and the rest are one sentence. Either can stand alone. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Before a visit',
		heading = 'What to bring',
		headingLevel = 'h2',
		lead = '',
		points,
		showRules = false,
		ruleStyle = 'hairline',
		numbered = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={['points', 'so-section', `points--tone-${variant_tone}`, `points--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	hidden={!so_editing && !has(eyebrow) && !has(heading) && !has(lead) && !has(points)}
	data-numbered={numbered || undefined}
	data-rules={showRules ? ruleStyle : undefined}
>
	<div class={['points__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['points__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="points__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['points__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['points__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(points)}
			<ol class={['points__list', so_o?.list]} data-measure-role="section-copy">
				{#each points as item (item.id)}
					{#if has(item.title) || has(item.text) || (has(item.linkLabel) && has(item.link)) || so_editing}
						<li class={['points__item', so_o?.point, so_oi?.[item.id]?.point]}>
							{#if has(item.title) || has(item.text)}
								<p class={['points__paragraph', so_o?.paragraph, so_oi?.[item.id]?.paragraph]}>
									{#if has(item.title)}<strong data-so-text={so_text?.('points.title', item.id)} class={['points__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</strong>{/if}
									{#if has(item.text)}<span data-so-text={so_text?.('points.text', item.id)} class={['points__text', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.text}</span>{/if}
								</p>
							{/if}
							{#if has(item.linkLabel) && (has(item.link) || so_editing)}
								<SoLink link={item.link} appearance="text" data-so-text={so_text?.('points.linkLabel', item.id)} class={['points__link', so_o?.action, so_oi?.[item.id]?.action]}>{item.linkLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	.points {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* Centre the content when the author sets a minimum height. */
		align-content: center;
	}
	.points:where(.points--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.points:where(.points--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.points:where(:not(:has(.points__intro, .points__item))) {
		padding-block: 0;
	}
	.points__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		overflow-wrap: anywhere;
	}
	.points__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.points__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.points--tone-inverse) .points__eyebrow {
		color: var(--so-color-accent);
	}
	.points__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.points__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.points__lead {
		max-width: 36em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.points--tone-inverse) .points__lead {
		color: var(--so-color-on-inverse);
	}
	.points__list {
		container-type: inline-size;
		counter-reset: point;
		display: grid;
		gap: var(--so-space-xl);
		grid-template-columns: minmax(0, 1fr);
	}
	.points__list:where(:empty) {
		display: none;
	}
	.points__item {
		counter-increment: point;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	:where([data-numbered]) .points__item::before {
		content: counter(point, decimal-leading-zero) / '';
		font-variant-numeric: tabular-nums;
	}
	:where([data-rules]) .points__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		padding-block-start: var(--so-space-xl);
	}
	:where([data-rules='strong']) .points__item {
		border-block-start: 3px solid currentColor;
	}
	.points__paragraph {
		max-width: min(100%, 30em);
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.points__title {
		color: var(--so-color-brand);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.points--tone-inverse) .points__title {
		color: var(--so-color-accent);
	}
	.points__text {
		white-space: pre-line;
	}
	:where(.points__item) :global(.points__link) {
		min-height: 44px;
		max-width: 100%;
		text-align: start;
		justify-content: start;
	}

	/* Limit the hanging indent by the line as well as by the size of the type. */
	:where(.points--layout-default) .points__paragraph {
		--points-indent: min(2.4em, 8cqi);
		padding-inline-start: var(--points-indent);
		text-indent: calc(-1 * var(--points-indent));
	}
	:where(.points--layout-columns) .points__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(24rem, 40%)), 1fr));
	}
	:where(.points--layout-columns) .points__item:where(:last-child:nth-child(odd)) {
		grid-column: 1 / -1;
	}
	:where(.points--layout-ledger) .points__paragraph {
		width: 100%;
		max-width: none;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		row-gap: var(--so-space-xs);
		column-gap: var(--so-grid-gutter);
	}
	:where(.points--layout-ledger) .points__title {
		flex: 1 1 0;
		min-width: min(100%, 13rem);
	}
	:where(.points--layout-ledger) .points__text {
		flex: 2 1 0;
		min-width: min(100%, 19rem);
	}
	@media print {
		.points__item {
			break-inside: avoid;
		}
	}
</style>
