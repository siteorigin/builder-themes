<script>
	/** Read one stage at a time. Each task carries its role name even when the two names also head the columns. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How we work',
		headingLevel = 'h2',
		lead = '',
		firstLabel = 'You',
		secondLabel = 'Us',
		stages,
		numbered = false,
		repeatLabels = false,
		outcomeStyle = 'band',
		actionLabel = '',
		actionLink = null,
		actionStyle = 'primary',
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

	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
</script>

<section
	class={['roles', 'so-section', `roles--tone-${variant_tone}`, `roles--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	data-numbered={numbered || undefined} data-repeat={repeatLabels || undefined} data-outcome={outcomeStyle}
	data-editing={so_editing || undefined}
>
	<div class={['roles__sheet', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['roles__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="roles__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['roles__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['roles__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(stages)}
			{#if has(firstLabel) || has(secondLabel)}
				<div class={['roles__labels', so_o?.labels]}>
					{#if has(firstLabel)}<p data-long={firstLabel.length > 12 || undefined} data-so-text={so_text?.('firstLabel')} class={['roles__name', 'roles__name--first', so_o?.firstLabel]}>{firstLabel}</p>{/if}
					{#if has(secondLabel)}<p data-long={secondLabel.length > 12 || undefined} data-so-text={so_text?.('secondLabel')} class={['roles__name', 'roles__name--second', so_o?.secondLabel]}>{secondLabel}</p>{/if}
				</div>
			{/if}
			<ol class={['roles__list', so_o?.list]}>
				{#each stages as item (item.id)}
					{#if so_editing || has(item.title) || has(item.first) || has(item.second) || has(item.outcome)}
						<li class={['roles__stage', so_o?.stage, so_oi?.[item.id]?.stage]}>
							{#if has(item.title) || has(item.first) || has(item.second)}
								<div class={['roles__tasks', so_o?.tasks, so_oi?.[item.id]?.tasks]}>
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('stages.title', item.id)} class={['roles__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.first)}
										<div class="roles__side roles__side--first">
											{#if has(firstLabel)}<span class="roles__label">{firstLabel}</span>{/if}
											<p data-so-text={so_text?.('stages.first', item.id)} class={['roles__task', so_o?.first, so_oi?.[item.id]?.first]}>{item.first}</p>
										</div>
									{/if}
									{#if has(item.second)}
										<div class="roles__side roles__side--second">
											{#if has(secondLabel)}<span class="roles__label">{secondLabel}</span>{/if}
											<p data-so-text={so_text?.('stages.second', item.id)} class={['roles__task', so_o?.second, so_oi?.[item.id]?.second]}>{item.second}</p>
										</div>
									{/if}
								</div>
							{/if}
							{#if has(item.outcome)}
								<p data-so-text={so_text?.('stages.outcome', item.id)} class={['roles__outcome', so_o?.outcome, so_oi?.[item.id]?.outcome]}>{item.outcome}</p>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if action}
			<div class="roles__next">
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['roles__action', so_o?.action]}>{actionLabel}</SoLink>
			</div>
		{/if}
	</div>
</section>

<style>
	.roles {
		--roles-side: var(--so-color-surface-alt);
		--roles-angle: 90deg;
		--roles-accent: var(--so-color-brand);
		--roles-ground: var(--so-color-background);
		container: partnership / inline-size;
		align-content: center;
		overflow-wrap: anywhere;
		color: var(--so-color-text);
		background: var(--roles-ground);
	}
	.roles:where(:dir(rtl)) {
		--roles-angle: 270deg;
	}
	.roles:where(.roles--tone-muted) {
		--roles-ground: var(--so-color-surface-alt);
		--roles-side: var(--so-color-surface);
	}
	.roles:where(.roles--tone-inverse) {
		--roles-ground: var(--so-color-inverse);
		--roles-side: color-mix(in srgb, var(--so-color-inverse) 94%, var(--so-color-on-inverse));
		--roles-accent: var(--so-color-accent);
		color: var(--so-color-on-inverse);
	}
	.roles:where(:not([data-editing], :has(.roles__intro, .roles__stage, .roles__next))),
	.roles__labels:where(:not(:has(+ .roles__list .roles__side))),
	.roles__list:where(:empty) {
		display: none;
	}

	/* The meeting line stays in the middle of the sheet as the text grows.
	   In a narrow slot each task gets the full width and repeats its role name. */
	.roles__sheet {
		--roles-inset: min(6cqi, var(--so-space-2xl));
		--roles-edge: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		padding-block: var(--so-space-2xl);
	}
	:where([data-outcome="band"]) .roles__sheet:where(:has(.roles__list:last-child .roles__stage:last-child .roles__outcome)) {
		padding-block-end: 0;
	}
	.roles__intro, .roles__labels, .roles__tasks, .roles__outcome, .roles__next {
		padding-inline: var(--roles-edge);
	}
	.roles__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		align-items: start;
	}
	.roles__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--roles-accent);
	}
	.roles__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: var(--roles-accent);
		max-width: var(--so-container-reading);
	}
	.roles__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: var(--so-container-reading);
	}
	.roles__labels, .roles__tasks {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		row-gap: var(--so-space-md);
	}
	.roles__labels {
		padding-block-start: var(--so-space-2xl);
	}
	.roles__labels:where(:first-child) {
		padding-block-start: 0;
	}
	.roles__name {
		font-family: var(--so-text-display-family);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		font-size: max(var(--so-text-h1-size) * 1.2, min(9.375cqi, var(--so-text-display-size) * 1.43));
		line-height: 1;
		text-wrap: balance;
	}
	.roles__name--first, .roles__side--first {
		grid-column: 1;
		padding-inline-end: var(--roles-inset);
	}
	.roles__name--second, .roles__side--second {
		grid-column: 2;
		padding-inline-start: var(--roles-inset);
	}
	.roles__list {
		display: flex;
		flex-direction: column;
		counter-reset: stage;
	}
	.roles__stage {
		counter-increment: stage;
	}
	.roles__tasks {
		padding-block: var(--so-space-2xl);
	}
	.roles__title {
		grid-column: 1 / -1;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where([data-numbered]) .roles__title::before {
		content: counter(stage, decimal-leading-zero) / '';
		margin-inline-end: var(--so-space-md);
		font-variant-numeric: tabular-nums;
		color: var(--roles-accent);
	}
	.roles__label {
		display: block;
		margin-block-end: var(--so-space-sm);
		color: var(--roles-accent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.roles__task {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: pre-line;
	}
	.roles__outcome {
		padding-block: var(--so-space-md);
		text-align: center;
		text-wrap: balance;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where([data-outcome="band"]) .roles__outcome {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:where([data-outcome="line"]) .roles__outcome {
		margin-inline: var(--roles-edge);
		padding-inline: 0;
		border-block: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where([data-outcome="plain"]) .roles__outcome {
		padding-block: 0 var(--so-space-md);
		text-align: start;
		color: var(--roles-accent);
	}
	.roles__next {
		display: flex;
		padding-block-start: var(--so-space-2xl);
	}
	:where(.roles__next) :global(.roles__action) {
		min-height: 44px;
		max-width: 100%;
	}
	.roles__name:where([data-long]),
	:where(.roles--layout-compact) .roles__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.roles--layout-compact) .roles__tasks {
		padding-block: var(--so-space-lg);
		row-gap: var(--so-space-sm);
	}
	:where(.roles--layout-compact) .roles__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.roles--layout-stacked) .roles__labels {
		display: none;
	}
	:where(.roles--layout-stacked) .roles__side {
		grid-column: 1 / -1;
		padding-inline: 0;
		max-width: var(--so-container-reading);
	}
	@container partnership (width >= 21rem) {
		:where(.roles--layout-default) .roles__sheet:where(:has(.roles__side)) {
			background: linear-gradient(var(--roles-angle), transparent 50%, var(--roles-side) 50%);
		}
		:where(.roles:not([data-repeat], .roles--layout-stacked) .roles__tasks:has(.roles__side--first):has(.roles__side--second)) .roles__label {
			position: absolute;
			clip-path: inset(50%);
			width: 1px;
			height: 1px;
			margin: 0;
			overflow: hidden;
		}
	}
	@container partnership (width < 30rem) {
		.roles__name:where([data-long]) {
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
		}
	}
	@container partnership (width < 21rem) {
		.roles__labels {
			display: none;
		}
		.roles__side {
			grid-column: 1 / -1;
			padding-inline: 0;
		}
	}
	@container partnership (width >= 48rem) {
		.roles__sheet {
			padding-block-start: var(--so-space-3xl);
		}
		.roles__labels:where(:not(:first-child)) {
			padding-block-start: var(--so-space-3xl);
		}
		:where(.roles--layout-default) .roles__task {
			font-family: var(--so-text-lead-family);
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
			font-weight: var(--so-text-lead-weight);
			letter-spacing: var(--so-text-lead-tracking);
			text-transform: var(--so-text-lead-transform, none);
		}
		:where(.roles--layout-default[data-outcome="band"]) .roles__outcome {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform, none);
		}
	}
	@media print {
		.roles__stage {
			break-inside: avoid;
		}
		.roles__outcome {
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
	}
</style>
