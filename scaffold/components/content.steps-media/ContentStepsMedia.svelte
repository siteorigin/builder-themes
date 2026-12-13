<script>
	/** A grouped set of native disclosures. The stage follows the open step when every step has a picture. */
	import { tick } from 'svelte';
	import { activeItem, has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		steps,
		startStep = 1,
		numbered = false,
		imageShape = 'landscape',
		stickyPicture = true,
		so_editing = false,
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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// Leave out rows that would have no name or nothing to open. Keep them in the editor to fill in.
	const entries = $derived(steps.filter((step) => so_editing || (
		has(step.title) && (has(step.description) || has(step.image) || (has(step.linkLabel) && has(step.link)))
	)));
	const expanded = $derived(variant_layout === 'expanded');
	const staged = $derived((variant_layout === 'default' || variant_layout === 'media-first') &&
		entries.every((step) => so_editing || has(step.image)));

	let chosen = $state(null);
	const open = $derived(activeItem(entries, chosen, Math.max(0, startStep - 1)));

	// Closing a long step above a new one can lift its title behind the header.
	// Leave scrolling to the visitor unless the title would disappear.
	async function choose(id, event) {
		const trigger = event.currentTarget;
		if (expanded || id === open) return;
		event.preventDefault();
		const before = trigger.getBoundingClientRect().top;
		chosen = id;
		await tick();
		const after = trigger.getBoundingClientRect().top;
		const offset = parseFloat(getComputedStyle(trigger).scrollMarginTop) || 0;
		if (after < before && after < offset) trigger.scrollIntoView({ block: 'start', behavior: 'instant' });
	}

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!so_editing && !hasIntro && !entries.length}
	data-numbered={numbered || undefined}
	data-shape={imageShape}
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length}
			<div class={['tour__layout', so_o?.layout]} class:tour__layout--staged={staged}>
				<ol class={['tour__steps', so_o?.list]}>
					{#each steps as step, i (step.id)}
						{#if entries.some((entry) => entry.id === step.id)}
							<li class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]}>
								<details
									class="tour__entry"
									name={expanded ? undefined : `tour-${uid}`}
									open={expanded || open === step.id}
									ontoggle={(event) => { if (!expanded && event.currentTarget.open) chosen = step.id; }}
								>
									<summary class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]} onclick={(event) => choose(step.id, event)}>
										{#if numbered}{i + 1} {/if}<span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">{step.title}</span>
									</summary>
									<div class={['tour__details', so_o?.stepDetails, so_oi?.[step.id]?.stepDetails]}>
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
										{#if !staged && (has(step.image) || so_editing)}
											<figure class={['tour__inline', so_o?.inlinePicture, so_oi?.[step.id]?.inlinePicture]}>
												<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
											</figure>
										{/if}
										{#if has(step.linkLabel) && (has(step.link) || so_editing)}
											<SoLink link={step.link} appearance="text" class={['tour__link', so_o?.stepLink, so_oi?.[step.id]?.stepLink]} data-so-text={so_text?.('steps.linkLabel', step.id)}>{step.linkLabel}</SoLink>
										{/if}
									</div>
								</details>
							</li>
						{/if}
					{/each}
				</ol>
				{#if staged}
					<div class={['tour__stage', stickyPicture && 'tour__stage--sticky', so_o?.stage]}>
						{#each steps as step (step.id)}
							{#if entries.some((entry) => entry.id === step.id)}
								<figure class={['tour__figure', open !== step.id && 'so-state-off']}>
									<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
								</figure>
							{/if}
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Steps and picture part's split: how many of twelve columns the steps take beside the picture. Plainly: side
	 * by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.tour__layout) {
		--tour-split: 6;
	}
	@media (min-width: 768px) {
		:where(.tour__layout--staged) {
			display: flex;
		}
		:where(.tour__layout--staged > .tour__steps) {
			flex: var(--tour-split) 1 0;
			min-width: 0;
		}
		:where(.tour--layout-media-first .tour__steps) {
			order: 1;
		}
		:where(.tour__layout--staged > .tour__stage) {
			flex: calc(12 - var(--tour-split)) 1 0;
			min-width: 0;
		}
	}
</style>
