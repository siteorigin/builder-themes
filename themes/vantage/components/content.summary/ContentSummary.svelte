<script>
	/** The opening words and the rest are one sentence. Either can stand alone. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Key points',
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
			<ol class={['points__list', so_o?.list]}>
				{#each points as item, i (item.id)}
					{#if has(item.title) || has(item.text) || (has(item.linkLabel) && has(item.link)) || so_editing}
						<li class={['points__item', so_o?.point, so_oi?.[item.id]?.point]}>
							{#if numbered}{i + 1} {/if}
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
	:where(.points--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.points--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.points--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
