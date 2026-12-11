<script>
	/**
	 * Panorama hero: a wide picture of the place and a solid title panel that carries the heading, the lead and the
	 * actions. The title never sits on the photograph. It can carry the facts that decide a visit (a ruled row of label
	 * over value) and a short list of routes (buying and selling, or the days on offer), so the place, the facts and the
	 * next step share the first screen.
	 *
	 * Layouts, from a desktop up: panel-overlap lets the panel overlap the picture's lower start corner, with the facts
	 * and routes joined under it; panel-below joins the panel to the picture's lower edge as one object; sequence puts a
	 * smaller second picture in a column beside the first and the panel; panel-beside sets the picture beside a panel
	 * that holds the title, the facts in two columns and the actions; index runs the routes as a rail down the end of
	 * the picture and the panel, like a path; sheet puts the title in a strip across the top, as on a drawing sheet,
	 * with the picture under it and the facts in a ruled column beside the picture. On a phone every layout is the
	 * picture and then plain blocks of text under it. The shape sets the picture's proportion: a 2:1 panorama, or a wide
	 * 3:1 strip. With no picture, the frame shows quiet contour lines.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A country house hotel in the river valley',
		heading = 'A quiet base beside the river',
		headingLevel = 'h1',
		lead = 'Fourteen rooms, a walled garden and a kitchen that cooks from the valley. Arrive by road or rail, and stay as long as you like.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		image = { src: null, alt: 'Alder House, a long stone house beside the river at dusk' },
		image2 = { src: null, alt: '' },
		caption = '',
		factsLabel = '',
		facts = [],
		routesLabel = '',
		routes = [],
		variant_tone = 'default',
		variant_layout = 'panel-overlap',
		variant_shape = 'panorama',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// A fact needs its label and its value; a route needs its label. Anything less is left out.
	const factList = $derived((Array.isArray(facts) ? facts : []).filter((f) => has(f?.label) && has(f?.value)));
	const routeList = $derived((Array.isArray(routes) ? routes : []).filter((r) => has(r?.label)));
	// A button with no destination is not drawn, so an action counts only with its label and its link.
	const primaryShown = $derived(has(primaryLabel) && has(primaryLink));
	const secondaryShown = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primaryShown || secondaryShown);
	// With no primary action the secondary one is the only one, so it takes the primary look.
	const secondaryAppearance = $derived(primaryShown ? 'secondary' : 'primary');
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasDetails = $derived(has(lead) || hasActions || has(note) || factList.length > 0);
	const hasPanel = $derived(hasTitle || hasDetails);
	const working = $derived(factList.length > 0 || routeList.length > 0);
	// A heading of a dozen words steps down from the display style to the page-title style, so it stays within three or four lines.
	const long = $derived(String(heading ?? '').trim().length > 46);
	const pair = $derived(variant_layout === 'sequence' && has(image2));
	// The picture label says what the picture is (an illustrative rendering), so it shows only with a picture.
	const captionShown = $derived(has(caption) && has(image));

	// The empty frame's contour lines: closed rings round two low hills and a river's line, drawn once from a few sines.
	const ring = (cx, cy, rx, ry, phase) => {
		const points = [];
		for (let i = 0; i < 72; i++) {
			const a = (i / 72) * Math.PI * 2;
			const wobble = 1 + 0.1 * Math.sin(3 * a + phase) + 0.05 * Math.sin(5 * a + phase * 1.7);
			points.push(`${(cx + Math.cos(a) * rx * wobble).toFixed(1)} ${(cy + Math.sin(a) * ry * wobble).toFixed(1)}`);
		}
		return `M${points.join('L')}Z`;
	};
	const contours = [
		...Array.from({ length: 9 }, (_, k) => ring(330, 360, 60 + k * 52, 30 + k * 26, k * 0.55)),
		...Array.from({ length: 7 }, (_, k) => ring(900, 230, 40 + k * 40, 22 + k * 21, 1.3 + k * 0.6))
	];
	const river = 'M-20 520C180 470 330 560 560 505S960 440 1220 520';
</script>

{#snippet art(extra)}
	<div class={['hero__art', so_o?.image, extra]} aria-hidden="true">
		<svg class="hero__art-lines" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" focusable="false">
			{#each contours as d}<path class="hero__contour" {d} />{/each}
			<path class="hero__river" d={river} />
		</svg>
	</div>
{/snippet}

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--shape-${variant_shape}`,
		pair && 'hero--pair',
		working && 'hero--working',
		factList.length > 0 && 'hero--has-facts',
		routeList.length > 0 && 'hero--has-routes',
		so_o?.root,
		className
	]}
	id={so_id}
>
	<div class={['hero__inner', so_o?.container]}>
		<figure class={['hero__media', so_o?.media]}>
			{#if has(image)}
				<SoImage {image} eager={so_eager} sizes="(min-width: 1520px) 1520px, 100vw" class={['hero__image', so_o?.image]} />
			{:else}
				{@render art()}
			{/if}
			{#if captionShown}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
		{#if pair}
			<figure class={['hero__media', 'hero__media--second']}>
				<SoImage image={image2} sizes="(min-width: 1024px) 28vw, 56vw" class={['hero__image', 'hero__image2', so_o?.image2]} />
			</figure>
		{/if}
		{#if hasPanel || routeList.length}
			<div class="hero__body">
				{#if hasPanel}
					<div class={['hero__panel', so_o?.panel]}>
						{#if hasTitle}
							<div class="hero__title">
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
								{#if has(heading)}
									<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['hero__heading', long && 'hero__heading--long', so_o?.heading]}>{heading}</svelte:element>
								{/if}
							</div>
						{/if}
						{#if hasDetails}
							<div class="hero__details">
								{#if has(lead) || has(note)}
									<div class="hero__copy">
										{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
										{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
									</div>
								{/if}
								{#if factList.length}
									<dl class={['hero__facts', so_o?.facts]} aria-label={has(factsLabel) ? factsLabel : undefined}>
										{#each factList as fact (fact.id)}
											<div class={['hero__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
												<dt data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</dt>
												<dd data-so-text={so_text?.('facts.value', fact.id)} class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{fact.value}</dd>
											</div>
										{/each}
									</dl>
								{/if}
								{#if hasActions}
									<div class={['hero__actions', so_o?.actions]}>
										{#if primaryShown}
											<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
										{/if}
										{#if secondaryShown}
											<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if routeList.length}
					<div class={['hero__routes', so_o?.routes]}>
						{#if has(routesLabel)}<p data-so-text={so_text?.('routesLabel')} class={['hero__routes-label', so_o?.routesLabel]}>{routesLabel}</p>{/if}
						<!-- role="list": Safari drops list semantics from a list with no markers. -->
						<ul class="hero__route-list" role="list">
							{#each routeList as route (route.id)}
								<li class={['hero__route', so_o?.route, so_oi?.[route.id]?.route]}>
									<p data-so-text={so_text?.('routes.label', route.id)} class={['hero__route-label', so_o?.routeLabel, so_oi?.[route.id]?.routeLabel]}>{route.label}</p>
									{#if has(route.text)}<p data-so-text={so_text?.('routes.text', route.id)} class={['hero__route-text', so_o?.routeText, so_oi?.[route.id]?.routeText]}>{route.text}</p>{/if}
									{#if has(route.linkLabel) && has(route.link)}
										<SoLink data-so-text={so_text?.('routes.linkLabel', route.id)} link={route.link} appearance="text" class={['hero__route-link', so_o?.routeLink]}>{route.linkLabel}</SoLink>
									{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* The root is the page's ground; the tone paints the title panel and everything joined to it. */
	.hero {
		--hero-ratio: 16 / 10;
		--hero-overlap: 0px;
		--hero-panel-ground: var(--so-color-surface);
		--hero-panel-ink: var(--so-color-text);
		--hero-panel-muted: var(--so-color-muted);
		--hero-line: color-mix(in srgb, var(--hero-panel-ink) 18%, transparent);
		--hero-pad: var(--so-space-lg);
		padding-block: var(--so-space-xl) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		--hero-panel-ground: var(--so-color-surface-alt);
	}
	/* Sand: the stone of a façade. Muted text would fall under 4.5:1 on it, so everything on sand is the text colour. */
	.hero:where(.hero--tone-sand) {
		--hero-panel-ground: var(--so-color-sand, var(--so-color-surface-alt));
		--hero-panel-muted: var(--so-color-text);
		--hero-line: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-panel-ground: var(--so-color-inverse);
		--hero-panel-ink: var(--so-color-on-inverse);
		--hero-panel-muted: var(--so-color-on-inverse);
	}
	/* The wide shape is a long low strip (2:1 on a phone, 5:2 on a tablet, 3:1 from a desktop), so the title and the
	   facts arrive on the first screen. A sheet's picture is 2:1 on a phone for the same reason. */
	.hero:where(.hero--shape-wide, .hero--layout-sheet) {
		--hero-ratio: 2 / 1;
	}
	/* A working opening (with facts or routes) is read, not admired: it closes up to the section after it. */
	.hero:where(.hero--working) {
		padding-block-end: var(--so-space-lg);
	}

	/* The picture may break out past the text column: the panel and the copy keep to the content width. */
	.hero__inner {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		max-width: calc(var(--so-container-content) + 240px);
		margin-inline: auto;
	}

	.hero__media {
		position: relative;
		grid-column: 1 / -1;
	}
	:where(.hero__media) :global(.hero__image),
	.hero__art {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: var(--hero-ratio);
		object-fit: cover;
	}
	.hero__art {
		overflow: clip;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.hero__art-lines {
		width: 100%;
		height: 100%;
	}
	.hero__contour,
	.hero__river {
		fill: none;
		stroke: color-mix(in srgb, currentColor 17%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	.hero__river {
		stroke: color-mix(in srgb, var(--so-color-brand) 30%, transparent);
		stroke-width: 2px;
	}

	/* A label fixed to the picture's end corner: a small solid tab, square, in the ground's own colours. */
	.hero__caption {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: 0;
		max-width: 80%;
		padding: var(--so-space-xs) var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}

	/* The body holds the panel and the routes joined under it: one object on one ground. */
	.hero__body {
		display: grid;
		grid-column: 1 / -1;
		min-width: 0;
		color: var(--hero-panel-ink);
	}

	.hero__panel {
		position: relative;
		display: grid;
		gap: var(--so-space-lg);
		/* On a phone the ground reaches the picture's edges, so the picture and its words are one object. */
		padding: var(--hero-pad);
		background: var(--hero-panel-ground);
		color: var(--hero-panel-ink);
	}

	.hero__title {
		container-type: inline-size;
		display: grid;
		gap: var(--so-space-xs);
		align-content: start;
		min-width: 0;
	}
	.hero__details {
		display: grid;
		gap: var(--so-space-md);
		align-content: start;
		min-width: 0;
	}
	/* In one column the details read lead, facts, actions, note: the facts say whether the place fits before the
	   action asks about it, and the note sits under the button it qualifies. */
	.hero__copy {
		display: contents;
	}
	.hero__actions {
		order: 1;
	}
	.hero__note {
		order: 2;
	}

	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-sand) .hero__eyebrow {
		color: var(--so-color-text);
	}

	/* A 12-word title still fits: the size follows the panel's width and never passes the display style's own. */
	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), 13cqi);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}

	/* A long title, a pair of pictures, or an opening that carries facts or routes takes the page-title size, so the
	   title leaves room on the first screen for what decides the visit. */
	.hero__heading:where(.hero__heading--long, .hero--layout-sequence *, .hero--working *) {
		font-size: min(var(--so-text-h1-size), 15cqi);
		line-height: var(--so-text-h1-line-height);
		font-family: var(--so-text-h1-family);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--hero-panel-muted);
	}
	/* Beside facts the lead is a sentence of context, not a paragraph: body size. */
	.hero__lead:where(.hero--working *) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-md);
	}
	.hero__note {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--hero-panel-muted);
	}

	/* The facts: label over value, ruled above and below and from each other, in the panel. Two columns on a phone; one
	   row from a tablet up in the joined layouts. */
	.hero__facts {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		border-block-end: 1px solid var(--hero-line);
	}
	.hero__fact {
		display: grid;
		align-content: start;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--hero-line);
	}
	.hero__fact:where(:nth-child(even)) {
		padding-inline-start: var(--so-space-md);
		border-inline-start: 1px solid var(--hero-line);
	}
	.hero__fact:where(:last-child:nth-child(odd)) {
		grid-column: 1 / -1;
	}
	.hero__fact-label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-panel-muted);
	}
	.hero__fact-value {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 0.85);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: break-word;
		text-wrap: balance;
	}

	/* The routes: a few labelled ways in (buying and selling, or the days on offer), joined under the panel on its
	   ground, each ruled from the one before. */
	.hero__routes {
		display: grid;
		gap: var(--so-space-sm);
		padding: 0 var(--hero-pad) var(--hero-pad);
		background: var(--hero-panel-ground);
		color: var(--hero-panel-ink);
	}
	.hero__routes-label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-panel-muted);
	}
	.hero__route-list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.hero__route {
		display: grid;
		align-content: start;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--hero-line);
	}
	.hero__route-label {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 0.85);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.hero__route-text {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--hero-panel-muted);
	}
	/* An index lays its routes two to a row on a phone, so the first choice of outings is in view together. */
	:where(.hero--layout-index) .hero__route-list {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	:where(.hero--layout-index) .hero__route:where(:nth-child(even)) {
		padding-inline-start: var(--so-space-md);
		border-inline-start: 1px solid var(--hero-line);
	}
	:where(.hero__route) :global(.hero__route-link) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-height: 44px;
	}

	/* The second picture of the sequence: smaller, offset down and to the end of the first. */
	.hero__media--second {
		z-index: 1;
		width: 56%;
		margin-block-start: calc(-1 * var(--so-space-2xl));
		margin-inline-start: auto;
		border: var(--so-space-xs) solid var(--so-color-background);
		border-block-end: 0;
		border-inline-end: 0;
	}
	:where(.hero__media--second) :global(.hero__image2) {
		aspect-ratio: 3 / 2;
	}
	.hero__body:where(.hero__media--second + *) {
		margin-block-start: var(--so-space-lg);
	}

	/* Tablet: the panel overlaps the picture's lower start corner, and the picture is a true 2:1 panorama (5:2 wide). */
	@media (min-width: 768px) {
		.hero {
			--hero-ratio: 2 / 1;
			--hero-overlap: clamp(3rem, 9vw, 7rem);
			--hero-pad: var(--so-space-xl);
		}
		.hero:where(.hero--shape-wide) {
			--hero-ratio: 5 / 2;
		}
		.hero__body:where(.hero--layout-panel-overlap *) {
			width: min(calc(100% - 4rem), 60rem);
			margin-block-start: calc(-1 * var(--hero-overlap));
			margin-inline-start: max(0px, calc((100% - var(--so-container-content)) / 2));
			box-shadow: var(--so-shadow-md);
		}
		/* The panel rises over the picture's lower edge, so a label there would be covered: it moves to the top corner. */
		:where(.hero--layout-panel-overlap) .hero__caption {
			inset-block: 0 auto;
		}
		.hero__media--second {
			width: 40%;
		}

		/* The facts run in one row from a tablet up, each ruled from the one before it. */
		.hero__facts {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			border-block: 1px solid var(--hero-line);
		}
		.hero__fact,
		.hero__fact:where(:nth-child(even)) {
			padding: var(--so-space-sm) var(--so-space-md);
			border-block-start: 0;
			border-inline-start: 1px solid var(--hero-line);
		}
		.hero__fact:where(:first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.hero__fact:where(:last-child:nth-child(odd)) {
			grid-column: auto;
		}
		.hero__fact-value {
			font-size: var(--so-text-h3-size);
		}

		/* The routes sit side by side, each a cell ruled from the one before it, on one top rule. */
		.hero__route-list {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
		}
		.hero__route {
			padding: var(--so-space-md) var(--so-space-lg) 0;
			border-inline-start: 1px solid var(--hero-line);
		}
		.hero__route:where(:first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		/* An index keeps its grid on a tablet, three to a row, each row starting flush. */
		:where(.hero--layout-index) .hero__route-list {
			grid-auto-flow: row;
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.hero--layout-index) .hero__route:where(:nth-child(3n + 1)) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		:where(.hero--layout-index) .hero__route:where(:not(:nth-child(3n + 1))) {
			border-inline-start: 1px solid var(--hero-line);
		}
	}

	@media (min-width: 1024px) {
		.hero {
			--hero-overlap: clamp(5rem, 15cqw, 12rem);
		}
		.hero:where(.hero--shape-wide) {
			--hero-ratio: 3 / 1;
			--hero-overlap: clamp(3rem, 6cqw, 4.5rem);
		}
		.hero__panel {
			padding: var(--so-space-xl) var(--so-space-2xl);
		}
		.hero__routes {
			padding-inline: var(--so-space-2xl);
		}
		.hero__body:where(.hero--layout-panel-overlap *) {
			width: min(calc(100% - 9rem), 76rem);
		}
		/* Two columns from a desktop up: three parts title, two parts copy. */
		.hero__panel:where(:has(.hero__title, .hero__details)) {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			column-gap: var(--so-space-2xl);
			align-items: stretch;
		}
		.hero__panel:where(:not(:has(.hero__title)), :not(:has(.hero__details))) {
			grid-template-columns: minmax(0, 1fr);
		}
		/* The title with its actions under it, and the copy (lead, then note) in a ruled column beside them. Each column
		   is its own stack, so neither leaves a gap inside the other; spare height falls below the actions. */
		.hero__panel:where(:has(.hero__title):has(.hero__copy)) {
			grid-template-areas: 'title copy' 'actions copy';
			grid-template-rows: auto 1fr;
			row-gap: 0;
		}
		:where(.hero__panel:has(.hero__title)) .hero__details {
			display: contents;
		}
		:where(.hero__panel:has(.hero__title)) .hero__title {
			grid-area: title;
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero__panel:has(.hero__title)) .hero__actions {
			grid-area: actions;
			align-self: start;
		}
		:where(.hero__panel:has(.hero__title)) .hero__copy {
			grid-area: copy;
			display: grid;
			gap: var(--so-space-md);
			align-content: start;
			padding-inline-start: var(--so-space-xl);
			border-inline-start: 1px solid var(--hero-line);
		}
		:where(.hero__panel:has(.hero__title)) :is(.hero__lead, .hero__note) {
			max-width: none;
		}
		/* Only the actions beside the title: one column, the actions under it. */
		.hero__panel:where(:has(.hero__title):not(:has(.hero__copy))) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'title' 'actions' 'facts';
		}

		/* A working panel is short: the title alone at the start, the copy with the actions under it in the ruled
		   column, and the facts in a row across the foot of the panel, so they reach the first screen. */
		.hero__panel:where(.hero--working *) {
			padding-block: var(--so-space-lg);
		}
		.hero__panel:where(.hero--working *):where(:has(.hero__title):has(.hero__copy)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			grid-template-areas: 'title copy' 'title actions' 'facts facts';
			grid-template-rows: auto 1fr auto;
		}
		:where(.hero--working .hero__panel:has(.hero__copy)) .hero__title {
			padding-block-end: 0;
		}
		:where(.hero--working .hero__panel:has(.hero__copy)) .hero__actions {
			padding-block-start: var(--so-space-md);
			padding-inline-start: var(--so-space-xl);
			border-inline-start: 1px solid var(--hero-line);
		}
		:where(.hero__panel:has(.hero__title)) .hero__facts {
			grid-area: facts;
			margin-block-start: var(--so-space-lg);
		}

		/* Sequence: the pictures lead, the second one a column of its own, offset below the first's top edge. */
		:where(.hero--layout-sequence.hero--pair) .hero__inner {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-sequence.hero--pair) .hero__media:where(:not(.hero__media--second)) {
			grid-column: 1 / span 9;
			grid-row: 1;
		}
		.hero__body:where(.hero--layout-sequence.hero--pair *) {
			grid-column: 1 / span 9;
			grid-row: 2;
		}
		.hero__media--second {
			grid-column: 10 / -1;
			grid-row: 1 / span 2;
			width: auto;
			margin: var(--so-space-2xl) 0 0;
			border: 0;
		}
		:where(.hero__media--second) :global(.hero__image2) {
			height: 100%;
			aspect-ratio: auto;
		}
		.hero__body:where(.hero__media--second + *) {
			margin-block-start: 0;
		}

		/* Beside: the picture takes seven columns and runs the full height of the panel beside it; the panel is one
		   column: the title, the lead, the facts two by two, then the actions and their note. Nothing is lifted. */
		.hero__inner:where(.hero--layout-panel-beside *) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			max-width: var(--so-container-content);
		}
		:where(.hero--layout-panel-beside) .hero__media {
			grid-column: 1 / span 7;
			grid-row: 1;
			display: grid;
		}
		:where(.hero--layout-panel-beside .hero__media) :global(.hero__image),
		:where(.hero--layout-panel-beside) .hero__art {
			height: 100%;
			min-height: 26rem;
			aspect-ratio: auto;
		}
		.hero__body:where(.hero--layout-panel-beside *) {
			grid-column: 8 / -1;
			grid-row: 1;
			align-content: stretch;
			background: var(--hero-panel-ground);
		}
		.hero__panel:where(.hero--layout-panel-beside *) {
			display: flex;
			flex-direction: column;
			gap: var(--so-space-md);
			padding: var(--so-space-xl);
		}
		:where(.hero--layout-panel-beside .hero__panel) .hero__details {
			display: flex;
			flex-direction: column;
			gap: var(--so-space-md);
		}
		:where(.hero--layout-panel-beside .hero__panel) .hero__copy {
			display: contents;
		}
		:where(.hero--layout-panel-beside .hero__panel) :is(.hero__title, .hero__actions) {
			padding: 0;
			border: 0;
		}
		:where(.hero--layout-panel-beside .hero__panel) .hero__facts {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-auto-flow: row;
			margin: 0;
		}
		:where(.hero--layout-panel-beside .hero__panel) .hero__fact,
		:where(.hero--layout-panel-beside .hero__panel) .hero__fact:where(:nth-child(even)) {
			padding-block: var(--so-space-sm);
			padding-inline: 0 var(--so-space-md);
			border-inline-start: 0;
			border-block-start: 1px solid var(--hero-line);
		}
		:where(.hero--layout-panel-beside .hero__panel) .hero__fact:where(:nth-child(-n + 2)) {
			border-block-start: 0;
		}
		:where(.hero--layout-panel-beside .hero__panel) .hero__fact:where(:nth-child(even)) {
			padding-inline-start: var(--so-space-md);
			border-inline-start: 1px solid var(--hero-line);
		}

		/* Index: the routes run as a rail down the end of the picture and the panel: one rule with a mark at each stop. */
		.hero__inner:where(.hero--layout-index.hero--has-routes *) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-index.hero--has-routes) .hero__media {
			--hero-ratio: 8 / 3;
			grid-column: 1 / span 8;
			grid-row: 1;
		}
		.hero__body:where(.hero--layout-index.hero--has-routes *) {
			display: contents;
		}
		:where(.hero--layout-index.hero--has-routes) .hero__panel {
			grid-column: 1 / span 8;
			grid-row: 2;
		}
		:where(.hero--layout-index) .hero__routes {
			grid-column: 9 / -1;
			grid-row: 1 / span 2;
			align-self: start;
			align-content: start;
			padding: 0;
			background: transparent;
			color: var(--so-color-text);
		}
		:where(.hero--layout-index) .hero__routes-label {
			padding-block-end: var(--so-space-xs);
			color: var(--so-color-muted);
		}
		:where(.hero--layout-index) .hero__route-list {
			grid-template-columns: minmax(0, 1fr);
			grid-auto-flow: row;
			align-content: start;
			border-inline-start: 1px solid var(--so-color-border);
		}
		:where(.hero--layout-index) .hero__route,
		:where(.hero--layout-index) .hero__route:where(:nth-child(n)) {
			position: relative;
			padding-block: var(--so-space-xs) var(--so-space-md);
			padding-inline: var(--so-space-lg) 0;
			border: 0;
		}
		/* The mark at each stop: a small square on the rail, in the action colour. */
		:where(.hero--layout-index) .hero__route::before {
			content: '';
			position: absolute;
			inset-block-start: calc(var(--so-space-xs) + 0.55em);
			inset-inline-start: -4px;
			width: 7px;
			height: 7px;
			background: var(--so-color-brand);
		}
		:where(.hero--layout-index) .hero__route-text {
			color: var(--so-color-muted);
		}

		/* Sheet: the title is a strip across the top, as on a drawing sheet, the copy and actions in a ruled cell at its
		   end; the picture sits under it in eight columns and the facts make a ruled column in the four beside it, on
		   the strip's ground. The panel's parts are placed on the sheet's own grid. */
		.hero__inner:where(.hero--layout-sheet *) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.hero__body:where(.hero--layout-sheet *) {
			display: contents;
		}
		/* The panel stays one box (its ground, padding and shadow are the sheet's), laid on the sheet's own grid: it runs
		   under the picture, which is drawn over its lower start. */
		.hero__panel:where(.hero--layout-sheet *) {
			grid-column: 1 / -1;
			grid-row: 1 / span 3;
			grid-template-columns: subgrid;
			grid-template-rows: subgrid;
			grid-template-areas: none;
			gap: 0;
			padding: 0;
		}
		:where(.hero--layout-sheet .hero__panel) .hero__details {
			display: contents;
		}
		:where(.hero--layout-sheet .hero__panel) .hero__title {
			grid-column: 1 / span 7;
			grid-row: 1 / span 2;
			padding: var(--so-space-xl) var(--so-space-2xl) var(--so-space-lg);
		}
		:where(.hero--layout-sheet .hero__panel) .hero__copy {
			grid-column: 8 / -1;
			grid-row: 1;
			padding-block: var(--so-space-xl) 0;
			padding-inline: var(--so-space-xl) var(--so-space-2xl);
		}
		:where(.hero--layout-sheet .hero__panel) .hero__actions {
			grid-column: 8 / -1;
			grid-row: 2;
			padding-block: var(--so-space-md) var(--so-space-lg);
			padding-inline: var(--so-space-xl) var(--so-space-2xl);
			border-inline-start: 1px solid var(--hero-line);
		}
		:where(.hero--layout-sheet) .hero__media {
			z-index: 1;
			grid-column: 1 / -1;
			grid-row: 3;
		}
		:where(.hero--layout-sheet.hero--has-facts) .hero__media {
			grid-column: 1 / span 8;
		}
		:where(.hero--layout-sheet .hero__panel) .hero__facts {
			grid-column: 9 / -1;
			grid-row: 3;
			grid-template-columns: minmax(0, 1fr);
			grid-auto-flow: row;
			align-content: start;
			margin: 0;
			padding: 0 var(--so-space-xl) var(--so-space-lg);
			border-block: 1px solid var(--hero-line);
			border-block-end: 0;
		}
		:where(.hero--layout-sheet .hero__panel) .hero__fact,
		:where(.hero--layout-sheet .hero__panel) .hero__fact:where(:nth-child(even)) {
			padding: var(--so-space-md) 0;
			border-inline-start: 0;
			border-block-end: 1px solid var(--hero-line);
		}
		:where(.hero--layout-sheet) .hero__routes {
			grid-column: 1 / -1;
			grid-row: 4;
		}
	}
</style>
