<script>
	/**
	 * Inner pages keep a compact opening. The breadcrumb and title always lead the markup.
	 * A photograph can stand beside the words or below them. On a phone the words come first.
	 * Without a photograph there is no second column. Reading keeps both at the text measure.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Volunteering with Open Hands',
		headingLevel = 'h1',
		lead = 'What the roles involve, how much time they take, and how to start.',
		showBreadcrumbs = false,
		image = { src: null, alt: '' },
		caption = '',
		pictureShape = 'landscape',
		variant_tone = 'muted',
		variant_layout = 'default',
		so_eager = false,
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead));
	const pictured = $derived(has(image));
	const beside = $derived(hasContent && pictured && (variant_layout === 'default' || variant_layout === 'start'));
	const sizes = $derived(beside ? '(min-width: 768px) 58vw, 100vw' : '100vw');
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

{#if hasContent || pictured || so_editing}
<section
	class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${variant_layout}`, `intro--picture-${pictureShape}`, beside && 'intro--beside', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__title-side', so_o?.titleSide]}>
				<div class={['intro__content', so_o?.content]}>
					{#if steps.length}
						<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
						<nav class="intro__breadcrumb" aria-labelledby={nameId}>
							<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
							<ol class="intro__crumbs">
								{#each steps as step, i (i)}
									<li class="intro__crumb">
										{#if i < steps.length - 1}
											<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
										{:else}
											<span class="intro__crumb-here" aria-current="page">{step.name}</span>
										{/if}
									</li>
								{/each}
							</ol>
						</nav>
					{/if}
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if pictured}
			<figure class={['intro__figure', so_o?.figure]}>
				<div class={['intro__frame', so_o?.frame]}>
					<SoImage {image} {sizes} eager={so_eager} class={['intro__image', so_o?.image]} />
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['intro__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	/* A deliberately compact band (docs/DESIGN.md §3.3: a page introduction may set its own padding): half a
	   section's air above and below, and no more height than its words need. */
	.intro {
		--intro-label: var(--so-color-brand);
		--intro-muted: var(--so-color-muted);
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The ground a page opens on, the same as the home page's opening and, in some looks, the header's. */
	.intro:where(.intro--tone-muted) {
		--intro-label: var(--so-color-board-link, var(--so-color-brand));
		--intro-muted: var(--so-color-on-opening-muted, var(--so-color-muted));
		--so-surface-ink: var(--so-color-on-opening, var(--so-color-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.intro:where(.intro--tone-inverse) {
		--intro-label: var(--so-color-accent);
		--intro-muted: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the page's content width; the words hold a narrower measure of their own. */
	.intro__inner {
		--intro-title: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.intro__inner:where(.intro--layout-reading *) {
		max-width: var(--so-container-reading);
	}

	.intro__title-side {
		min-width: 0;
	}

	/* The Content part: a column on the start edge. Its gap is the label to title step; the lead's own top margin is
	   the step after it. */
	.intro__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: 54rem;
		overflow-wrap: anywhere;
	}

	/* The trail: small, muted, with a chevron between steps drawn by CSS (so it mirrors and is never read aloud). Each
	   link is a 44 px target, pulled back into the band's air so the compact band stays compact. */
	.intro__breadcrumb {
		max-width: 100%;
		margin-block: calc(-1 * var(--so-space-xs)) 0;
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-2xs);
	}
	.intro__crumb {
		display: flex;
		align-items: center;
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--intro-muted);
	}
	/* The chevron ends the step before it, so a trail that wraps never starts a line with a stray chevron. */
	.intro__crumb:where(:not(:last-child))::after {
		content: '';
		flex: none;
		width: 0.38em;
		height: 0.38em;
		border-top: 1px solid;
		border-inline-end: 1px solid;
		transform: rotate(45deg);
		margin-inline-start: var(--so-space-2xs);
	}
	.intro__crumb:where(:not(:last-child):dir(rtl))::after {
		transform: rotate(-45deg);
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		margin-inline: calc(-1 * var(--so-space-xs));
		padding-inline: var(--so-space-xs);
		color: inherit;
		text-decoration: none;
	}
	.intro__crumb-here {
		color: inherit;
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.intro--tone-inverse) .intro__crumb-here {
		color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: var(--intro-label);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		:where(.intro--tone-inverse) .intro__crumb-link:where(:hover) {
			color: var(--so-color-on-inverse);
		}
	}

	.intro__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--intro-label);
	}

	/* The title is the page's h1: the section-title style a step up (docs/DESIGN.md §3.1: a page title 40 to 60 px, a
	   section title 30 to 44), so it always outranks the sections below it, and still well under the home page's
	   statement, which keeps the introduction compact and leaves the first screen to what the visitor came for. */
	.intro__heading {
		max-width: min(100%, 20em);
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}

	.intro__lead {
		max-width: min(100%, 34em);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--intro-muted);
	}

	.intro__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	.intro__frame {
		overflow: clip;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	:where(.intro__frame) :global(.intro__image) {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.intro--picture-square .intro__frame) :global(.intro__image) {
		aspect-ratio: 1;
	}
	:where(.intro--picture-wide .intro__frame) :global(.intro__image) {
		aspect-ratio: 3 / 1;
	}
	.intro__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--intro-muted);
		overflow-wrap: anywhere;
	}
	@media (min-width: 768px) {
		.intro {
			padding-block: var(--so-space-2xl);
		}
		:where(.intro--beside) .intro__inner {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xl);
		}
		:where(.intro--beside.intro--layout-start) .intro__inner {
			flex-direction: row-reverse;
		}
		:where(.intro--beside) .intro__title-side {
			flex: var(--intro-title) 1 0;
		}
		:where(.intro--beside) .intro__figure {
			flex: calc(12 - var(--intro-title)) 1 0;
		}
	}
</style>
