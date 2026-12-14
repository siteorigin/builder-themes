<script>
	/** A process in order. Only steps with content advance the count. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		steps,
		actionLabel = '',
		actionLink = null,
		markerStyle = 'icon',
		actionStyle = 'primary',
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

	/** Each step's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!so_editing && !hasIntro && !has(steps) && !(has(actionLabel) && has(actionLink))}
	data-marker={markerStyle}
	data-editing={so_editing || undefined}
	class={['steps', 'so-section', `steps--tone-${variant_tone}`, `steps--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['steps__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['steps__side', so_o?.introSide]}>
				<div class={['steps__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="steps__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['steps__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['steps__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if has(steps)}
			<ol class={['steps__list', so_o?.list]}>
				{#each steps as item, i (item.id)}
					{#if so_editing || has(item.title) || has(item.description) || has(item.timing) || (has(item.linkLabel) && has(item.link))}
						<li class={['steps__step', so_o?.step, so_oi?.[item.id]?.step]}>
							{#if markerStyle !== 'none'}
								<div class="steps__track" aria-hidden="true">
									<div class={['steps__marker', so_o?.marker, so_oi?.[item.id]?.marker]}>
										{#if markerStyle === 'icon'}<SoIcon name={item.icon} />{:else}{i + 1}{/if}
									</div>
								</div>
							{/if}
							<div class="steps__body">
								{#if has(item.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('steps.title', item.id)} class={['steps__title', so_o?.stepTitle, so_oi?.[item.id]?.stepTitle]}>{item.title}</svelte:element>
								{/if}
								{#if has(item.timing)}
									<p data-so-text={so_text?.('steps.timing', item.id)} class={['steps__timing', so_o?.timing, so_oi?.[item.id]?.timing]}>{@render prose(item.timing)}</p>
								{/if}
								{#if has(item.description)}
									<p data-so-text={so_text?.('steps.description', item.id)} class={['steps__text', so_o?.stepText, so_oi?.[item.id]?.stepText]}>{@render prose(item.description)}</p>
								{/if}
								{#if has(item.linkLabel) && (has(item.link) || so_editing)}
									<SoLink data-so-text={so_text?.('steps.linkLabel', item.id)} link={item.link} appearance="text" class={['steps__link', so_o?.stepLink, so_oi?.[item.id]?.stepLink]}>{item.linkLabel}</SoLink>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if has(actionLabel) && (has(actionLink) || so_editing)}
			<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={actionStyle} class={['steps__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.steps--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.steps--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.steps--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The Container's split, in the split layout: how many of twelve columns the heading takes beside the steps. */
	:where(.steps__inner) {
		--steps-split: 5;
	}
	@media (min-width: 768px) {
		:where(.steps--layout-split .steps__inner) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.steps--layout-split .steps__inner > .steps__side) {
			grid-column: span var(--steps-split);
			min-width: 0;
		}
		:where(.steps--layout-split .steps__inner > .steps__list) {
			grid-column: span calc(12 - var(--steps-split));
			min-width: 0;
		}
	}
</style>
