<script>
	/** Read one stage at a time. Each task carries its role name even when the two names also head the columns. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'The process',
		headingLevel = 'h2',
		lead = '',
		firstLabel = 'First role',
		secondLabel = 'Second role',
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
					{#if has(firstLabel)}<p data-so-text={so_text?.('firstLabel')} class={['roles__name', 'roles__name--first', so_o?.firstLabel]}>{firstLabel}</p>{/if}
					{#if has(secondLabel)}<p data-so-text={so_text?.('secondLabel')} class={['roles__name', 'roles__name--second', so_o?.secondLabel]}>{secondLabel}</p>{/if}
				</div>
			{/if}
			<ol class={['roles__list', so_o?.list]}>
				{#each stages as item, i (item.id)}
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
	:where(.roles--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.roles--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.roles--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
