<script>
	/**
	 * Vantage's inner page opening: a mist band holding the page's title, set light with an optional bold turn on a line
	 * of its own, and a sentence under it (or beside it). With a close picture, or a short fact, a detail circle crosses
	 * the band's lower edge at the end of the row, half on the band and half on the page below; with neither it is left
	 * out and the band closes up. On the page's own ground a hairline marks the edge the circle crosses. With Breadcrumbs
	 * on, the trail from Home to the page sits above the title.
	 */
	import { page } from '$app/state';
	import { onMount, getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		carryTitle = false,
		session = '',
		otherLabel = '',
		otherLink = null,
		heading = 'Page title',
		turn = '',
		headingLevel = 'h1',
		lead = '',
		detail = { src: null, alt: '' },
		detailFact = '',
		actionLabel = '',
		actionLink = null,
		showBreadcrumbs = false,
		variant_tone = 'muted',
		variant_layout = 'default',
		titleSize = 'regular',
		headingEntrance = 'none',
		showRule = false,
		ruleColor = 'var(--so-color-accent)',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing = false,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const titled = $derived(has(heading) || has(turn));
	// The page's next step sits with its description, so the arrival answers and offers the way on in one screen.
	const alternative = $derived(has(otherLabel) && (has(otherLink) || so_editing));
	const acting = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || titled || has(lead) || acting || alternative || (!detail?.src && has(detailFact)));
	const pictured = $derived(!!detail?.src);
	/*
	 * The disc holds a short code (A1, 1 copy, 6 kW) and nothing longer, which it would cut or shrink: a longer fact is
	 * a line on the band under the title instead, and there is no disc.
	 */
	const shortFact = $derived(String(detailFact ?? '').trim().length <= 7 && String(detailFact ?? '').trim().split(/\s+/).length <= 2);
	const fact = $derived(!pictured && has(detailFact) && shortFact);
	const factLine = $derived(!pictured && has(detailFact) && !shortFact);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;

	let live = $state(false);
	onMount(() => { live = true; });

	// Only a local enquiry link receives a suggested subject. Keep the destination’s fragment.
	function enquiry(link, title) {
		if (!link?.href?.startsWith('/') || link.href.startsWith('//')) return link;
		const [path, hash] = link.href.split('#');
		// A visitor who landed at the top of the form page can still use its section link.
		const jumping = live && hash && path.replace(/\/$/, '') === page.route.id;
		const subject = carryTitle ? title : jumping && page.url.searchParams.get('enquiry')?.slice(0, 180);
		if (!subject) return link;
		const reminder = carryTitle && has(session) ? '&session=' + encodeURIComponent(session) : '';
		const separator = path.includes('?') ? '&' : '?';
		return { ...link, href: path + separator + 'enquiry=' + encodeURIComponent(subject) + reminder + (hash ? '#' + hash : '') };
	}
</script>

<section
	class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${variant_layout}`, `intro--size-${titleSize}`, (pictured || fact) && 'intro--detailed', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', so_o?.content]}>
				{#if steps.length || has(eyebrow) || titled || factLine}
					<div class={['intro__title', so_o?.title]}>
						{#if steps.length}
							<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
							<nav class={['intro__breadcrumb', so_o?.breadcrumb]} aria-labelledby={nameId}>
								<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
								<ol class="intro__crumbs">
									{#each steps as step, i (i)}
										<li class="intro__crumb">
											{#if i < steps.length - 1}
												<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
											{:else}
												<!-- The page's own name follows as its title: said to a screen reader here, not shown twice. -->
												<span aria-current="page" class="so-visually-hidden">{step.name}</span>
											{/if}
										</li>
									{/each}
								</ol>
							</nav>
						{/if}
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if titled}
							<svelte:element this={headingLevel} data-appear={headingEntrance === 'words' ? 'words' : undefined} class={['intro__heading', so_o?.heading]}>
								{#if has(heading)}<span data-so-text={so_text?.('heading')} class="intro__statement">{heading}</span>{/if}
								{#if has(turn)}<strong data-so-text={so_text?.('turn')} class={['intro__turn', so_o?.turn]}>{turn}</strong>{/if}
							</svelte:element>
						{/if}
						{#if factLine}<p data-so-text={so_text?.('detailFact')} class={['intro__fact', so_o?.detail]}>{detailFact}</p>{/if}
					</div>
				{/if}
				{#if has(lead) || acting || alternative}
					<div class={['intro__description', so_o?.description]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if acting}
							<SoLink data-so-text={so_text?.('actionLabel')} link={enquiry(actionLink, heading)} appearance="primary" class={['intro__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
						{#if alternative}
							<SoLink data-so-text={so_text?.('otherLabel')} link={otherLink} appearance="text" class="intro__action">{otherLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if showRule && hasContent}
			<hr class="intro__rule" aria-hidden="true" style:border-color={ruleColor} />
		{/if}
	</div>
	{#if pictured}
		<div class={['intro__detail', so_o?.detail]}>
			<SoImage image={detail} eager={so_eager} sizes="10rem" frame={so_px?.detail} class="intro__detail-media" />
		</div>
	{:else if fact}
		<p data-so-text={so_text?.('detailFact')} class={['intro__detail', 'intro__detail--fact', so_o?.detail]}><span>{detailFact}</span></p>
	{/if}
</section>

<style>
	/* Each tone paints its ground. The circle's ring is the page's own colour, so it reads as cut from the page below. */
	.intro {
		--intro-ground: var(--so-color-background);
		--intro-detail: max(var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)), calc(var(--so-space-detail, clamp(8.25rem, 4.15rem + 18.25vw, 18.75rem)) * 0.42));
		--intro-ring: var(--so-space-detail-ring, 6px);
		--intro-edge: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		position: relative;
		/* An inner page's arrival is a compact band, so its answer and the first decision under it share the screen. */
		padding-block: var(--so-space-2xl);
		background-color: var(--intro-ground);
		color: var(--so-color-text);
	}
	.intro:where(.intro--tone-muted) { --intro-ground: var(--so-color-surface-alt); }
	.intro:where(.intro--tone-inverse) { --intro-ground: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	/* On the page's own ground the edge the circle crosses is a hairline. */
	.intro:where(.intro--tone-default.intro--detailed) { border-block-end: 1px solid var(--so-color-border); }

	.intro__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.intro__content { --intro-share: 7; display: grid; gap: var(--so-space-lg) var(--so-grid-gutter); }
	.intro__title { min-width: 0; }
	.intro__description { min-width: 0; }

	/* The trail back up to Home: small, quiet, a slash between steps. */
	.intro__breadcrumb { margin-block-end: var(--so-space-lg); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	.intro__crumbs { display: flex; flex-wrap: wrap; gap: var(--so-space-2xs) 0; margin: 0; padding: 0; list-style: none; }
	.intro__crumb { color: var(--so-color-muted); }
	:where(.intro--tone-inverse) .intro__crumb { color: color-mix(in srgb, currentColor 78%, transparent); }
	:where(.intro--tone-inverse) .intro__crumb:where(:last-child) { color: var(--so-color-on-inverse); }
	.intro__crumb:where(:not(:last-child))::after { content: '/'; margin-inline: var(--so-space-xs); opacity: 0.6; }
	/* The last step shown is the way back up, so it ends without a slash. */
	.intro__crumb:where(:nth-last-child(2))::after { content: none; }
	.intro__crumb-link { display: inline-block; padding-block: var(--so-space-2xs); color: var(--so-surface-ink, var(--so-color-brand)); text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 40%, transparent); text-underline-offset: 0.2em; }
	/* On a phone each step is a full finger's width and height. */
	@media (max-width: 767.98px) {
		.intro__crumb-link { display: inline-flex; align-items: center; min-width: 2.75rem; min-height: 2.75rem; padding-block: 0; }
	}

	/* A fact too long for the disc: a line of the title's own ink under it, as plain as the lead. */
	.intro__fact { margin: var(--so-space-sm) 0 0; font-size: var(--so-text-body-size); font-weight: var(--so-text-eyebrow-weight); line-height: 1.35; overflow-wrap: anywhere; }
	.intro__eyebrow {
		margin: 0 0 var(--so-space-sm);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* The title, light, and its turn, bold on a line of its own. */
	.intro__heading {
		margin: 0;
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	:where(.intro--size-compact) .intro__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.intro--size-large) .intro__heading {
		max-width: 13em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.intro__statement { display: block; }
	.intro__turn { display: block; font-weight: var(--so-text-turn-weight, 750); }

	.intro__lead {
		margin: 0;
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}

	/* The next step under the description, the one primary action of the arrival. */
	.intro__description { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-lg); }

	.intro__rule { margin: var(--so-space-2xl) 0 0; border: 0; border-block-start: 2px solid; }

	/* Reading column: the words on the width the prose below them reads at. */
	:where(.intro--layout-reading) .intro__content { max-width: var(--so-container-reading); }

	/* Centred: the words on the centre line, the circle under them on the same line. */
	:where(.intro--layout-centered) .intro__content { justify-items: center; text-align: center; }
	:where(.intro--layout-centered) .intro__heading { margin-inline: auto; }
	:where(.intro--layout-centered) .intro__lead { margin-inline: auto; }
	:where(.intro--layout-centered) .intro__crumbs { justify-content: center; }

	/*
	 * Title beside description: the title at the start, the sentence at the end of the row, their last lines level. Only
	 * from desktop width: on a tablet a long sentence beside a short title rises above it, so they stack.
	 */
	@media (min-width: 1024px) {
		:where(.intro--layout-split) .intro__content:where(:has(> .intro__title + .intro__description)) { grid-template-columns: repeat(12, minmax(0, 1fr)); align-items: end; }
		:where(.intro--layout-split .intro__content) > .intro__title { grid-column: span var(--intro-share); }
		:where(.intro--layout-split .intro__content) > .intro__description { grid-column: span calc(12 - var(--intro-share)); }
	}

	/* The detail: a true circle on the band's lower edge, half on each ground. */
	.intro__detail {
		position: absolute;
		z-index: 1;
		inset-block-end: calc(var(--intro-detail) / -2);
		inset-inline-end: calc(var(--intro-edge) + var(--so-space-xl));
		width: var(--intro-detail);
		aspect-ratio: 1;
		margin: 0;
		overflow: hidden;
		border-radius: 50%;
		box-shadow: 0 0 0 var(--intro-ring) var(--so-color-background);
	}
	:global(.intro__detail-media) { display: block; width: 100%; height: 100%; object-fit: cover; }
	.intro__detail:where(.intro__detail--fact) {
		display: grid;
		place-items: center;
		padding: calc(var(--intro-detail) * 0.12);
		background: var(--so-color-disc, var(--so-color-inverse));
		color: var(--so-color-on-disc, var(--so-color-on-inverse));
		font-family: var(--so-font-display);
		font-size: max(var(--so-text-body-size), calc(var(--intro-detail) * 0.2));
		font-weight: var(--so-text-turn-weight, 750);
		line-height: 1.05;
		letter-spacing: var(--so-text-h3-tracking);
		text-align: center;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.intro--tone-inverse) .intro__detail--fact { background: var(--so-color-accent); color: var(--so-color-inverse); }
	:where(.intro--layout-centered) .intro__detail { inset-inline: 0; margin-inline: auto; }
	/* With a circle on its edge the band keeps its last words clear of the circle's upper half. */
	.intro__inner:where(.intro--detailed > *) { padding-block-end: max(0px, calc(var(--intro-detail) / 2 + var(--intro-ring) - var(--so-space-2xl) + var(--so-space-lg))); }
	@media (max-width: 767.98px) {
		.intro__detail { inset-inline-end: var(--intro-edge); }
	}
</style>
