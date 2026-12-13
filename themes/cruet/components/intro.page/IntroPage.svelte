<script>
	/**
	 * Page introduction: how an inner page opens. Every layout carries the same parts (breadcrumb, eyebrow, title,
	 * description, links to the page's own parts, up to eight facts, a picture) and arranges them another way:
	 *
	 * - Ruled title: the title over a masthead's double rule, the description under it, as on a printed menu.
	 * - Title page: everything centred between two double rules, like a menu's cover; a picture runs wide beneath instead.
	 * - Beside a picture: the title on the ground, the picture from the header to the window's edge beside it.
	 * - Wide picture: the picture across the window, and under it one band with the title at the start and the words
	 *   and facts at the end.
	 * - Stepped picture: the same picture, the title's ground stepping up into its lower corner like a card tucked in.
	 * - Poster: the title as large as its words allow, the facts in the theme's service band under it.
	 * - From above: a table seen from straight above, whole; its cloth fades into the page and the title is set on it.
	 * - Pulled-out chair: the company at the table across the window, and one chair coming down out of the picture onto
	 *   the page, the title at one side of it and the words at the other. The foot of the cutout is clear but for the chair. Other pictures sit above the words.
	 * - Open hatch: the title as large as its words allow, and under it the picture as what is seen through a truck's
	 *   hatch: the lifted door over it, a frame round it, the counter along its foot. The words follow below.
	 * - Wing mirror: the picture is what a truck's wing mirror shows, held in from the window's edge on its arms, the title
	 *   above it and the words beside it. Without a picture there is no mirror.
	 * - Back of the truck: the title and the facts painted on the rear of a truck standing on the service colour, the links
	 *   its two doors, over the bumper and the wheels. A picture, if it has one, follows below.
	 * - Board: the title at the start, the facts ruled off one under another at the end, as a counter board lists them.
	 *
	 * Without a picture or facts each layout closes up around what it has. Long titles give way to their column,
	 * down to a readable minimum, then wrap.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'The menu',
		heading = 'What we are cooking this week',
		headingLevel = 'h1',
		lead = 'A short menu that changes with the market, written out the way we write it in the kitchen. Tell us about anything you cannot eat and we will plan around it.',
		showBreadcrumbs = false,
		chairPicture = 'auto',
		showTruckLabels = false,
		links = [],
		facts = [],
		image = { assetId: null, alt: '' },
		variant_tone = 'muted',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_eager = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// The links to the page's parts that have both a label and somewhere to go.
	const jumps = $derived(Array.isArray(links) ? links.filter((item) => has(item?.linkLabel) && has(item?.link)) : []);
	// A lone link is a text link with its arrow, but on the truck it is still a door.
	const oneLink = $derived(jumps.length === 1 && variant_layout !== 'rear');
	const shown = $derived(Array.isArray(facts) ? facts.filter((item) => has(item?.text)) : []);
	const pictured = $derived(has(image));
	const headingPresent = $derived(has(eyebrow) || has(heading) || steps.length > 0);
	const hasContent = $derived(headingPresent || has(lead) || jumps.length > 0);
	const photoOnly = $derived(pictured && !hasContent && !shown.length);
	// The clear strip either side of the chair belongs to the 16:7 artwork, not to a replacement photograph.
	const seated = $derived(variant_layout === 'chair' && pictured && !photoOnly && chairPicture === 'auto'
		&& image.height > 0 && Math.abs(image.width / image.height - 16 / 7) < 0.01);
	// Where the picture goes: across the window before the title, to the window's edge beside it, or within the page under it.
	const place = $derived(!pictured ? 'none' : ['picture', 'step', 'table', 'chair'].includes(variant_layout) ? 'first' : ['split', 'split-start', 'poster'].includes(variant_layout) ? 'beside' : 'under');
	// The letters of the title's longest word, and of half the title: what the large layouts size it by.
	const word = $derived(Math.max(1, ...String(heading ?? '').split(/\s+/).map((part) => part.length)));
	const half = $derived(Math.max(word, Math.ceil(String(heading ?? '').trim().length / 2)));
	/** The two layouts that set the words and the picture in halves of the window. */
	const paired = $derived(place === 'beside' && variant_layout !== 'poster');
	/** The board's title and facts, each in a column of its own from desktop up. */
	const boarded = $derived(variant_layout === 'board' && hasContent && shown.length > 0);
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
	const headingId = `so-intro:${uid}`;
</script>

{#snippet picture()}
	<!-- With the chair cutout the words stand in the clear foot of the picture, so its shape is fixed and it offers no crop. -->
	<figure class={['intro__figure', !seated && so_o?.figure]}>
		<SoImage {image} eager={so_eager} sizes={place === 'beside' ? '(min-width: 1024px) 50vw, 100vw' : '100vw'} class={['intro__image', !seated && so_o?.media]} />
	</figure>
{/snippet}

{#snippet details()}
	<ul class={['intro__facts', so_o?.facts]} role="list">
		{#each facts as item (item.id)}
			{#if has(item.text)}
				<li class={['intro__fact', so_o?.fact]}>
					{#if has(item.label)}<p data-so-text={so_text?.('facts.label', item.id)} class={['intro__fact-label', so_o?.factLabel]}>{item.label}</p>{/if}
					<p class={['intro__fact-text', so_o?.factText]}>
						<SoLink link={item.link} appearance="plain" class="intro__fact-link">
							<bdi dir={/^[+()\p{Nd} .:–-]+$/u.test(item.text) ? 'ltr' : 'auto'} data-so-text={so_text?.('facts.text', item.id)}>{item.text}</bdi>
						</SoLink>
					</p>
				</li>
			{/if}
		{/each}
	</ul>
{/snippet}

{#snippet ways()}
	<!-- Named by the page's title, in its own language. -->
	<nav class={['intro__contents', oneLink && 'intro__contents--one', so_o?.links]} aria-labelledby={has(heading) ? headingId : undefined}>
		<ul class={['intro__jumps', so_o?.jumps]} role="list">
			{#each links as item (item.id)}
				{#if has(item.linkLabel) && has(item.link)}
					<li class="intro__jump-item">
						<SoLink data-so-text={so_text?.('links.linkLabel', item.id)} link={item.link} appearance="text"
							class={[oneLink ? 'intro__go' : 'intro__jump', so_o?.jump]}>
							{#if !oneLink}<span aria-hidden="true" class="intro__diamond so-link__icon"></span>{/if}{item.linkLabel}
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	</nav>
{/snippet}

{#snippet crumbs()}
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
							<span aria-current="page">{step.name}</span>
						{/if}
					</li>
				{/each}
			</ol>
		</nav>
	{/if}
{/snippet}

{#snippet titleLines()}
	{@render crumbs()}
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} id={headingId} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
{/snippet}

{#snippet title()}
	<div class={['intro__content', so_o?.content]}>
		{#if seated && headingPresent}
			<div class="intro__chair-title">{@render titleLines()}</div>
		{:else}
			{@render titleLines()}
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if jumps.length}{@render ways()}{/if}
	</div>
{/snippet}

{#snippet words()}
	<div class={['intro__inner', so_o?.container]}>
		{#if boarded}
			<div class={['intro__board-title', so_o?.titleColumn]}>{@render title()}</div>
			<div class={['intro__board-facts', so_o?.factsColumn]}>{@render details()}</div>
		{:else}
			{#if hasContent}{@render title()}{/if}
			{#if shown.length && variant_layout !== 'poster'}{@render details()}{/if}
		{/if}
		{#if place === 'under'}{@render picture()}{/if}
	</div>
{/snippet}

<section
	hidden={!hasContent && !shown.length && !pictured && !so_editing}
	class={[
		'intro', 'so-section',
		`intro--tone-${variant_tone}`,
		!photoOnly && `intro--layout-${variant_layout}`,
		!photoOnly && `intro--picture-${place}`,
		seated && 'intro--seated',
		showTruckLabels && 'intro--labelled',
		(variant_tone === 'default' || (variant_layout === 'poster' && shown.length > 0)) && 'intro--spacing-none',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style:--intro-word={word} style:--intro-half={half} style:--intro-number={variant_layout === 'corner' ? Math.max(1.75, String(eyebrow ?? '').trim().length) : undefined}
>
	{#if photoOnly}
		<div class={['intro__inner', 'intro__photo', so_o?.container]}>{@render picture()}</div>
	{:else}
		{#if place === 'first'}{@render picture()}{/if}
		{#if variant_layout === 'rear'}
			<div class={['intro__inner', so_o?.container]}>
				<div class="intro__truck">
					{#if headingPresent}<div class={['intro__content', so_o?.content]}>{@render titleLines()}</div>{/if}
					{#if shown.length}{@render details()}{/if}
					{#if jumps.length}{@render ways()}{/if}
				</div>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if pictured}{@render picture()}{/if}
			</div>
		{:else if variant_layout === 'corner'}
			<!-- The address on the building itself: the number on its narrow face and the street's name on its broad one. -->
			{#if headingPresent || pictured}
				<div class="intro__wall">
					{@render crumbs()}
					<div class={['intro__content', 'intro__painted', so_o?.content]}>
						{#if has(eyebrow)}<div class="intro__face"><p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p></div>{/if}
						{#if has(heading)}
							<div class="intro__face intro__face--broad"><svelte:element this={headingLevel} id={headingId} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element></div>
						{/if}
					</div>
					{#if pictured}{@render picture()}{/if}
				</div>
			{/if}
			{#if has(lead) || shown.length || jumps.length}
				<div class={['intro__inner', 'intro__arrive', so_o?.container]}>
					{#if has(lead) || jumps.length}
						<div class={['intro__beside', shown.length && so_o?.arrivalDirections]}>
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
							{#if jumps.length}{@render ways()}{/if}
						</div>
					{/if}
					{#if shown.length}<div class={['intro__hours', so_o?.arrivalHours]}>{@render details()}</div>{/if}
				</div>
			{/if}
		{:else if variant_layout === 'mirror'}
			<div class={['intro__inner', so_o?.container]}>
				{#if headingPresent}<div class={['intro__content', so_o?.content]}>{@render titleLines()}</div>{/if}
				{#if pictured}<div class="intro__mirror">{@render picture()}</div>{/if}
				{#if has(lead) || shown.length || jumps.length}
					<div class="intro__beside">
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if shown.length}{@render details()}{/if}
						{#if jumps.length}{@render ways()}{/if}
					</div>
				{/if}
			</div>
		{:else if paired}
			<div class={['intro__pair', so_o?.picturePair]}>
				<div class={['intro__words', so_o?.wordsColumn]}>{@render words()}</div>
				<div class={['intro__side', so_o?.pictureColumn]}>{@render picture()}</div>
			</div>
		{:else}
			{@render words()}
			{#if place === 'beside'}{@render picture()}{/if}
		{/if}
		{#if shown.length && variant_layout === 'poster'}<div class={['intro__strip', so_o?.factsStrip]}>{@render details()}</div>{/if}
	{/if}
</section>

<style>
	/* Each tone paints its ground and its inks. The default is the opening ground the header stands on, so an inner page
	   begins as its home page does. The title rule is the ground's text colour, its
	   hairline the same ink at 40% (the share the other masthead rules take), so it holds on the tan band too. */
	:where(.intro--tone-default) {
		--intro-ground: var(--so-color-opening, var(--so-color-background));
		--intro-ink: var(--so-color-on-opening, var(--so-color-text));
		--intro-quiet: var(--so-color-opening-muted, var(--so-color-muted));
		--intro-label: var(--so-color-opening-accent, var(--so-color-brand));
		--intro-mark: var(--so-color-opening-accent, var(--so-color-olive, var(--so-color-muted)));
		--intro-edge: color-mix(in srgb, var(--intro-ink) 40%, transparent);
		background-color: var(--intro-ground);
		color: var(--intro-ink);
	}
	/* No band: the title on the page's own ground, which the first section under it goes on. */
	:where(.intro--tone-page) {
		--intro-ground: var(--so-color-background);
		--intro-ink: var(--so-color-text);
		--intro-quiet: var(--so-color-muted);
		--intro-label: var(--so-color-brand);
		--intro-mark: var(--so-color-olive, var(--so-color-muted));
		--intro-edge: color-mix(in srgb, var(--so-color-text) 40%, transparent);
		background-color: var(--intro-ground);
		color: var(--so-color-text);
	}
	:where(.intro--tone-muted) {
		--intro-ground: var(--so-color-surface-alt);
		--intro-ink: var(--so-color-text);
		--intro-quiet: var(--so-color-muted);
		--intro-label: var(--so-color-brand);
		--intro-mark: var(--so-color-olive, var(--so-color-muted));
		--intro-edge: color-mix(in srgb, var(--so-color-text) 40%, transparent);
		background-color: var(--intro-ground);
		color: var(--so-color-text);
	}
	:where(.intro--tone-brand) {
		--intro-ground: var(--so-color-service, var(--so-color-brand));
		--intro-ink: var(--so-color-on-service, var(--so-color-on-brand));
		--intro-quiet: var(--intro-ink);
		--intro-label: var(--intro-ink);
		--intro-mark: var(--intro-ink);
		--intro-edge: color-mix(in srgb, var(--intro-ink) 55%, transparent);
		background-color: var(--intro-ground);
		color: var(--intro-ink);
	}
	:where(.intro--tone-inverse) {
		--intro-ground: var(--so-color-inverse);
		--intro-ink: var(--so-color-on-inverse);
		--intro-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--intro-label: var(--so-color-accent);
		--intro-mark: var(--so-color-accent);
		--intro-edge: color-mix(in srgb, var(--so-color-on-inverse) 40%, transparent);
		background-color: var(--intro-ground);
		color: var(--so-color-on-inverse);
	}

	/* A compact band: a page introduction is the one section that sets less room than the standard (DESIGN 3.3). */
	/* How much of the window the poster's picture takes beside its title, in hundredths. */
	.intro {
		--intro-poster-picture-width: 44;
		--intro-wall-split: 29;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-2xl);
	}
	/* How many of eleven shares the title takes beside the facts on the board. */
	.intro__inner {
		--intro-heading-share: 5;
		--intro-arrival-share: 6;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* How far the stepped title rises into the picture, in quarters of the largest space. */
	.intro__content {
		--intro-step-depth: 8;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	/* The breadcrumb: the trail in small muted type, parted by slashes, each link a 44 px target. */
	.intro__breadcrumb {
		max-inline-size: 100%;
		margin-block-end: var(--so-space-sm);
	}
	.intro__crumbs {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		color: var(--intro-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.intro__crumb {
		min-inline-size: 0;
		display: flex;
		align-items: center;
	}
	:where(.intro__crumb + .intro__crumb)::before {
		content: '/';
		margin-inline: var(--so-space-xs);
		color: color-mix(in srgb, currentColor 55%, transparent);
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	:where(.intro__crumb) [aria-current='page'] {
		color: var(--intro-ink);
	}
	/* On a phone the page's own name is the title just below, so the trail ends at the page above it. */
	@media (max-width: 767.98px) {
		.intro__crumb:where(:has([aria-current='page'])) {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
	}

	.intro__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--intro-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	.intro__heading {
		align-self: stretch;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}
	/* The double rule beneath the title: a heavy ink line over a hairline, as under a printed masthead. */
	.intro__heading::after {
		content: '';
		display: block;
		block-size: 6px;
		margin-block-start: var(--so-space-lg);
		border-block-start: 2px solid var(--intro-ink);
		border-block-end: 1px solid var(--intro-edge);
	}

	.intro__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		color: var(--intro-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: balance;
	}

	/* The links to the page's parts: a row between dotted hairlines, an olive diamond before each, as a menu sets its
	   course links. */
	.intro__contents {
		align-self: stretch;
		margin-block-start: var(--so-space-lg);
		border-block: 1px dotted var(--intro-edge);
	}
	/* One link alone is the page's next step, not a list of its parts: the theme's text action with its arrow, no rules. */
	.intro__contents:where(.intro__contents--one) {
		margin-block-start: var(--so-space-sm);
		border-block: 0;
	}
	:where(.intro__jump-item) > :global(.intro__go) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		padding-inline: 0;
		color: var(--intro-ink);
		font-size: var(--so-text-body-size);
	}
	.intro__jumps {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.intro__jump-item) :global(.intro__jump) {
		text-align: start;
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		padding-block: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.3;
		font-weight: var(--so-text-button-weight);
		color: inherit;
		text-decoration-line: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 60%, transparent);
		text-underline-offset: 0.3em;
	}
	.intro__diamond {
		flex: none;
		inline-size: 5px;
		block-size: 5px;
		rotate: 45deg;
		background-color: var(--intro-mark);
	}

	/* The facts: a ruled row for each, its label at the start and what it says beside it, set as a menu line is. */
	.intro__facts {
		padding: 0;
		min-inline-size: 0;
		list-style: none;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		inline-size: 100%;
		margin: var(--so-space-lg) 0 0;
		border-block-end: 1px dotted var(--intro-edge);
	}
	.intro__fact {
		min-inline-size: 0;
		max-inline-size: 100%;
		display: grid;
		grid-template-columns: minmax(0, 7rem) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
		padding-block: var(--so-space-sm);
		border-block-start: 1px dotted var(--intro-edge);
	}
	/* On a phone the rows share their columns, and the labels give way first, so an email address keeps its line. */
	@media (max-width: 767.98px) {
		.intro__facts {
			grid-template-columns: minmax(auto, 7rem) minmax(min-content, 1fr);
			column-gap: var(--so-space-md);
		}
		.intro__fact {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
		}
	}
	.intro__fact-label {
		margin: 0;
		color: var(--intro-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.intro__fact-text {
		min-inline-size: 0;
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-lead-size);
		line-height: 1.25;
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		font-variant-numeric: lining-nums;
		white-space: pre-line;
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
	:where(.intro__fact) .intro__fact-text:where(:only-child) {
		grid-column: 1 / -1;
	}
	/* A linked fact reaches a 44 px target into its row's own padding. */
	:where(.intro__fact-text) :global(:where(a).intro__fact-link) {
		display: inline-block;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		min-block-size: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
		padding-block: var(--so-space-sm);
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
		text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
	}

	:where(.intro__photo) .intro__figure {
		aspect-ratio: 16 / 9;
	}
	/* The picture. Under the title it runs the page's width, inside the theme's mat where it has one. */
	.intro__figure {
		margin: 0;
		overflow: clip;
	}
	:where(.intro__figure) :global(.intro__image) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.intro--picture-under) .intro__figure {
		aspect-ratio: 3 / 2;
		margin-block-start: var(--so-space-xl);
		padding: var(--so-space-mat, 0px);
		border: min(1px, var(--so-space-mat, 0px)) solid var(--intro-edge);
		border-radius: var(--so-radius-sm);
	}
	@media (min-width: 768px) {
		:where(.intro--picture-under) .intro__figure {
			aspect-ratio: 12 / 5;
		}
	}

	/* Every layout but the ruled title sets the title at the display size. Long words shrink to fit until
	   a line break gives a more legible title. */
	:where(.intro:not(.intro--layout-default)) .intro__content {
		container-type: inline-size;
		inline-size: 100%;
	}
	:where(.intro:not(.intro--layout-default)) .intro__heading {
		font-family: var(--so-text-display-family);
		font-size: max(var(--so-text-h3-size), min(var(--so-text-display-size), 100cqi / (var(--intro-word) * 0.6)));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
		text-wrap: balance;
	}
	:where(.intro:not(.intro--layout-default)) .intro__heading::after {
		content: none;
	}

	:where(.intro:not(.intro--layout-default)) .intro__lead {
		margin-block-start: var(--so-space-lg);
	}

	/* Title page: centred, between a double rule and its mirror, as a menu's cover is set. Over a wide picture the
	   picture closes it and the rules go. */
	:where(.intro--layout-centered) .intro__content {
		align-items: center;
		text-align: center;
	}
	:where(.intro--layout-centered) .intro__crumbs,
	:where(.intro--layout-centered) .intro__jumps {
		justify-content: center;
	}
	:where(.intro--layout-centered:not(.intro--picture-under)) .intro__inner::before,
	:where(.intro--layout-centered:not(.intro--picture-under)) .intro__inner::after {
		content: '';
		display: block;
		block-size: 6px;
		border-block-start: 2px solid var(--intro-ink);
		border-block-end: 1px solid var(--intro-edge);
	}
	:where(.intro--layout-centered:not(.intro--picture-under)) .intro__inner::after {
		rotate: 180deg;
	}
	:where(.intro--layout-centered:not(.intro--picture-under)) .intro__content {
		padding-block: clamp(var(--so-space-lg), 3.4vw, var(--so-space-2xl)) clamp(var(--so-space-md), 2.4vw, var(--so-space-xl));
	}
	:where(.intro--layout-centered:not(.intro--picture-under)) .intro__heading {
		font-size: max(var(--so-text-h3-size), min(var(--so-text-display-size) * 1.35, 100cqi / (var(--intro-word) * 0.6)));
	}
	/* On the page's own paper (the Page tone), the next section's own rule closes the cover: none of its own, no second margin. */
	.intro:where(.intro--layout-centered.intro--tone-page:not(.intro--picture-under)) {
		padding-block: var(--so-space-lg) 0;
	}
	:where(.intro--layout-centered.intro--tone-page:not(.intro--picture-under)) .intro__inner::after {
		display: none;
	}
	:where(.intro--layout-centered.intro--tone-page:not(.intro--picture-under)) .intro__content {
		padding-block-end: 0;
	}
	:where(.intro--layout-centered) .intro__contents {
		align-self: center;
		border-block-end: 0;
	}
	:where(.intro--layout-centered) .intro__jumps {
		padding-inline: var(--so-space-lg);
	}
	/* Between the title page's rules the facts need only the line over them. */
	:where(.intro--layout-centered:not(.intro--picture-under)) .intro__facts {
		margin-block-start: 0;
		border-block-end: 0;
	}
	@media (min-width: 768px) {
		:where(.intro--layout-centered, .intro--layout-default, .intro--layout-step, .intro--layout-picture) .intro__facts {
			grid-auto-flow: column;
			grid-auto-columns: minmax(min-content, 1fr);
			grid-template-columns: none;
			border-block: 1px dotted var(--intro-edge);
		}
		:where(.intro--layout-centered, .intro--layout-default, .intro--layout-step, .intro--layout-picture) .intro__fact {
			grid-template-columns: minmax(min-content, 1fr);
			align-content: start;
			row-gap: var(--so-space-2xs);
			padding: var(--so-space-md) clamp(var(--so-space-sm), 2.2vw, var(--so-space-lg));
			border-block-start: 0;
			border-inline-start: 1px dotted var(--intro-edge);
		}
		:where(.intro--layout-default, .intro--layout-step, .intro--layout-picture) .intro__fact:where(:first-child) {
			padding-inline-start: 0;
		}
		:where(.intro--layout-centered, .intro--layout-default, .intro--layout-step, .intro--layout-picture) .intro__fact:where(:first-child) {
			border-inline-start: 0;
		}
		:where(.intro--layout-centered) .intro__fact {
			text-align: center;
		}
		:where(.intro--layout-centered:not(.intro--picture-under)) .intro__facts {
			border-block-end: 0;
		}
	}

	/* The words and the picture, side by side from desktop up: how many of twelve shares the picture takes. */
	.intro__pair {
		--intro-picture-share: 6;
	}
	/* Beside a picture: the picture fills the band from its top to its foot and runs on to the window's edge. */
	:where(.intro--picture-beside, .intro--picture-first) {
		position: relative;
	}
	.intro:where(.intro--picture-beside:not(.intro--layout-poster)) {
		padding-block-end: 0;
	}
	:where(.intro--picture-beside) .intro__figure {
		aspect-ratio: 3 / 2;
		margin-block-start: var(--so-space-xl);
	}
	@media (min-width: 1024px) {
		.intro:where(.intro--picture-beside:not(.intro--layout-poster)) {
			display: grid;
			align-content: stretch;
			min-block-size: clamp(24rem, 62svh, 34rem);
			padding-block: 0;
		}
		.intro__pair {
			display: grid;
			grid-template-columns: minmax(0, 1fr) calc(100% * var(--intro-picture-share) / 12);
		}
		.intro__words {
			grid-area: 1 / 1;
			align-self: center;
			min-inline-size: 0;
			padding-block: var(--so-space-2xl);
		}
		/* The words start at the page's own edge, whatever share of the window they have, and stop short of the picture. */
		:where(.intro__words) .intro__inner {
			--intro-inset: max(0px, (100% * 12 / (12 - var(--intro-picture-share)) - var(--so-container-content) - 2 * var(--so-container-gutter)) / 2);
			inline-size: auto;
			max-inline-size: none;
			margin-inline: var(--intro-inset) 0;
			padding-inline: var(--so-container-gutter) var(--so-space-2xl);
		}
		.intro__side {
			grid-area: 1 / 2;
			display: grid;
			min-inline-size: 0;
		}
		:where(.intro__pair) .intro__figure {
			display: flex;
			min-inline-size: 0;
			aspect-ratio: auto;
			margin: 0;
		}
		/* The picture takes the height the opening gives it, and none of its own. */
		:where(.intro__pair .intro__figure) :global(.intro__image) {
			block-size: 0;
			min-block-size: 100%;
		}
		:where(.intro--layout-split-start) .intro__pair {
			grid-template-columns: calc(100% * var(--intro-picture-share) / 12) minmax(0, 1fr);
		}
		:where(.intro--layout-split-start) .intro__words {
			grid-area: 1 / 2;
		}
		:where(.intro--layout-split-start .intro__words) .intro__inner {
			margin-inline: 0 var(--intro-inset);
			padding-inline: var(--so-space-2xl) var(--so-container-gutter);
		}
		:where(.intro--layout-split-start) .intro__side {
			grid-area: 1 / 1;
		}
	}

	/* Picture first: the picture across the window, the ground under the title stepping up into its lower corner. */
	.intro:where(.intro--picture-first) {
		padding-block-start: 0;
		overflow-x: clip;
	}
	:where(.intro--picture-first) .intro__figure {
		block-size: clamp(14rem, 68vw, 30rem);
	}
	:where(.intro--picture-first) .intro__content {
		padding-block-start: var(--so-space-xl);
	}
	/* From a tablet there is room for the step: the ground behind the words, carried to the window's start edge. */
	@media (min-width: 768px) {
		:where(.intro--picture-first.intro--layout-step) .intro__content {
			position: relative;
			isolation: isolate;
			/* As wide as the words need, and never so short that the picture shows again under it. */
			inline-size: fit-content;
			min-inline-size: min(50%, 30rem);
			max-inline-size: min(80%, 48rem);
			min-block-size: calc(var(--so-space-3xl) * var(--intro-step-depth) / 4);
			margin-block-start: calc(var(--so-space-3xl) * var(--intro-step-depth) / -4);
			padding-inline-end: var(--so-space-xl);
		}
		:where(.intro--picture-first.intro--layout-step) .intro__content::before {
			content: '';
			position: absolute;
			z-index: -1;
			inset-block: 0;
			inset-inline: -100vw 0;
			background-color: var(--intro-ground);
		}
	}

	/* The ruled and the stepped title end on a rule or a short block of words: less room under them than over. */
	.intro:where(.intro--layout-default, .intro--layout-step) {
		padding-block-end: var(--so-space-lg);
	}

	/* One band under the wide picture: the title, then what goes with it at the end, on the title's last line. */
	@media (min-width: 1024px) {
		:where(.intro--picture-first.intro--layout-picture) .intro__figure {
			block-size: clamp(20rem, 58svh, 34rem);
		}
		:where(.intro--picture-first.intro--layout-picture) .intro__content {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
			column-gap: var(--so-space-2xl);
			align-items: end;
		}
		:where(.intro--picture-first.intro--layout-picture) .intro__content > :where(*) {
			grid-column: 1;
		}
		:where(.intro--picture-first.intro--layout-picture) .intro__lead {
			grid-column: 2;
			margin-block: 0 var(--so-space-xs);
		}
		:where(.intro--picture-first.intro--layout-picture) .intro__contents {
			grid-column: 1 / -1;
		}
	}

	/* From above: the picture keeps its whole middle, its foot fades into the page's ground, and the title is set on it. */
	:where(.intro--picture-first.intro--layout-table) .intro__figure {
		position: relative;
		block-size: auto;
		aspect-ratio: 39 / 33;
	}
	:where(.intro--picture-first.intro--layout-table) .intro__figure::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		block-size: 4%;
		background-image: linear-gradient(to top, var(--intro-ground, var(--so-color-background)), transparent);
	}
	:where(.intro--layout-table) .intro__content {
		max-inline-size: none;
		padding-block-start: var(--so-space-sm);
		text-align: center;
	}
	:where(.intro--layout-table) .intro__heading,
	:where(.intro--layout-table) .intro__lead {
		max-inline-size: 36rem;
		margin-inline: auto;
		text-wrap: balance;
	}
	:where(.intro--layout-table) .intro__heading {
		max-inline-size: none;
	}
	:where(.intro--layout-table) :is(.intro__jumps, .intro__crumbs) {
		justify-content: center;
	}
	@media (min-width: 768px) {
		:where(.intro--picture-first.intro--layout-table) .intro__figure {
			aspect-ratio: 16 / 7.1;
		}
	}

	:where(.intro--picture-first.intro--layout-chair:not(.intro--seated)) .intro__figure {
		aspect-ratio: 16 / 7;
		margin-block-end: var(--so-space-lg);
	}
	/* The chair: the clear foot of the picture lies over the page, and the words take their places beside the chair. */
	:where(.intro--seated) .intro__figure {
		block-size: auto;
		aspect-ratio: 39 / 37;
	}
	:where(.intro--seated) .intro__content {
		max-inline-size: none;
		padding-block-start: var(--so-space-xs);
		text-align: center;
	}
	:where(.intro--seated) .intro__lead {
		margin-inline: auto;
		text-wrap: balance;
	}
	:where(.intro--seated) :is(.intro__jumps, .intro__crumbs) {
		justify-content: center;
	}
	@media (min-width: 768px) {
		:where(.intro--seated) .intro__figure {
			aspect-ratio: 16 / 7;
		}
		:where(.intro--seated) .intro__content {
			position: relative;
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			grid-auto-rows: auto;
			column-gap: min(30vw, 50%);
			align-content: start;
			min-block-size: calc(100vw * 0.4375 * 0.36);
			/* The clear foot is 0.36 of the picture's height. */
			margin-block-start: calc(100vw * 0.4375 * -0.36);
			padding-block-start: var(--so-space-lg);
			text-align: start;
		}
		:where(.intro--seated) .intro__content > :where(*) {
			grid-column: 2;
		}
		:where(.intro--seated) .intro__chair-title {
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		:where(.intro--seated) .intro__heading {
			font-size: max(var(--so-text-h3-size), min(var(--so-text-h1-size), 4.4cqi));
			line-height: 1.05;
			text-wrap: balance;
		}
		:where(.intro--seated) .intro__lead {
			margin: 0;
			text-wrap: pretty;
		}
		:where(.intro--seated) :is(.intro__crumbs, .intro__jumps) {
			justify-content: flex-start;
		}
	}

	/* Poster: the title across the page, as large as two lines of it can be. */
	.intro:where(.intro--layout-poster) {
		padding-block: var(--so-space-xl);
	}
	:where(.intro--layout-poster) .intro__heading {
		font-size: max(var(--so-text-h3-size), min(var(--so-text-display-size) * 2.1, 100cqi / (var(--intro-word) * 0.6), max(var(--so-text-display-size), 100cqi / (var(--intro-half) * 0.56))));
		line-height: 0.94;
	}
	:where(.intro--layout-poster) .intro__lead {
		margin-block-start: var(--so-space-lg);
	}
	:where(.intro--layout-poster.intro--picture-beside) .intro__figure {
		margin-block: var(--so-space-lg) 0;
	}
	.intro:where(.intro--layout-poster:has(.intro__strip)) {
		padding-block-end: 0;
	}
	/* Give the taller display faces room above their capitals. */
	:where(.intro--layout-poster, .intro--layout-hatch) .intro__eyebrow {
		margin-block-end: clamp(var(--so-space-md), 2.7vw, var(--so-space-xl));
	}
	/* The service band closes it, in the colours the theme's homepages use for theirs. */
	.intro__strip {
		--intro-edge: color-mix(in srgb, var(--so-color-on-service, var(--so-color-on-brand)) 55%, transparent);
		--intro-label: var(--so-color-on-service, var(--so-color-on-brand));
		position: relative;
		margin-block-start: var(--so-space-xl);
		background-color: var(--so-color-service, var(--so-color-brand));
		color: var(--so-color-on-service, var(--so-color-on-brand));
	}
	/* On the band's own colour it would vanish, so there it takes the dark ground. */
	:where(.intro--tone-brand) .intro__strip {
		--intro-edge: color-mix(in srgb, var(--so-color-on-inverse) 40%, transparent);
		--intro-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.intro__strip) .intro__facts {
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin: 0 auto;
		padding-inline: var(--so-container-gutter);
		border-block-end: 0;
	}
	:where(.intro__strip) .intro__fact:where(:first-child) {
		border-block-start: 0;
	}
	@media (min-width: 768px) {
		/* As many facts to a line as fit; the rest start another. */
		:where(.intro__strip) .intro__facts {
			display: flex;
			flex-wrap: wrap;
			row-gap: var(--so-space-md);
			padding-block: var(--so-space-md);
		}
		:where(.intro__strip) .intro__fact {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-2xs);
			padding: 0 clamp(var(--so-space-sm), 2.2vw, var(--so-space-xl));
			border-block-start: 0;
			border-inline-start: 1px dotted var(--intro-edge);
		}
		:where(.intro__strip) .intro__fact:where(:first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
	}
	@media (min-width: 1024px) {
		.intro:where(.intro--layout-poster.intro--picture-beside) {
			display: grid;
			grid-template-rows: 1fr auto;
			align-items: center;
			min-block-size: clamp(26rem, 68svh, 36rem);
		}
		/* The picture ends where the band begins. */
		:where(.intro--layout-poster.intro--picture-beside) .intro__figure {
			position: relative;
			grid-area: 1 / 1;
			align-self: stretch;
			justify-self: end;
			inline-size: calc(1% * var(--intro-poster-picture-width));
			aspect-ratio: auto;
			margin-block: calc(var(--so-space-xl) * -1) calc(var(--so-space-xl) * -1);
		}
		:where(.intro--layout-poster.intro--picture-beside) .intro__inner {
			grid-area: 1 / 1;
		}
		:where(.intro--layout-poster.intro--picture-beside) .intro__content {
			inline-size: calc(1% * (100 - var(--intro-poster-picture-width)) - var(--so-space-2xl));
		}
	}

	/* On a phone a shallow picture, so what the page lists starts on the first screen. */
	@media (max-width: 767.98px) {
		:where(.intro--layout-poster.intro--picture-beside) .intro__figure {
			aspect-ratio: 2 / 1;
		}
	}
	@media (max-width: 1023.98px) {
		/* In one column the picture runs straight into the band, or ends the opening. */
		.intro:where(.intro--layout-poster.intro--picture-beside) {
			padding-block-end: 0;
		}
		:where(.intro--layout-poster.intro--picture-beside) .intro__strip {
			margin-block-start: 0;
		}
	}

	/* Open hatch: the ground is the truck's own side. The title over the opening, the picture inside it, the words below. */
	.intro:where(.intro--layout-hatch) {
		padding-block: var(--so-space-lg) var(--so-space-2xl);
	}
	:where(.intro--layout-hatch) .intro__inner {
		display: flex;
		flex-direction: column;
	}
	:where(.intro--layout-hatch) .intro__content {
		display: contents;
	}
	:where(.intro--layout-hatch) .intro__heading {
		font-size: max(var(--so-text-h3-size), min(var(--so-text-display-size) * 2.1, 100cqi / (var(--intro-word) * 0.6), max(var(--so-text-display-size), 100cqi / (var(--intro-half) * 0.56))));
		line-height: 0.94;
	}
	:where(.intro--layout-hatch) .intro__heading::after {
		display: none;
	}
	:where(.intro--layout-hatch) .intro__figure {
		--hatch-lip: clamp(0.75rem, 2.6vw, 2rem);
		position: relative;
		order: 1;
		aspect-ratio: auto;
		margin-block-start: var(--so-space-lg);
		padding: 0 var(--hatch-lip);
		border: 0;
		border-radius: 0;
		overflow: visible;
	}
	/* The door, lifted: its near edge wider than the hinge it hangs from. */
	:where(.intro--layout-hatch) .intro__figure::before {
		content: '';
		display: block;
		block-size: clamp(1.75rem, 5.5vw, 4rem);
		margin-inline: calc(var(--hatch-lip) * -1);
		background-color: var(--so-color-service, var(--so-color-accent));
		clip-path: polygon(0 0, 100% 0, calc(100% - var(--hatch-lip)) 100%, var(--hatch-lip) 100%);
	}
	:where(.intro--layout-hatch) :global(.intro__image) {
		aspect-ratio: 5 / 6;
		block-size: auto;
		border: clamp(5px, 0.8vw, 10px) solid var(--so-color-inverse);
		border-block-end: 0;
	}
	/* The counter, standing out past the opening on both sides, with the shade under its edge. */
	:where(.intro--layout-hatch) .intro__figure::after {
		content: '';
		display: block;
		block-size: clamp(1.5rem, 3.4vw, 2.5rem);
		margin-inline: calc(var(--hatch-lip) * -1);
		border-block-end: clamp(6px, 1vw, 12px) solid var(--so-color-inverse);
		background-color: var(--so-color-service, var(--so-color-accent));
	}
	:where(.intro--layout-hatch) :is(.intro__lead, .intro__contents, .intro__facts) {
		order: 2;
	}
	:where(.intro--layout-hatch) .intro__lead {
		margin-block-start: var(--so-space-xl);
		color: var(--intro-ink);
		font-size: calc(var(--so-text-lead-size) * 1.2);
	}
	@media (min-width: 768px) {
		:where(.intro--layout-hatch) :global(.intro__image) {
			aspect-ratio: 2 / 1;
			object-position: 50% 63%;
		}
	}

	/*
	 * The back of the truck: its bodywork is the section's own ground, standing on the service colour. The title and facts
	 * are painted on it, the links are its doors with a handle each at the seam, and under them are the bumper with its
	 * lamps and the wheels. The body grows with what is painted on it.
	 */
	.intro:where(.intro--layout-rear) {
		padding-block: var(--so-space-xl) var(--so-space-xl);
		background-color: var(--so-color-service, var(--so-color-brand));
	}
	:where(.intro--layout-rear) .intro__inner {
		max-inline-size: calc(54rem + 2 * var(--so-container-gutter));
	}
	.intro__truck {
		container-type: inline-size;
		--truck-seam: color-mix(in srgb, var(--intro-ink) 50%, transparent);
		--truck-bumper: clamp(1.75rem, 3.6vw, 2.75rem);
		--truck-wheel: clamp(1rem, 2.4vw, 1.75rem);
		position: relative;
		margin-block-end: var(--truck-wheel);
		padding-block: clamp(1.75rem, 4vw, 3rem) var(--truck-bumper);
		border-radius: clamp(0.9rem, 2.4vw, 1.75rem) clamp(0.9rem, 2.4vw, 1.75rem) 0 0;
		background-color: var(--intro-ground);
		color: var(--intro-ink);
		text-align: center;
	}
	/* With no doors, the words still clear the bumper. */
	.intro__truck:where(:not(:has(.intro__contents))) {
		padding-block-end: calc(var(--truck-bumper) + var(--so-space-lg));
	}
	/* The bumper, standing out past the body, a lamp at each end. */
	.intro__truck::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset-inline: calc(var(--so-space-2xs) * -1);
		inset-block-end: 0;
		block-size: var(--truck-bumper);
		background:
			radial-gradient(circle, var(--so-color-accent) 0 0.5rem, transparent 0.55rem) 0 50% / 3rem 100% no-repeat,
			radial-gradient(circle, var(--so-color-accent) 0 0.5rem, transparent 0.55rem) 100% 50% / 3rem 100% no-repeat,
			var(--so-color-inverse);
	}
	/* The wheels, a little of each showing under the bumper. */
	.intro__truck::after {
		content: '';
		position: absolute;
		inset-inline: 9%;
		inset-block-start: 100%;
		block-size: var(--truck-wheel);
		background:
			linear-gradient(var(--so-color-inverse), var(--so-color-inverse)) 0 0 / clamp(2.5rem, 9%, 4.5rem) 100% no-repeat,
			linear-gradient(var(--so-color-inverse), var(--so-color-inverse)) 100% 0 / clamp(2.5rem, 9%, 4.5rem) 100% no-repeat;
	}
	:where(.intro__truck) .intro__content {
		align-items: center;
		padding-inline: var(--so-space-sm);
	}
	:where(.intro__truck) .intro__heading {
		font-size: max(var(--so-text-h3-size), min(calc(var(--so-text-display-size) * 1.15), 100cqi / (var(--intro-word) * 0.6), 13.5cqi));
		line-height: 0.95;
		text-wrap: balance;
	}
	:where(.intro__truck) .intro__heading::after {
		display: none;
	}
	:where(.intro__truck) .intro__facts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: var(--so-space-lg) 0 0;
		padding-inline: var(--so-space-sm);
		border: 0;
	}
	:where(.intro__truck) .intro__fact {
		display: block;
		padding: 0;
		border: 0;
	}
	/* Painted as they are said: what a telephone number is needs no label but the one read aloud. */
	:where(.intro__truck) .intro__fact-label {
		margin-block-start: var(--so-space-xs);
	}
	:where(.intro:not(.intro--labelled) .intro__truck) .intro__fact-label {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	:where(.intro__truck) .intro__fact-text {
		font-family: var(--so-text-h2-family);
		font-size: min(var(--so-text-h2-size), 8.4cqi);
		line-height: 1.15;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		overflow-wrap: anywhere;
	}
	:where(.intro__truck .intro__fact-text) :global(:where(a).intro__fact-link) {
		margin-block: 0;
		padding-block: 0.3em;
	}
	:where(.intro__truck) .intro__contents {
		margin-block-start: var(--so-space-lg);
		border: 0;
		border-block-start: 2px solid var(--truck-seam);
	}
	:where(.intro__truck) .intro__jumps {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0;
		margin: 0;
	}
	:where(.intro__truck) .intro__jump-item {
		position: relative;
		min-inline-size: 0;
		display: grid;
		border-inline-start: 2px solid var(--truck-seam);
	}
	:where(.intro__truck) .intro__jump-item:where(:first-child) {
		border-inline-start: 0;
	}
	:where(.intro__truck) .intro__diamond {
		display: none;
	}
	/* The handle of each door, hard by the seam. */
	:where(.intro__truck) .intro__jump-item::after {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 0.7rem;
		inline-size: 5px;
		block-size: 1.9rem;
		margin-block-start: -0.95rem;
		border-radius: 3px;
		background-color: var(--intro-ink);
		pointer-events: none;
	}
	:where(.intro__truck) .intro__jump-item:where(:first-child:not(:last-child))::after {
		inset-inline: auto 0.7rem;
	}
	:where(.intro__truck) :global(.intro__jump) {
		display: grid;
		inline-size: 100%;
		place-content: center;
		min-block-size: clamp(6.5rem, 14vw, 9rem);
		padding: var(--so-space-sm) 1.4rem;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		text-align: center;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.2em;
	}
	:where(.intro__truck) .intro__jump-item:where(:only-child) {
		grid-column: 1 / -1;
	}
	/* Two doors. Any other destinations run below them as menu lines. */
	:where(.intro__truck) .intro__jump-item:where(:nth-child(n + 3)) {
		grid-column: 1 / -1;
		border-inline-start: 0;
		border-block-start: 1px dotted var(--truck-seam);
	}
	:where(.intro__truck) .intro__jump-item:where(:nth-child(n + 3))::after {
		content: none;
	}
	:where(.intro__truck .intro__jump-item:nth-child(n + 3)) :global(.intro__jump) {
		min-block-size: 44px;
		font-size: var(--so-text-body-size);
		text-decoration-thickness: 1px;
	}
	:where(.intro--layout-rear) .intro__lead {
		max-inline-size: 26em;
		margin: var(--so-space-lg) auto 0;
		color: var(--so-color-on-service, var(--so-color-on-brand));
		text-align: center;
	}

	/*
	 * The wing mirror: the picture is its glass, in a dark housing with a heavy rim, on two arms that come in from the
	 * window's edge. The words stand in the paint beside it, under the title.
	 */
	.intro:where(.intro--layout-mirror) {
		overflow-x: clip;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
	}
	:where(.intro--layout-mirror) .intro__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	:where(.intro--layout-mirror) .intro__heading::after {
		display: none;
	}
	:where(.intro--layout-mirror) .intro__heading {
		font-size: max(var(--so-text-h3-size), min(calc(var(--so-text-display-size) * 1.25), 100cqi / (var(--intro-word) * 0.6)));
		line-height: 0.95;
		text-wrap: balance;
	}
	.intro__mirror {
		--mirror-rim: clamp(0.75rem, 1.4vw, 1.1rem);
		--mirror-arm: clamp(0.8rem, 1.3vw, 1.1rem);
		position: relative;
		justify-self: end;
		inline-size: min(17rem, 74%);
		margin-inline-end: clamp(1rem, 4vw, 3rem);
	}
	/* The arms, running out past the window's edge behind the housing. */
	.intro__mirror::before {
		content: '';
		position: absolute;
		inset-block: 20%;
		inset-inline: 60% -100vw;
		border-block: var(--mirror-arm) solid color-mix(in srgb, var(--so-color-on-inverse) 14%, var(--so-color-inverse));
	}
	:where(.intro__mirror) .intro__figure {
		position: relative;
		aspect-ratio: 4 / 5;
		margin: 0;
		padding: 0;
		border: var(--mirror-rim) solid var(--so-color-inverse);
		border-radius: clamp(1.6rem, 3vw, 2.5rem);
		background-color: var(--so-color-inverse);
		box-shadow: 0 0 0 2px color-mix(in srgb, var(--so-color-on-inverse) 30%, var(--so-color-inverse));
	}
	:where(.intro__mirror .intro__figure) :global(.intro__image) {
		border-radius: clamp(0.8rem, 1.6vw, 1.4rem);
	}
	:where(.intro__beside) .intro__lead {
		max-inline-size: 22em;
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		text-wrap: pretty;
	}
	@media (min-width: 900px) {
		:where(.intro--layout-mirror) .intro__inner {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--so-space-3xl);
		}
		:where(.intro--layout-mirror) .intro__content {
			grid-column: 1;
		}
		:where(.intro--layout-mirror) .intro__mirror {
			grid-column: 2;
			grid-row: 1 / span 2;
			inline-size: clamp(20rem, 29vw, 25rem);
		}
		:where(.intro--layout-mirror) .intro__beside {
			align-self: end;
		}
	}

	/*
	 * The corner: the address painted on the building. The wall is two faces, the narrow one in shade, and the picture
	 * under them is a building whose own corner stands at the same place, so its walls run on up behind the words.
	 */
	.intro:where(.intro--layout-corner) {
		--corner: calc(1% * var(--intro-wall-split));
		--corner-shade: color-mix(in srgb, var(--intro-ground) 74%, var(--so-color-inverse));
		padding-block: 0;
		background-color: var(--so-color-background);
	}
	.intro__wall {
		background-color: var(--intro-ground);
		background-image: linear-gradient(to right, var(--corner-shade) var(--corner), var(--intro-ground) var(--corner));
		color: var(--intro-ink);
	}
	:where(.intro__wall) .intro__breadcrumb {
		margin: 0;
		padding: var(--so-space-sm) var(--so-container-gutter);
		background-color: var(--intro-ground);
	}
	.intro__content:where(.intro__painted) {
		position: relative;
		z-index: 1;
		display: grid;
		grid-template-columns: var(--corner) minmax(0, 1fr);
		align-items: end;
		padding-block: var(--so-space-lg) var(--so-space-md);
	}
	.intro__painted:where(:last-child) {
		padding-block-end: var(--so-space-xl);
	}
	.intro__face {
		container-type: inline-size;
		min-inline-size: 0;
		margin-inline: clamp(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2, 12vw) var(--so-space-sm);
	}
	.intro__face--broad {
		grid-column: 2;
		margin-inline: clamp(0.9rem, 2.4vw, 2.5rem) var(--so-container-gutter);
	}
	/* The building in the photograph still has its narrow face on the left in RTL. */
	.intro__content:where(.intro__painted:dir(rtl)) {
		grid-template-columns: minmax(0, 1fr) var(--corner);
	}
	.intro__face:where(:dir(rtl)) {
		grid-area: 1 / 2;
		margin-inline: var(--so-space-sm) var(--so-container-gutter);
	}
	.intro__face--broad:where(:dir(rtl)) {
		grid-area: 1 / 1;
		margin-inline: var(--so-container-gutter) clamp(0.9rem, 2.4vw, 2.5rem);
	}
	:where(.intro__painted) .intro__eyebrow {
		margin: 0;
		color: inherit;
		font-family: var(--so-text-display-family);
		font-size: max(var(--so-text-small-size), min(calc(var(--so-text-display-size) * 2.4), 158cqi / var(--intro-number)));
		line-height: 0.95;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: none;
	}
	:where(.intro__painted) .intro__heading {
		max-inline-size: none;
		font-family: var(--so-text-display-family);
		font-size: max(var(--so-text-h3-size), min(calc(var(--so-text-display-size) * 1.5), 100cqi / (var(--intro-word) * 0.62)));
		line-height: 0.92;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.intro__painted) .intro__heading::after {
		content: none;
	}
	:where(.intro__wall) .intro__figure {
		margin: 0;
		margin-block-start: -10vw;
		aspect-ratio: auto;
		min-block-size: 0;
		block-size: auto;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
	}
	:where(.intro__wall .intro__figure) :global(.intro__image) {
		display: block;
		inline-size: 100%;
		block-size: 60vw;
		aspect-ratio: auto;
		border-radius: 0;
		object-fit: cover;
		object-position: 50% 92%;
		mask-image: linear-gradient(to bottom, transparent, currentColor 24%);
	}
	.intro__arrive {
		display: grid;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		--intro-label: var(--so-color-text);
		--intro-quiet: var(--so-color-muted);
		--intro-ink: var(--so-color-text);
		--intro-mark: var(--so-color-brand);
		--intro-edge: var(--so-color-border);
		color: var(--so-color-text);
	}
	:where(.intro__arrive) .intro__lead {
		max-inline-size: 24em;
		margin: 0;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: 1.32;
		font-weight: var(--so-text-h3-weight);
		text-wrap: pretty;
	}
	/* The week as it would be read out: each day and its hours, with nothing ruled between them. */
	:where(.intro__arrive) .intro__facts {
		display: grid;
		gap: var(--so-space-sm);
		margin: 0;
		padding: 0;
		border: 0;
	}
	:where(.intro__arrive) .intro__fact {
		display: grid;
		grid-template-columns: 5.75rem minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-sm);
		padding: 0;
		border: 0;
	}
	:where(.intro__arrive) .intro__fact-label {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.4;
		font-weight: var(--so-text-button-weight);
		letter-spacing: normal;
		text-transform: none;
	}
	:where(.intro__arrive) .intro__fact-text {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: 1.35;
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 768px) {
		.intro__content:where(.intro__painted:not(:last-child)) {
			padding-block: var(--so-space-lg) 0;
		}
		:where(.intro__wall) .intro__figure {
			margin-block-start: -0.5vw;
		}
		:where(.intro__wall .intro__figure) :global(.intro__image) {
			block-size: min(42vw, 50rem);
			mask-image: linear-gradient(to bottom, transparent, currentColor 12%);
		}
		.intro__arrive:where(:has(.intro__beside + .intro__hours)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--intro-arrival-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			padding-block: var(--so-space-2xl) var(--so-space-section);
		}
	}

	/* Board: the title at the start; the facts hang from an ink rule at the end. */
	@media (min-width: 1024px) {
		:where(.intro--layout-board) .intro__inner:where(:has(.intro__board-title)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-3xl)) * var(--intro-heading-share) / 11) minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		:where(.intro--layout-board) .intro__figure {
			grid-column: 1 / -1;
		}
		:where(.intro--layout-board) .intro__facts {
			margin-block-start: var(--so-space-xs);
		}
	}
	:where(.intro--layout-board) .intro__facts {
		border-block-start: 2px solid var(--intro-ink);
	}
	@media (min-width: 768px) {
		:where(.intro--layout-board, .intro--layout-split, .intro--layout-split-start) .intro__fact {
			grid-template-columns: minmax(0, 2fr) minmax(0, 5fr);
		}
	}
	:where(.intro--layout-board) .intro__fact:where(:first-child) {
		border-block-start: 0;
	}
	:where(.intro--layout-board) .intro__fact-text {
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
	}

	/* With no band of its own the title leaves the space under it to the first section. */
	.intro:where(.intro--tone-page:not(:has(.intro__strip), .intro--picture-beside)) {
		padding-block-end: 0;
	}
	.intro:where(.intro--tone-page.intro--layout-poster:not(.intro--picture-beside)) {
		padding-block-start: var(--so-space-3xl);
	}

	@media (hover: hover) {
		:where(.intro__fact-text) :global(.intro__fact-link:where(:hover)) {
			text-decoration-color: currentColor;
		}
		:where(.intro__jump-item) :global(.intro__jump:where(:hover)) {
			text-decoration-color: currentColor;
		}
		.intro__crumb-link:where(:hover) {
			color: var(--intro-ink);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.intro__crumb-link {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
</style>
