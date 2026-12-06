<script>
	/**
	 * Callout box, plain: an icon, an optional eyebrow, a heading, a sentence or two and an optional button, set apart
	 * as one note. Its tone is a modifier class for the theme to design, and it has nothing around it for the column,
	 * slot or design it is placed in. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		icon = 'info',
		eyebrow = '',
		heading = 'A short heading',
		headingLevel = 'h3',
		text = 'A sentence or two about the note, offer or next step.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['callout', `callout--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(icon)}<SoIcon name={icon} class={['callout__icon', so_o?.icon]} />{/if}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="callout__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(text)}<p data-so-text={so_text?.('text')} class={['callout__text', so_o?.text]}>{text}</p>{/if}
	{#if has(actionLabel)}
		<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['callout__action', so_o?.action]}>{actionLabel}</SoLink>
	{/if}
</div>
