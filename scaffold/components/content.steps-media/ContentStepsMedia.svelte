<script>
	/**
	 * Steps with pictures, plain: an eyebrow, a heading and supporting copy, then a numbered list of steps and a picture
	 * for each (the pictures first with Picture first). It keeps the contract and carries no design: redesign it in the
	 * theme's own language.
	 *
	 * One step is open at a time, the first until the visitor chooses another: its title is a button that opens its
	 * description and shows its picture. The closed ones take so-state-off rather than leaving the page, so they still
	 * print and still show without scripts.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		steps,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();

	/** The step the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(steps, chosen, 0));

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), pictureId(step)].filter(Boolean).join(' ');
</script>

{#snippet pictures()}
	{#each steps as step (step.id)}
		<figure class={['tour__figure', open !== step.id && 'so-state-off']} id={pictureId(step)}>
			<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture]} />
		</figure>
	{/each}
{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class="tour__lead">{lead}</p>{/if}
	{#if variant_layout === 'media-first'}{@render pictures()}{/if}
	{#if has(steps)}
		<ol class="tour__steps">
			{#each steps as step (step.id)}
				<li class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]}>
					<SoLink
						data-so-text={so_text?.('steps.title', step.id)}
						appearance="plain"
						so_control
						class={['tour__trigger', so_o?.stepTitle]}
						onclick={() => (chosen = step.id)}
						aria-expanded={open === step.id}
						aria-controls={controls(step)}
					>{step.title}</SoLink>
					{#if has(step.description)}
						<p
							data-so-text={so_text?.('steps.description', step.id)}
							id={detailsId(step)}
							class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, open !== step.id && 'so-state-off']}
						>{step.description}</p>
					{/if}
				</li>
			{/each}
		</ol>
	{/if}
	{#if variant_layout !== 'media-first'}{@render pictures()}{/if}
</section>
