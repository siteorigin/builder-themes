<script>
	/**
	 * The evidence field. The eyebrow and heading run wide across the top; under them the page's own 4/8 rail begins:
	 * the supporting text and the actions hang from an ink rule in the start rail, and beside it a wide field on a
	 * ground of its own runs out to the window's edge and down to the section's foot, holding what a prospective client
	 * came to check. The Evidence option says how the facts are set there: a numbered index, numbered steps side by
	 * side, two or more doors for different visitors, or a short record under a title. A picture joins them in the
	 * field, flush to its edges: beside the index and the record, as a strip above the steps and the doors. With the
	 * Full height layout the heading joins the rail and the field runs the whole height of the opening; Along the foot
	 * makes the field a band across the window under a full-width heading; Panorama opens on the picture, edge to edge;
	 * and Picture in the rail gives the picture the rail, top to bottom, with everything else beside it.
	 * Picture behind the words fills the opening with the picture, its start side sunk into the opening's own ground so
	 * the words and the facts stand on a plain colour; Picture into the facts opens on a picture that runs straight into
	 * the list beside it, for a picture whose lines lead there, over a wide heading.
	 * A hold-up, cleared draws the first fact alone: lines of work stopped at a block that carries its label, and the same
	 * lines running past it, all but one, with the value and the after set large beside each.
	 * Before and after sets each fact as a line of a comparison, what was beside what is (along the foot, a stage with
	 * nothing after it is drawn as time that is gone from a line of work); A plan in stages sets them as
	 * bars that each begin further along the field. Portraits set each fact as a person or a thing with a picture of its own over its name. Compact is the same opening
	 * at the size of an inner page: the heading steps down and the field is as tall as what it holds.
	 * Every part is optional, and with no facts and no picture the text keeps the start of the grid on its own. On
	 * phones it is one column: heading, text, actions, then the field from edge to edge. A fact with a link is a route:
	 * the whole row or door goes there.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Northline Advisory',
		heading = 'Practical advice for growing independent businesses',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'We help owners of established firms make the decisions growth puts in front of them: pricing, hiring, cash and what to stop doing. A small team, a fixed scope and plain answers.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		factsHeading = 'At a glance',
		beforeLabel = 'Before',
		afterLabel = 'After',
		facts = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_panel = 'ledger',
		variant_size = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasPrimary = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const hasSecondary = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(hasPrimary || hasSecondary);
	// A secondary action that stands alone is the hero's one action, so it is drawn as the primary.
	const secondaryAppearance = $derived(has(primaryLabel) && has(primaryLink) ? 'secondary' : 'primary');
	const hasMasthead = $derived(has(eyebrow) || has(heading));
	const hasContent = $derived(has(lead) || hasActions);
	// A row with neither a value nor somewhere to go is dead weight, so it never shows.
	const goes = (link) => typeof link?.href === 'string' && /^(https?:|mailto:|tel:|#|\/)/i.test(link.href);
	const rows = $derived((facts ?? []).filter((fact) => has(fact.value) || (has(fact.label) && goes(fact.link))));
	// People without a single portrait are listed by name, as large as an index sets its subjects, rather than over empty frames.
	// A comparison along the foot in which some stage has nothing after it is drawn as two lines of work, one over the other:
	// the stage that is gone is the long one in the first, and an empty outline past the end of the second.
	const gone = (fact) => has(fact.value) && !has(fact.after);
	const flows = $derived(
		variant_panel === 'compare' && variant_layout === 'foot' && variant_size !== 'compact' && !has(image) &&
		!rows.some((fact) => goes(fact.link)) && rows.length > 2 && rows.some(gone) && rows.filter((fact) => !gone(fact)).length > 1
	);
	const panel = $derived(flows ? 'flow' : variant_panel === 'portraits' && !rows.some((fact) => has(fact.image)) ? 'index' : variant_panel);
	const hasPanel = $derived(rows.length > 0);
	const hasPicture = $derived(has(image));
	const aside = $derived(hasPanel && hasPicture ? 'both' : hasPanel ? 'panel' : hasPicture ? 'picture' : 'none');
	// A fifth or sixth item starts a second line. Leave room for a title, a sentence and the link beside them.
	const across = $derived(Math.max(1, Math.min(rows.length, rows.length === 4 ? 4 : 3)));
	// Two doors take the whole screen. A third, a picture, or another kind of evidence needs a band of its own.
	const layout = $derived(
		variant_layout === 'doors' && (panel !== 'routes' || rows.length !== 2 || hasPicture) ? 'foot'
		: hasPicture ? variant_layout
		: variant_layout === 'panorama' || variant_layout === 'picture-rail' ? 'default'
		: variant_layout === 'cover' || variant_layout === 'patch' ? 'foot'
		: variant_layout
	);
	// A short record can sit on the plain side of a cover. Wider evidence gets a field under the picture.
	const coverBand = $derived(layout === 'cover' && hasPanel && (panel !== 'ledger' || rows.length > 3));
	// Five or six rows of an index with the field to itself run in two columns, so the field keeps its height.
	const paired = $derived(panel === 'index' && ((aside === 'panel' && (layout === 'default' || layout === 'media-start') && rows.length > 4) || (layout === 'picture-rail' && rows.length > 3)));
	// A plan along the foot with a picture: the stages step down across it, and the picture opens up above them.
	const vista = $derived(variant_layout === 'foot' && panel === 'cascade' && aside === 'both' && variant_size !== 'compact' && rows.length <= 4);
	/** Which two boxes an owner can set against each other here, and so which share of the container moves them. */
	const pair = $derived.by(() => {
		if (vista) return 'vista';
		if (layout === 'column-end' && panel === 'portraits') return 'portraits';
		if (layout === 'column' || layout === 'column-end') return 'tall';
		if (layout === 'foot' && ['compare', 'cascade', 'flow', 'holdup'].includes(panel) && variant_size !== 'compact') return 'opening';
		if (layout === 'patch') return 'patch';
		return layout === 'default' || layout === 'media-start' ? 'beside' : '';
	});
	// Three people beside the words. The first is the principal, with a picture twice the size of the others'.
	const principal = $derived(layout === 'column-end' && panel === 'portraits' && aside === 'panel' && rows.length === 3 && has(rows[0].image) && variant_size !== 'compact');
	// The longest word among the stages' names: they are all set at the size it fits its column at.
	const longest = (text) => String(text ?? '').split(/[\s-]+/).reduce((length, word) => Math.max(length, word.length), 1);
	const stageWord = $derived(Math.max(1, ...rows.map((fact) => longest(fact.label))));
	const initials = (name) => String(name ?? '').trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join('');
	// Ages or years alone, such as 58, 60 and 67: short enough for each to be the largest thing in its stage.
	const numerals = $derived(vista && rows.every((fact) => /^\p{N}{1,4}\+?$/u.test(String(fact.label ?? '').trim())));
	const strip = $derived(panel === 'steps' || panel === 'routes' || variant_layout === 'column' || variant_layout === 'column-end' || variant_layout === 'foot');
	const pictureSizes = $derived(variant_layout === 'panorama' || variant_layout === 'cover' ? '100vw' : vista ? '(min-width: 1024px) 60vw, 100vw' : (aside === 'both' && !strip) || variant_layout === 'picture-rail' ? '(min-width: 1024px) 40vw, 100vw' : '(min-width: 1024px) 67vw, 100vw');
</script>

{#if hasMasthead || hasContent || hasPicture || hasPanel || so_editing}
<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${layout}`,
		// The mirrored form shares every rule of the full-height one and then changes sides.
		layout === 'column-end' && 'hero--layout-column',
		`hero--panel-${panel}`,
		`hero--aside-${aside}`,
		`hero--size-${variant_size}`,
		coverBand && 'hero--cover-band',
		vista && 'hero--vista',
		numerals && 'hero--numerals',
		principal && 'hero--principal',
		!hasContent && 'hero--no-content',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]} style:--hero-across={across} style:--hero-stages={vista ? rows.length : undefined} style:--hero-word={stageWord} style:--hero-title-word={longest(heading)}>
		{#if hasMasthead}
			<div class={['hero__masthead', so_o?.masthead, pair === 'opening' && so_o?.openingHeading, pair === 'patch' && so_o?.patchHeading]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', String(heading).length > 64 && 'hero__heading--long', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if hasContent}
			<div class={['hero__content', so_o?.content, pair === 'beside' && so_o?.copyColumn, pair === 'tall' && so_o?.tallCopy, pair === 'portraits' && so_o?.portraitsCopy, pair === 'vista' && so_o?.vistaCopy, pair === 'opening' && so_o?.openingCopy, pair === 'patch' && so_o?.patchCopy]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if hasPrimary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if hasSecondary}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={secondaryAppearance} class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if aside !== 'none'}
			<div class={['hero__aside', so_o?.aside, pair === 'beside' && so_o?.fieldColumn, pair === 'tall' && so_o?.tallField, pair === 'portraits' && so_o?.portraitsField, pair === 'vista' && so_o?.vistaField]}>
				{#if hasPanel}
					<div class={['hero__panel', !has(factsHeading) && 'hero__panel--untitled', so_o?.panel]}>
						{#if has(factsHeading)}<p data-so-text={so_text?.('factsHeading')} class={['hero__panel-title', so_o?.panelTitle]}>{factsHeading}</p>{/if}
						{#if panel === 'compare' && (has(beforeLabel) || has(afterLabel))}
							<div class="hero__compare-head">
								<p data-so-text={so_text?.('beforeLabel')} class="hero__compare-label">{beforeLabel}</p>
								<p data-so-text={so_text?.('afterLabel')} class="hero__compare-label">{afterLabel}</p>
							</div>
						{/if}
						{#if flows}
							<div class="hero__lane">
								{#if has(beforeLabel)}<p data-so-text={so_text?.('beforeLabel')} class="hero__compare-label">{beforeLabel}</p>{/if}
								<ol class="hero__line">
									{#each facts ?? [] as fact (fact.id)}
									{#if rows.includes(fact)}
										<li class={['hero__stage', gone(fact) && 'hero__stage--wait', so_o?.fact, so_oi?.[fact.id]?.fact]}>
											{#if has(fact.label)}<p data-so-text={so_text?.('facts.label', fact.id)} class={['hero__stage-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</p>{/if}
											<p data-so-text={so_text?.('facts.value', fact.id)} class={['hero__stage-text', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{fact.value}</p>
										</li>
									{/if}
									{/each}
								</ol>
							</div>
							<div class="hero__lane hero__lane--after">
								{#if has(afterLabel)}<p data-so-text={so_text?.('afterLabel')} class="hero__compare-label">{afterLabel}</p>{/if}
								<ol class="hero__line">
									{#each facts ?? [] as fact (fact.id)}
									{#if rows.includes(fact) && !gone(fact)}
										<li class={['hero__stage', so_o?.fact, so_oi?.[fact.id]?.fact]}>
											{#if has(fact.label)}<p class="hero__stage-label">{fact.label}</p>{/if}
											<p data-so-text={so_text?.('facts.after', fact.id)} class="hero__stage-text">{fact.after}</p>
										</li>
									{/if}
									{/each}
									{#each rows.filter(gone) as fact (fact.id)}
										<li class="hero__stage hero__stage--gone" aria-hidden="true">{#if has(fact.label)}<span class="hero__stage-label">{fact.label}</span>{/if}</li>
									{/each}
								</ol>
							</div>
						{:else if panel === 'holdup'}
							{#each facts ?? [] as fact (fact.id)}
							{#if rows[0] === fact}
								<div class={['hero__gate', so_o?.gate]} style:--hero-word={longest(fact.value)}>
									<!-- The same lines twice: a phone keeps its own share for them, so only the wide ones can be moved. -->
									<div class="hero__gate-run hero__gate-run--narrow" aria-hidden="true"></div>
									<div class={['hero__gate-run', 'hero__gate-run--wide', so_o?.gateRun]} aria-hidden="true"></div>
									<div class={['hero__gate-side', so_o?.gateSide, so_o?.fact, so_oi?.[fact.id]?.fact]}>
										<p data-so-text={so_text?.('facts.label', fact.id)} class={['hero__gate-block', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</p>
										<p data-so-text={so_text?.('facts.value', fact.id)} class={['hero__gate-words', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{#if goes(fact.link)}<SoLink link={fact.link} appearance="plain" class="hero__gate-link">{fact.value}</SoLink>{:else}{fact.value}{/if}</p>
									</div>
									{#if has(fact.after)}
										<div class="hero__gate-through" aria-hidden="true"></div>
										<div class="hero__gate-run hero__gate-run--one" aria-hidden="true"></div>
										<div class="hero__gate-side hero__gate-side--one">
											<span class="hero__gate-block" aria-hidden="true"></span>
											<p data-so-text={so_text?.('facts.after', fact.id)} class="hero__gate-words" style:--hero-word={longest(fact.after)}>{fact.after}</p>
										</div>
									{/if}
								</div>
							{/if}
							{/each}
						{:else}
						<!-- Each fact is a term and its description; one with a single line of words is a plain line. -->
						<div class={['hero__facts', `hero__facts--count-${rows.length}`, paired && 'hero__facts--paired']}>
							{#each facts ?? [] as fact (fact.id)}
								{#if rows.includes(fact)}
									{@const labelled = has(fact.label) && has(fact.value) && panel !== 'portraits' && panel !== 'compare'}
									<svelte:element this={labelled ? 'dl' : 'div'} class={['hero__fact', goes(fact.link) && 'hero__fact--linked', so_o?.fact, so_oi?.[fact.id]?.fact]} style:--hero-at={panel === 'cascade' ? rows.indexOf(fact) + 1 : undefined}>
										{#if panel === 'portraits'}
											<div class={['hero__portrait', layout === 'column-end' && !principal && so_o?.portrait, layout === 'column-end' && !principal && so_oi?.[fact.id]?.portrait]}>
												{#if has(fact.image)}
													<SoImage image={fact.image} eager={so_eager} sizes="(max-width: 599px) 96px, 33vw" class={['hero__portrait-image', so_o?.portraitImage, so_oi?.[fact.id]?.portraitImage]} />
												{:else}
													<span class="hero__initials" aria-hidden="true">{initials(has(fact.label) ? fact.label : fact.value)}</span>
												{/if}
											</div>
										{/if}
										{#if has(fact.label)}<svelte:element this={labelled ? 'dt' : 'p'} data-so-text={so_text?.('facts.label', fact.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{#if goes(fact.link)}<SoLink link={fact.link} appearance="plain" class="hero__fact-link">{fact.label}</SoLink>{:else}{fact.label}{/if}</svelte:element>{/if}
										{#if has(fact.value)}<svelte:element this={labelled ? 'dd' : 'p'} data-so-text={so_text?.('facts.value', fact.id)} class={['hero__fact-value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{#if panel === 'compare' && has(beforeLabel)}<span class="hero__compare-label hero__compare-label--row">{beforeLabel}</span>{/if}{#if goes(fact.link) && !has(fact.label)}<SoLink link={fact.link} appearance="plain" class="hero__fact-link">{fact.value}</SoLink>{:else}{fact.value}{/if}</svelte:element>{/if}
										{#if panel === 'compare' && has(fact.after)}<p data-so-text={so_text?.('facts.after', fact.id)} class={['hero__fact-after', so_o?.factAfter, so_oi?.[fact.id]?.factAfter]}>{#if has(afterLabel)}<span class="hero__compare-label hero__compare-label--row">{afterLabel}</span>{/if}{fact.after}</p>{/if}
									</svelte:element>
								{/if}
							{/each}
						</div>
						{/if}
					</div>
				{/if}
				{#if hasPicture}
					<figure class={['hero__figure', so_o?.figure]}>
						<SoImage {image} eager={so_eager} sizes={pictureSizes} frame={so_px?.media} class={['hero__media', so_o?.media]} />
					</figure>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, and the field beside the rail takes the other one: the theme's
	   evidence colours where it has them, the dark section's or the card's on any other theme. */
	.hero {
		--hero-field: var(--so-color-field, var(--so-color-inverse));
		--hero-on-field: var(--so-color-on-field, var(--so-color-on-inverse));
		--hero-mark: var(--so-color-field-mark, var(--so-color-on-inverse));
		--hero-door: var(--so-color-door, var(--so-color-brand));
		--hero-on-door: var(--so-color-on-door, var(--so-color-on-brand));
		--hero-quiet: var(--so-color-muted);
		/* How far the field runs past the container to the window's edge. */
		--hero-bleed: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding-block: var(--so-space-xl) 0;
		padding-inline: var(--so-container-gutter);
		/* The field runs to the window's edge, scrollbar and all, and is cut there. */
		overflow-x: clip;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		--hero-field: var(--so-color-plate, var(--so-color-surface));
		--hero-on-field: var(--so-color-on-plate, var(--so-color-text));
		--hero-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--aside-none) {
		padding-block-end: var(--so-space-2xl);
	}
	/* Japanese and other unspaced scripts break between phrases, never inside a word. */
	.hero:where(:lang(ja)) {
		word-break: auto-phrase;
	}

	/* The Container part: masthead, then the text and the field, one column until desktop. Its split is how many of
	   twelve columns the text takes beside the field from desktop up. */
	.hero__inner {
		--hero-split: 4;
		--hero-tall-split: 5;
		--hero-portraits-split: 4;
		--hero-vista-split: 5;
		--hero-heading-split: 7;
		--hero-patch-split: 8;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.hero__masthead {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.hero__eyebrow {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: inherit;
	}
	.hero__heading {
		margin-block-start: var(--so-space-md);
		max-width: 14em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	/* A long heading (past about sixty characters) steps down to the page heading's size, so the field under it keeps
	   its place on the first screen. */
	.hero__heading:where(.hero__heading--long) {
		max-width: 18em;
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.hero__eyebrow:where(:only-child),
	.hero__heading:where(:first-child) {
		margin-block-start: 0;
	}

	/* The Copy part: the supporting text and the actions, in the rail. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		padding-block: var(--so-space-md) var(--so-space-xl);
	}
	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--hero-quiet);
		text-wrap: pretty;
	}
	/* Stacked and full width on a phone, a row from tablet up. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-md);
		width: 100%;
	}
	.hero__actions:where(.hero__lead + *) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
	}

	/* The field: its ground runs past the container on both sides of a phone, and past its end from desktop up. What is
	   drawn straight on it (links, focus rings) takes the field's own ink. */
	.hero__aside {
		--hero-panel-width-adjustment: 0;
		--so-surface-ink: var(--hero-on-field);
		--so-surface-ink-text: var(--hero-field);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		--hero-hairline: color-mix(in srgb, currentColor 24%, transparent);
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		margin-inline: calc(-1 * var(--so-container-gutter));
		background: var(--hero-field);
		color: var(--hero-on-field);
	}
	.hero__panel {
		--hero-stage-drop: 3.75;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
	}
	.hero__panel-title {
		font-stretch: var(--so-space-heading-width, 100%);
		padding-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.hero__facts {
		container-type: inline-size;
		display: grid;
		flex: 1 1 auto;
		column-gap: var(--so-grid-gutter);
		font-variant-numeric: tabular-nums;
		counter-reset: hero-fact;
	}
	.hero__fact {
		position: relative;
		min-width: 0;
		margin: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--hero-hairline);
		counter-increment: hero-fact;
	}
	.hero__fact-label {
		margin: 0;
		font-stretch: var(--so-space-heading-width, 100%);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.hero__fact-value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: color-mix(in srgb, var(--hero-on-field) 80%, var(--hero-field));
		text-wrap: pretty;
	}

	/* A route: the link's own box stretches over the whole row or door, with an arrow at its end. */
	.hero__fact:where(.hero__fact--linked) {
		padding-inline-end: var(--so-space-2xl);
	}
	.hero__fact:where(.hero__fact--linked)::after {
		content: '→';
		content: '→' / '';
		position: absolute;
		inset-block-start: var(--so-space-md);
		inset-inline-end: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-body-weight);
		pointer-events: none;
	}
	.hero__fact:where(.hero__fact--linked:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.hero__fact) :global(.hero__fact-link) {
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
	}
	:where(.hero:not(.hero--panel-portraits, .hero--panel-compare)) :global(.hero__fact-link) {
		display: block;
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
	}
	:where(.hero__fact) :global(.hero__fact-link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.hero__fact) :global(.hero__fact-link:where(:focus-visible)) {
		outline: none;
	}
	:where(.hero__fact) :global(.hero__fact-link:where(:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.hero--panel-compare) :global(.hero__fact-link:where(:focus-visible))::after {
		/* Two edges so that one stays visible on each half of the comparison. */
		box-shadow: 0 0 0 3px var(--hero-field);
	}
	:where(.hero--panel-routes, .hero--panel-portraits, .hero--panel-cascade) :global(.hero__fact-link:where(:focus-visible))::after {
		outline-offset: -4px;
	}
	@media (hover: hover) {
		:where(.hero__fact--linked:hover) :global(.hero__fact-link) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.18em;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.hero__fact:where(.hero__fact--linked)::after {
			transition: translate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.hero__fact:where(.hero__fact--linked:hover)::after {
			translate: 4px 0;
		}
		.hero__fact:where(.hero__fact--linked:hover:dir(rtl))::after {
			translate: -4px 0;
		}
	}

	/* The index: the number in a column of its own, the title, its line under it or beside it where there is room. */
	:where(.hero--panel-index) .hero__fact {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		align-content: center;
		row-gap: var(--so-space-xs);
	}
	:where(.hero--panel-index, .hero--panel-steps) .hero__fact::before {
		content: counter(hero-fact, decimal-leading-zero);
		content: counter(hero-fact, decimal-leading-zero) / '';
		font-family: var(--so-text-numeral-family, var(--so-text-h3-family));
		font-size: var(--so-text-numeral-size, var(--so-text-lead-size));
		line-height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height));
		font-weight: var(--so-text-numeral-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-numeral-tracking, normal);
		color: var(--hero-mark);
	}
	/* Ochre would be faint on a light field, so the numbers take the field's ink there. */
	.hero:where(.hero--tone-inverse) {
		--hero-mark: color-mix(in srgb, var(--hero-on-field) 72%, var(--hero-field));
	}
	:where(.hero--panel-index) .hero__fact-label,
	:where(.hero--panel-index) .hero__fact-value {
		grid-column: 2;
	}
	:where(.hero--panel-index) .hero__fact:where(.hero__fact--linked)::after {
		inset-block: 0;
		align-content: center;
	}
	@container (min-width: 560px) {
		:where(.hero--panel-index .hero__facts:not(.hero__facts--paired)) .hero__fact {
			grid-template-columns: 3rem minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: center;
		}
		:where(.hero--panel-index .hero__facts:not(.hero__facts--paired)) .hero__fact-value {
			grid-column: 3;
		}
		:where(.hero--panel-index .hero__facts:not(.hero__facts--paired)) .hero__fact-label:where(:only-child) {
			grid-column: 2 / -1;
		}
	}

	/* The record: a title, then small labels over their values. */
	:where(.hero--panel-ledger) .hero__panel-title {
		padding-block-end: var(--so-space-lg);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.88);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	:where(.hero--panel-ledger) .hero__fact {
		padding-block: var(--so-space-md) var(--so-space-md);
	}
	:where(.hero--panel-ledger) .hero__fact-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: color-mix(in srgb, var(--hero-on-field) 82%, var(--hero-field));
	}
	:where(.hero--panel-ledger) .hero__fact-value {
		/* design-lint-allow literal-font-weight: the value's 500 sits between its label's 400 and a title's 600 */
		font-weight: 500;
		color: inherit;
	}
	:where(.hero--panel-ledger) .hero__fact-label:where(:only-child) {
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-button-weight);
		color: inherit;
	}
	:where(.hero--panel-ledger) .hero__fact:where(.hero__fact--linked)::after {
		inset-block-start: var(--so-space-md);
		font-size: var(--so-text-body-size);
	}
	:where(.hero--panel-ledger) .hero__fact:where(.hero__fact--linked) {
		padding-inline-end: var(--so-space-lg);
	}

	/* The steps: a large number over each, side by side from tablet up. */
	:where(.hero--panel-steps) .hero__fact {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}

	:where(.hero--panel-steps) .hero__fact-label {
		font-size: clamp(var(--so-text-body-size), 160cqi / var(--hero-word, 8), var(--so-text-h3-size));
	}

	/* The doors: each route a ground of its own, its words as large as a section's heading, the whole door the link. */
	:where(.hero--panel-routes) .hero__panel {
		container: doors / inline-size;
		flex: 1 1 auto;
		padding: 0;
	}
	:where(.hero--panel-routes) .hero__panel-title {
		padding: var(--so-space-md) var(--so-container-gutter);
	}
	:where(.hero--panel-routes) .hero__facts {
		gap: 0;
	}
	:where(.hero--panel-routes) .hero__fact {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg) var(--so-container-gutter);
		border-block-start: 0;
	}
	:where(.hero--panel-routes) .hero__fact:where(:nth-child(2n)) {
		--hero-on-field: var(--hero-on-door);
		--hero-field: var(--hero-door);
		background: var(--hero-field);
		color: var(--hero-on-field);
	}
	:where(.hero--panel-routes .hero__fact--linked) .hero__fact-label {
		padding-inline-end: calc(1em + var(--so-space-xs));
	}
	:where(.hero--panel-routes) .hero__fact-label {
		font-family: var(--so-text-h1-family);
		/* Leave a letter's width for the arrow. All doors use the longest word as their measure. */
		font-size: clamp(var(--so-text-h3-size), 100cqi / (1.25 + 0.55 * var(--hero-word, 8)), var(--so-text-h1-size));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.hero--panel-routes) .hero__fact-value {
		max-width: 22em;
		color: color-mix(in srgb, currentColor 88%, transparent);
	}
	:where(.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
		inset-block-start: var(--so-space-lg);
		inset-inline-end: var(--so-container-gutter);
		font-size: clamp(var(--so-text-h3-size), 100cqi / (1.25 + 0.55 * var(--hero-word, 8)), var(--so-text-h1-size));
		line-height: var(--so-text-h1-line-height);
	}

	@container doors (min-width: 38rem) {
		.hero__facts:where(:not(.hero__facts--count-1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.hero__fact:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container doors (min-width: 62rem) {
		.hero__facts:where(.hero__facts--count-3, .hero__facts--count-6) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.hero__facts--count-3) .hero__fact:where(:last-child) {
			grid-column: auto;
		}
	}
	:where(.hero--panel-routes) .hero__fact:where(:nth-child(n + 3)) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
	}

	/* The portraits: each fact a picture with its name and a line under it, two across on a phone. */
	:where(.hero--panel-portraits) .hero__facts {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-lg);
	}
	:where(.hero--panel-portraits) .hero__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: 0;
		border-block-start: 0;
	}
	:where(.hero--panel-portraits) .hero__fact:where(.hero__fact--linked)::after {
		content: none;
	}
	:where(.hero--panel-portraits .hero__fact--linked) .hero__fact-label::after {
		content: '\00a0→';
		content: '\00a0→' / '';
	}
	:where(.hero--panel-portraits .hero__fact--linked) .hero__fact-label:where(:dir(rtl))::after {
		content: '\00a0←';
		content: '\00a0←' / '';
	}
	.hero__portrait {
		position: relative;
		overflow: clip;
		flex: 1 1 auto;
		aspect-ratio: 4 / 5;
		margin-block-end: var(--so-space-xs);
		background: color-mix(in srgb, currentColor 10%, transparent);
	}
	.hero__initials {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.hero__portrait) :global(.hero__portrait-image) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: cover;
		object-position: 50% 12%;
	}

	/* The picture, flush to the field's edges. Its ratio is the Image container part's, and it grows to fill the field. */
	.hero__figure {
		position: relative;
		overflow: clip;
		flex: 1 0 auto;
		width: 100%;
		max-width: 100%;
		aspect-ratio: 2 / 1;
		object-fit: cover;
	}
	:where(.hero__figure) :global(.hero__media) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: inherit;
		object-position: inherit;
	}
	/* On a phone the picture opens the field, under the actions, and the words follow it. */
	:where(.hero--aside-both) .hero__figure {
		order: -1;
	}
	:where(.hero--aside-both:is(.hero--panel-steps, .hero--panel-routes)) .hero__figure {
		aspect-ratio: 5 / 2;
	}

	/* A panorama opens the page on a phone too, over the heading. */
	@media (max-width: 1023.98px) {
		:where(.hero--layout-panorama) .hero__aside {
			order: -1;
			margin-block: calc(-1 * var(--so-space-xl)) var(--so-space-xl);
		}
		:where(.hero--layout-panorama.hero--aside-both) .hero__figure {
			aspect-ratio: 2 / 1;
		}
	}

	@media (min-width: 768px) {
		.hero {
			padding-block-start: var(--so-space-2xl);
		}
		:where(.hero--layout-panorama) .hero__aside {
			margin-block-start: calc(-1 * var(--so-space-2xl));
		}
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
		.hero__facts:where(.hero__facts--paired),
		:where(.hero--panel-ledger.hero--aside-panel) .hero__facts:where(:not(.hero__facts--count-1)),
		:where(.hero--panel-steps) .hero__facts:where(:not(.hero__facts--count-1)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.hero--panel-steps) .hero__facts:where(.hero__facts--count-3, .hero__facts--count-5, .hero__facts--count-6) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.hero__panel {
			padding-block: var(--so-space-xl);
		}
		:where(.hero--panel-routes) .hero__fact {
			justify-content: space-between;
			min-height: 16rem;
		}
	}

	/* From desktop the rail begins under the masthead: the text takes its share of the columns (four of twelve by
	   default, rounded once to the grid's count) and the field the rest, out to the window's edge. The opening is as tall
	   as the first screen under a 64px header, up to 46rem, so the field's foot is the fold. */
	@media (min-width: 1024px) {
		.hero {
			min-height: min(calc(100vh - 4.0625rem), 46rem);
			padding-block-start: calc(var(--so-space-2xl) + var(--so-space-2xs));
		}
		/* Text alone, or a short record with no picture, is as tall as what it says. */
		.hero:where(.hero--aside-none, .hero--aside-panel.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot)) {
			min-height: 0;
		}
		.hero__inner {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			grid-template-rows: auto minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.hero__masthead {
			grid-row: 1;
			grid-column: 1 / -1;
			/* A look with larger openings takes the room back here, so the field's last row stays above the fold. */
			padding-block-end: max(var(--so-space-lg), calc(var(--so-space-2xl) - 2 * max(0px, var(--so-text-display-size) - 4.75rem)));
		}
		/* The rail opens on one ink rule, level with the field's top edge. */
		.hero__content {
			grid-row: 2;
			grid-column: 1 / var(--hero-line);
			padding-block: var(--so-space-lg) var(--so-space-xl);
			border-block-start: 1px solid currentColor;
		}
		/* Alone in the rail beside a field, the text is set a step larger. */
		.hero__lead {
			font-size: calc(var(--so-text-lead-size) * 1.15);
			line-height: 1.45;
		}
		.hero__actions:where(.hero__lead + *) {
			margin-block-start: var(--so-space-xl);
		}
		.hero__aside {
			grid-row: 2;
			grid-column: var(--hero-line) / -1;
			margin-inline: 0 calc(-1 * var(--hero-bleed));
		}
		.hero__panel {
			flex: 1 1 auto;
			padding-block: var(--so-space-md);
			padding-inline: var(--so-space-xl) var(--hero-bleed);
		}
		/* With no title over them the first row hangs from the field's own edge. */
		.hero__panel:where(.hero__panel--untitled) {
			padding-block: 0;
		}
		:where(.hero__panel--untitled .hero__facts:not(.hero__facts--paired)) > .hero__fact:where(:first-child),
		:where(.hero__panel--untitled .hero__facts--paired) > .hero__fact:where(:nth-child(-n + 2)) {
			border-block-start: 0;
		}
		:where(.hero--aside-none) .hero__content {
			grid-column: 1 / -1;
		}
		:where(.hero--no-content) .hero__aside {
			grid-column: 1 / -1;
			margin-inline-start: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--no-content) .hero__panel {
			padding-inline-start: var(--hero-bleed);
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			flex: 1 1 auto;
		}
		:where(.hero--aside-none) :where(.hero__actions) :global(:is(.hero__primary, .hero__secondary)) {
			flex: 0 1 auto;
		}
		:where(.hero--panel-index) .hero__facts {
			grid-auto-rows: 1fr;
		}
		:where(.hero--panel-ledger) .hero__facts {
			align-content: start;
		}
		:where(.hero--panel-ledger) .hero__panel {
			padding-block: var(--so-space-xl);
		}
		:where(.hero--panel-steps) .hero__fact {
			padding-block-start: var(--so-space-lg);
		}
		:where(.hero--panel-steps) .hero__fact:where(.hero__fact--linked) {
			padding-inline-end: 0;
		}
		:where(.hero--panel-routes) .hero__panel {
			padding: 0;
		}
		:where(.hero--panel-routes) .hero__fact {
			padding: var(--so-space-lg) var(--so-space-xl) var(--so-space-xl);
		}
		:where(.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
			inset-inline-end: var(--so-space-xl);
		}

		.hero__figure {
			aspect-ratio: auto;
			min-height: 16rem;
		}
		/* Beside the index the picture fills its side of the field. */
		:where(.hero--aside-both.hero--panel-index:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__aside {
			flex-direction: row;
		}
		:where(.hero--aside-both.hero--panel-index:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__figure {
			flex: 1 1 50%;
			order: 1;
		}
		:where(.hero--aside-both.hero--panel-index:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__panel {
			flex: 1 1 50%;
			padding-inline-end: var(--so-space-xl);
		}
		:where(.hero--aside-both.hero--layout-media-start.hero--panel-index) .hero__figure {
			order: -1;
		}
		/* The window's edge is not part of the share: the words keep half of the columns at any width. */
		:where(.hero--aside-both.hero--layout-media-start.hero--panel-index) .hero__panel {
			flex-basis: calc(50% + var(--hero-bleed) / 2);
			padding-inline-end: var(--hero-bleed);
		}
		/* The record is one ground from end to end: its title runs across the whole field, and under it the picture stands
		   at the field's foot, flush to one edge, with the record beside it. */
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__aside {
			display: grid;
			grid-template-columns: minmax(0, calc(22rem + var(--hero-panel-width-adjustment) * 1rem)) minmax(0, 1fr);
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__panel {
			display: grid;
			grid-row: 1 / -1;
			grid-column: 1 / -1;
			grid-template-rows: subgrid;
			grid-template-columns: subgrid;
			padding-block: var(--so-space-lg) 0;
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__panel-title {
			grid-row: 1;
			grid-column: 1 / -1;
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__facts {
			grid-row: 2;
			grid-column: 1;
			padding-inline-end: var(--so-space-xl);
			padding-block-end: var(--so-space-md);
			grid-template-rows: auto;
			grid-auto-rows: auto;
			align-content: space-between;
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__fact-value {
			font-size: var(--so-text-lead-size);
			line-height: 1.4;
		}
		:where(.hero--aside-both.hero--panel-ledger:not(.hero--layout-column, .hero--layout-foot, .hero--layout-panorama, .hero--layout-picture-rail, .hero--layout-cover, .hero--layout-patch)) .hero__figure {
			grid-row: 2;
			grid-column: 2;
		}
		:where(.hero--aside-both.hero--panel-ledger.hero--layout-media-start) .hero__aside {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc(21rem + var(--hero-panel-width-adjustment) * 1rem + var(--hero-bleed)));
		}
		:where(.hero--aside-both.hero--panel-ledger.hero--layout-media-start) .hero__facts {
			grid-column: 2;
			padding-inline: var(--so-space-lg) 0;
		}
		:where(.hero--aside-both.hero--panel-ledger.hero--layout-media-start) .hero__figure {
			grid-column: 1;
		}
		/* Above the steps or the doors it is a narrow strip. */
		:where(.hero--aside-both:is(.hero--panel-steps, .hero--panel-routes)) .hero__figure {
			flex: 1 1 9rem;
			min-height: 9rem;
		}
		:where(.hero--aside-both:is(.hero--panel-steps, .hero--panel-routes)) .hero__panel {
			flex: 0 0 auto;
		}

		/* Full height: the heading joins the rail, a column wider by a split of its own, and the field runs the
		   whole height of the opening, from the header down. */
		:where(.hero--layout-column) .hero__inner {
			--hero-line: calc(round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-tall-split) / 12)), 1) + 1);
			grid-template-rows: minmax(0, 1fr) auto;
		}
		:where(.hero--layout-column) .hero__masthead {
			grid-column: 1 / var(--hero-line);
			align-self: end;
			padding-block-end: var(--so-space-lg);
		}
		/* A narrow share brings the heading's size down with it, and a narrow field its titles', so a long word holds. */
		:where(.hero--layout-column) .hero__heading {
			font-size: clamp(var(--so-text-h3-size), min(21cqi, 172cqi / var(--hero-title-word, 10)), var(--so-text-display-size) * 1.02);
		}
		:where(.hero--layout-column) .hero__aside {
			grid-row: 1 / -1;
			margin-block-start: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs)));
		}
		/* With no picture over them the facts have the whole field: a row each, sharing its height, the answers large. */
		:where(.hero--layout-column.hero--aside-panel.hero--panel-ledger:not(.hero--size-compact)) .hero__facts,
		:where(.hero--layout-column-end.hero--aside-panel.hero--panel-ledger:not(.hero--size-compact)) .hero__facts {
			grid-template-columns: minmax(0, 1fr);
			grid-auto-rows: 1fr;
		}
		:where(.hero--layout-column.hero--aside-panel.hero--panel-ledger:not(.hero--size-compact), .hero--layout-column-end.hero--aside-panel.hero--panel-ledger:not(.hero--size-compact)) .hero__fact {
			align-content: center;
		}
		:where(.hero--layout-column.hero--aside-panel.hero--panel-ledger:not(.hero--size-compact), .hero--layout-column-end.hero--aside-panel.hero--panel-ledger:not(.hero--size-compact)) .hero__fact-value {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
		/* The heading, the text and the actions stand together at the foot of the rail, one statement beside the field. */
		:where(.hero--layout-column) .hero__content {
			align-self: end;
		}
		/* The same opening with its field at the start of the page and the words at its end. */
		:where(.hero--layout-column-end) .hero__inner {
			--hero-turn: calc(var(--hero-columns) + 2 - var(--hero-line));
		}
		:where(.hero--layout-column-end) .hero__masthead,
		:where(.hero--layout-column-end) .hero__content {
			grid-column: var(--hero-turn) / -1;
		}
		:where(.hero--layout-column-end) .hero__aside {
			grid-column: 1 / var(--hero-turn);
			margin-inline: calc(-1 * var(--hero-bleed)) 0;
		}
		:where(.hero--layout-column-end) .hero__panel {
			padding-inline: var(--hero-bleed) var(--so-space-xl);
		}
		:where(.hero--layout-column.hero--aside-both.hero--panel-ledger) .hero__facts {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		}
		:where(.hero--layout-column.hero--aside-both.hero--panel-ledger) .hero__fact {
			padding-block: 0;
			border-block-start: 0;
		}
		:where(.hero--layout-column.hero--aside-both.hero--panel-ledger) .hero__panel {
			padding-block: var(--so-space-lg);
		}
		:where(.hero--layout-column.hero--aside-both) .hero__figure {
			flex: 1 1 auto;
		}
		:where(.hero--layout-column.hero--aside-both) .hero__panel {
			flex: 0 0 auto;
		}
		/* An index with the full height to itself is the opening: its titles are as large as a page's heading. */
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact {
			/* Reserve one track for the number and a matching measure for the arrow. */
			--hero-index-rail: 4rem;
			grid-template-columns: var(--hero-index-rail) minmax(0, 1fr);
			align-items: baseline;
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact::before {
			font-size: calc(var(--so-text-h2-size) * 0.72);
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact-label {
			font-family: var(--so-text-h1-family);
			font-size: clamp(var(--so-text-h3-size), (100cqi - 2 * var(--hero-index-rail)) * 1.65 / var(--hero-word, 9), var(--so-text-h1-size) * 0.84);
			line-height: var(--so-text-h1-line-height);
			font-weight: var(--so-text-h1-weight);
			letter-spacing: var(--so-text-h1-tracking);
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact-value {
			grid-column: 2;
		}
		/* The words keep to the rows beside them: the heading opens level with the first, the text starts at the middle
		   of the field, and the action stands level with the last. */
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel:not(.hero--size-compact)) .hero__inner {
			grid-template-rows: minmax(min-content, 1fr) minmax(min-content, 1fr);
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel:not(.hero--size-compact)) .hero__masthead {
			align-self: start;
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel:not(.hero--size-compact)) .hero__heading {
			font-size: clamp(var(--so-text-h3-size), min(16cqi, 168cqi / var(--hero-title-word, 10)), var(--so-text-display-size) * 1.02);
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel:not(.hero--size-compact)) .hero__content {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			justify-content: space-between;
			align-self: stretch;
			border-block-start: 0;
		}
		:where(.hero--layout-column.hero--panel-index.hero--aside-panel) .hero__fact:where(.hero__fact--linked)::after {
			font-size: clamp(var(--so-text-h3-size), (100cqi - 2 * var(--hero-index-rail)) * 1.65 / var(--hero-word, 9), var(--so-text-h1-size) * 0.84);
		}

		/* A short index beside the text is the firm's register: each title as large as a section's heading, its line under it. */
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact {
			grid-template-columns: 4rem minmax(0, 1fr);
			column-gap: 0;
			align-items: baseline;
			padding-block: var(--so-space-md);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact::before {
			font-size: calc(var(--so-text-h2-size) * 0.68);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact-label {
			font-family: var(--so-text-h2-family);
			font-size: calc(var(--so-text-h2-size) * 0.92);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact-value {
			grid-column: 2;
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
		:where(.hero--aside-panel.hero--panel-index:not(.hero--layout-column, .hero--layout-foot) .hero__facts:not(.hero__facts--paired)) .hero__fact:where(.hero__fact--linked)::after {
			font-size: calc(var(--so-text-h2-size) * 0.8);
		}

		/* Along the foot: the heading has the whole width, the text stands in the wide column under it, and the field is a
		   band from one edge of the window to the other, its rows side by side. */
		:where(.hero--layout-foot) .hero__inner {
			grid-template-rows: auto minmax(0, 1fr) auto;
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__inner {
			grid-template-rows: auto auto minmax(0, 1fr);
		}
		:where(.hero--layout-foot) .hero__masthead {
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero--layout-foot) .hero__heading {
			max-width: 13em;
		}
		:where(.hero--layout-foot:not(.hero--panel-routes)) .hero__heading:where(:not(.hero__heading--long)) {
			font-size: calc(var(--so-text-display-size) * 1.24);
		}
		:where(.hero--layout-foot) .hero__content {
			grid-column: var(--hero-line) / -1;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: end;
			justify-content: space-between;
			gap: var(--so-space-lg) var(--so-space-xl);
			padding-block: 0 var(--so-space-2xl);
			border-block-start: 0;
		}
		:where(.hero--layout-foot) .hero__lead {
			flex: 1 1 22rem;
		}
		:where(.hero--layout-foot) .hero__actions {
			flex: 0 0 auto;
			margin-block-start: 0;
		}
		:where(.hero--layout-foot) .hero__aside {
			grid-row: 3;
			grid-column: 1 / -1;
			margin-inline: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--layout-foot) .hero__panel {
			padding-inline: var(--hero-bleed);
		}
		:where(.hero--layout-foot:is(.hero--panel-index, .hero--panel-steps, .hero--panel-ledger)) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
		}
		:where(.hero--layout-foot:is(.hero--panel-index, .hero--panel-steps)) .hero__fact {
			padding-block: var(--so-space-xs) var(--so-space-lg);
			border-block-start: 0;
		}
		:where(.hero--layout-foot.hero--panel-index) .hero__fact {
			display: flex;
			flex-direction: column;
			align-items: start;
			align-content: start;
			gap: var(--so-space-xs);
		}
		:where(.hero--layout-foot:is(.hero--panel-index, .hero--panel-steps)) .hero__fact:where(.hero__fact--linked)::after {
			inset-block: var(--so-space-xs) auto;
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__panel {
			padding: 0;
		}
		/* Two doors for the two kinds of visitor the page is for, as large as the heading over them. */
		:where(.hero--layout-foot.hero--panel-routes) .hero__facts {
			flex: 1 1 auto;
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact-label {
			font-family: var(--so-text-display-family);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact-label,
		:where(.hero--layout-foot.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
			font-size: clamp(var(--so-text-h3-size), 100cqi / (1.25 + 0.55 * var(--hero-word, 8)), var(--so-text-display-size));
			line-height: var(--so-text-display-line-height);
		}
		:where(.hero--layout-foot.hero--panel-routes .hero__facts--count-2) .hero__fact:where(:first-child) {
			padding-inline-start: var(--hero-bleed);
		}
		:where(.hero--layout-foot.hero--panel-routes .hero__facts--count-2) .hero__fact:where(:last-child) {
			padding-inline-end: var(--hero-bleed);
		}
		:where(.hero--layout-foot.hero--panel-routes .hero__facts--count-2) .hero__fact:where(.hero__fact--linked:last-child)::after {
			inset-inline-end: var(--hero-bleed);
		}

		/* Panorama: the picture opens the page from edge to edge, and under it the text takes the rail and the heading the
		   wide column. Any evidence is a band at the picture's foot. */
		:where(.hero--layout-panorama) .hero__inner {
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.hero--layout-panorama) .hero__aside {
			grid-row: 1;
			grid-column: 1 / -1;
			margin-block-start: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs)));
			margin-inline: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--layout-panorama) .hero__figure {
			flex: 0 0 auto;
			/* A look with larger openings takes the room from the picture, so the heading stays on the first screen. */
			height: calc(clamp(18rem, 44vh, 26rem) - 4 * max(0px, var(--so-text-display-size) - 4.75rem));
			min-height: 0;
		}
		:where(.hero--layout-panorama) .hero__panel {
			flex: 0 0 auto;
			padding-inline: var(--hero-bleed);
		}
		:where(.hero--layout-panorama:is(.hero--panel-portraits, .hero--panel-ledger, .hero--panel-steps)) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
		}
		:where(.hero--layout-panorama) .hero__masthead {
			grid-row: 2;
			grid-column: var(--hero-line) / -1;
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		:where(.hero--layout-panorama) .hero__content {
			grid-row: 2;
			margin-block-start: var(--so-space-xl);
			padding-block: var(--so-space-md) var(--so-space-2xl);
		}

		/* Picture in the rail: a tall picture from the window's start edge fills the rail, and the heading, the text and the
		   field stand beside it in the wide column. */
		:where(.hero--layout-picture-rail) .hero__inner {
			position: relative;
			grid-template-rows: auto auto minmax(0, 1fr);
		}
		:where(.hero--layout-picture-rail) .hero__masthead {
			grid-column: var(--hero-line) / -1;
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero--layout-picture-rail) .hero__heading {
			font-size: calc(var(--so-text-display-size) * 0.94);
		}
		:where(.hero--layout-picture-rail) .hero__content {
			grid-column: var(--hero-line) / -1;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: end;
			justify-content: space-between;
			gap: var(--so-space-lg) var(--so-space-xl);
			padding-block: 0 var(--so-space-xl);
			border-block-start: 0;
		}
		:where(.hero--layout-picture-rail) .hero__lead {
			flex: 1 1 22rem;
			font-size: var(--so-text-lead-size);
		}
		:where(.hero--layout-picture-rail) .hero__actions {
			flex: 0 0 auto;
			margin-block-start: 0;
		}
		:where(.hero--layout-picture-rail) .hero__aside {
			position: static;
			grid-row: 3;
		}
		/* The field starts where the picture stops, and its words keep the heading's line. */
		:where(.hero--layout-picture-rail.hero--aside-both.hero--panel-index) .hero__aside {
			margin-inline-start: calc(-1 * var(--so-grid-gutter));
		}
		:where(.hero--layout-picture-rail.hero--panel-index) .hero__panel {
			flex: 1 1 auto;
			padding-inline: var(--so-grid-gutter) var(--hero-bleed);
		}
		:where(.hero--layout-picture-rail.hero--panel-index) .hero__fact {
			align-items: center;
		}
		:where(.hero--layout-picture-rail) .hero__figure {
			position: absolute;
			inset-block: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs))) 0;
			inset-inline-start: calc(-1 * var(--hero-bleed));
			width: calc((100% + var(--so-grid-gutter)) * var(--hero-span) / var(--hero-columns) - var(--so-grid-gutter) + var(--hero-bleed));
			max-width: none;
			min-height: 0;
		}
		:where(.hero--layout-picture-rail:not(.hero--aside-both, .hero--aside-picture)) :is(.hero__masthead, .hero__content, .hero__aside) {
			grid-column: 1 / -1;
		}
	}

	/* Portraits side by side: the row of people is the field, and each picture gives up height before a name does. */
	@media (min-width: 768px) {
		:where(.hero--panel-portraits) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@media (min-width: 1024px) {
		:where(.hero--panel-portraits) .hero__panel {
			padding-block: var(--so-space-lg);
		}
		:where(.hero--panel-portraits) .hero__facts {
			grid-template-rows: minmax(0, 1fr) auto auto;
			row-gap: var(--so-space-xs);
		}
		/* Picture, name and work keep a line each across the row, so a name of two lines never shortens its picture. */
		:where(.hero--panel-portraits) .hero__fact {
			display: grid;
			grid-row: span 3;
			grid-template-rows: subgrid;
			row-gap: var(--so-space-xs);
		}
		:where(.hero--layout-column.hero--panel-portraits:not(.hero--principal)) .hero__facts {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
		}
		:where(.hero--panel-portraits) .hero__portrait {
			flex: 1 1 14rem;
			aspect-ratio: auto;
			min-height: 14rem;
		}
		:where(.hero--layout-foot.hero--panel-portraits) .hero__inner {
			grid-template-rows: auto auto minmax(0, 1fr);
		}
		:where(.hero--layout-foot.hero--panel-portraits) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
		}
		:where(.hero--layout-foot.hero--panel-portraits) .hero__panel {
			padding-block: 0 var(--so-space-md);
		}
	}

	/* On a phone each person is a row: the portrait beside the name and the work, so none is left alone on a line. */
	@media (max-width: 599.98px) {
		:where(.hero--panel-portraits) .hero__facts {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-xs);
		}
		:where(.hero--panel-portraits) .hero__fact {
			display: grid;
			grid-template-columns: 6rem minmax(0, 1fr);
			grid-template-rows: 1fr auto;
			column-gap: var(--so-space-md);
		}
		:where(.hero--panel-portraits) .hero__portrait {
			grid-row: 1 / span 2;
			margin-block-end: 0;
			aspect-ratio: 1;
		}
		:where(.hero--panel-portraits) .hero__fact-label {
			align-self: end;
		}
		:where(.hero--panel-portraits) .hero__fact-value {
			grid-column: 2;
			align-self: start;
		}
	}
	/* Doors lead with their own words, so the heading over them is a line, not a poster. */
	@media (max-width: 1023.98px) {
		:where(.hero--layout-doors) .hero__heading {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
		}
		:where(.hero--layout-doors) .hero__masthead:where(:last-child, :has(+ .hero__aside)) {
			padding-block-end: var(--so-space-lg);
		}
	}

	/* ---- Before and after: what was on the field, what is on a plate that takes the end half from top to foot ---- */
	.hero__compare-head {
		display: none;
	}
	.hero__compare-label {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.hero__compare-label:where(.hero__compare-label--row) {
		display: block;
		margin-block-end: var(--so-space-xs);
	}
	@media (max-width: 1023.98px) {
		/* The last answer closes the field, with none of the field's own ground left under it. */
		:where(.hero--panel-compare) .hero__panel {
			padding-block-end: 0;
		}
	}
	:where(.hero--panel-compare) .hero__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md) 0;
		border-block-start: 0;
	}
	:where(.hero--panel-compare) .hero__fact:where(.hero__fact--linked) {
		padding-inline-end: 0;
	}
	:where(.hero--panel-compare) .hero__fact:where(.hero__fact--linked)::after {
		content: none;
	}
	:where(.hero--panel-compare) :global(.hero__fact-link) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.hero--panel-compare) .hero__fact-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.hero--panel-compare) .hero__fact-value,
	.hero__fact-after {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.8);
		line-height: 1.16;
		font-weight: var(--so-text-h2-weight);
		font-stretch: var(--so-space-heading-width, 100%);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	:where(.hero--panel-compare) .hero__fact-value {
		order: 1;
		color: color-mix(in srgb, var(--hero-on-field) 86%, var(--hero-field));
		font-weight: var(--so-text-body-weight);
	}
	.hero__fact-after {
		order: 2;
		margin-inline: calc(-1 * var(--so-container-gutter));
		padding-block: var(--so-space-md);
		padding-inline: var(--so-container-gutter);
		background: var(--hero-after, var(--so-color-plate, var(--so-color-surface)));
		color: var(--hero-on-after, var(--so-color-on-plate, var(--so-color-text)));
	}
	.hero:where(.hero--panel-compare.hero--tone-inverse) {
		--hero-field: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--hero-on-field: var(--so-color-on-inverse);
	}

	/* ---- A plan in stages: each stage a bar that begins a step further along and runs to the field's end ---- */
	:where(.hero--panel-cascade) .hero__facts {
		counter-reset: hero-bar;
	}
	:where(.hero--panel-cascade) .hero__fact {
		container-type: inline-size;
		--hero-bar: var(--so-color-field, var(--so-color-inverse));
		margin-inline-start: calc((var(--hero-at) - 1) * 7%);
		padding: var(--so-space-xs) var(--so-space-md);
		border-block-start: 0;
		background: color-mix(in srgb, var(--hero-bar) calc(100% - (var(--hero-at) - 1) * 6%), var(--so-color-plate, var(--so-color-surface)));
		color: var(--so-color-on-field, var(--so-color-on-inverse));
	}
	:where(.hero--panel-cascade) .hero__fact:where(.hero__fact--linked) {
		padding-inline-end: max(var(--so-space-xl), var(--so-text-h3-size) + var(--so-space-md));
	}
	:where(.hero--panel-cascade) .hero__fact:where(.hero__fact--linked)::after {
		inset-inline-end: var(--so-space-xs);
		inset-block: 0;
		align-content: center;
	}
	:where(.hero--panel-cascade) .hero__fact:where(:last-child) {
		background: var(--so-color-plate, var(--so-color-surface));
		color: var(--so-color-on-plate, var(--so-color-text));
	}
	:where(.hero--panel-cascade) .hero__fact-value {
		color: inherit;
	}
	.hero:where(.hero--panel-cascade) {
		--hero-field: transparent;
		--hero-on-field: currentColor;
	}

	@media (min-width: 1024px) {
		:where(.hero--panel-compare) .hero__panel {
			position: relative;
			padding-block: var(--so-space-md);
		}
		/* The plate: the end half of the field, from its top edge to its foot and out to the window. */
		:where(.hero--panel-compare) .hero__panel::after {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline: 50% 0;
			background: var(--so-color-plate, var(--so-color-surface));
		}
		:where(.hero--panel-compare) .hero__panel {
			padding-inline: min(var(--hero-bleed), var(--so-space-xl));
		}
		:where(.hero--panel-compare:is(.hero--layout-panorama, .hero--layout-foot)) .hero__panel {
			padding-inline: var(--hero-bleed);
		}
		:where(.hero--panel-compare) .hero__panel-title {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.hero__compare-head {
			position: relative;
			z-index: 1;
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: calc(2 * var(--so-space-xl));
			padding-block-end: var(--so-space-xs);
		}
		:where(.hero__compare-head) > .hero__compare-label:where(:last-child) {
			color: var(--so-color-on-plate, var(--so-color-text));
		}
		.hero__compare-label:where(.hero__compare-label--row) {
			display: none;
		}
		:where(.hero--panel-compare) .hero__facts,
		:where(.hero--layout-foot.hero--panel-compare) .hero__facts {
			position: relative;
			z-index: 1;
			grid-template-columns: minmax(0, 1fr);
			grid-auto-rows: 1fr;
		}
		:where(.hero--panel-compare) .hero__fact {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: auto minmax(0, 1fr);
			align-items: start;
			column-gap: calc(2 * var(--so-space-xl));
			row-gap: var(--so-space-xs);
			padding-block: var(--so-space-xs);
		}
		/* The rule of each line crosses both halves in the ink of the half it is on. */
		:where(.hero--panel-compare) .hero__fact::before {
			content: '';
			position: absolute;
			inset-block-start: 0;
			inset-inline: 0 calc(50% + var(--so-space-xl));
			border-block-start: 1px solid color-mix(in srgb, var(--hero-on-field) 40%, transparent);
		}
		.hero__fact-after {
			position: relative;
			order: 0;
			grid-row: 1 / span 2;
			grid-column: 2;
			align-self: stretch;
			margin-inline: 0;
			/* Level with the first line of what it is compared with, which stands under its label. */
			padding: calc(var(--so-text-small-size) * var(--so-text-small-line-height) + var(--so-space-2xs)) 0 0;
			background: none;
		}
		.hero__fact-after::before {
			content: '';
			position: absolute;
			inset-block-start: calc(-1 * var(--so-space-md));
			inset-inline: 0;
			border-block-start: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		}
		:where(.hero--panel-compare) .hero__fact-label {
			grid-row: 1;
			grid-column: 1;
		}
		:where(.hero--panel-compare) .hero__fact-value {
			order: 0;
			grid-row: 2;
			grid-column: 1;
		}
		:where(.hero--panel-compare) .hero__fact-value,
		.hero__fact-after {
			font-size: calc(var(--so-text-h2-size) * 0.94);
			line-height: 1.1;
		}

		:where(.hero--panel-cascade) .hero__panel {
			padding-block: 0;
			padding-inline: 0;
		}
		:where(.hero--layout-foot.hero--panel-cascade) .hero__panel {
			padding-inline: var(--hero-bleed) 0;
		}
		:where(.hero--panel-cascade) .hero__facts,
		:where(.hero--layout-foot.hero--panel-cascade) .hero__facts {
			grid-template-columns: minmax(0, 1fr);
			grid-auto-rows: 1fr;
		}
		:where(.hero--panel-cascade) .hero__fact {
			display: grid;
			grid-template-columns: minmax(0, 40%) minmax(0, 1fr);
			align-items: center;
			column-gap: var(--so-space-lg);
			margin-inline-start: calc((var(--hero-at) - 1) * 7%);
			padding-block: var(--so-space-xs);
			padding-inline-start: var(--so-space-lg);
			padding-inline-end: max(var(--so-space-xl), min(var(--hero-bleed), var(--so-space-2xl)));
		}
		@container (max-width: 54rem) {
			:where(.hero--panel-cascade) .hero__fact {
				grid-template-columns: minmax(0, 1fr);
				align-content: center;
				row-gap: var(--so-space-xs);
				margin-inline-start: calc((var(--hero-at) - 1) * 5%);
				padding-inline-start: var(--so-space-md);
			}
		}
		:where(.hero--panel-cascade) .hero__fact-label {
			font-family: var(--so-text-h2-family);
			font-size: calc(var(--so-text-h2-size) * 0.8);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup)) .hero__inner {
			grid-template-rows: auto auto minmax(0, 1fr);
		}
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup)) .hero__content {
			padding-block-end: var(--so-space-xl);
		}

		/* ---- Doors that are the whole opening: two halves from the header to the fold, the heading a line at their head ---- */
		.hero:where(.hero--layout-doors) {
			padding-block-start: 0;
			background: var(--hero-field) linear-gradient(to right, transparent 50%, var(--hero-door) 50%);
		}
		.hero:where(.hero--layout-doors:dir(rtl)) {
			background-image: linear-gradient(to left, transparent 50%, var(--hero-door) 50%);
		}
		/* The masthead has its own row. More copy pushes both doorways down together. */
		:where(.hero--layout-doors) .hero__inner {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.hero--layout-doors) .hero__masthead,
		:where(.hero--layout-doors) .hero__content {
			grid-row: 1;
			padding-block: var(--so-space-lg) 0;
			border-block-start: 0;
		}
		:where(.hero--layout-doors) .hero__masthead {
			grid-column: 1;
			color: var(--hero-on-field);
		}
		:where(.hero--layout-doors) .hero__content {
			--so-surface-ink: var(--hero-on-door);
			--so-surface-ink-text: var(--hero-door);
			--so-surface-ink-hover: color-mix(in srgb, var(--hero-on-door) 88%, var(--hero-door));
			--so-surface-ink-secondary: currentColor;
			--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 68%, transparent);
			grid-column: 2;
			padding-inline-start: var(--so-space-lg);
			background: var(--hero-door);
			color: var(--hero-on-door);
		}
		:where(.hero--layout-doors) .hero__eyebrow {
			color: inherit;
		}
		:where(.hero--layout-doors) .hero__heading {
			max-width: 22em;
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
			letter-spacing: normal;
		}
		:where(.hero--layout-doors) .hero__lead {
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
			color: inherit;
		}
		:where(.hero--layout-doors) .hero__aside {
			background: transparent;
			grid-row: 2;
			grid-column: 1 / -1;
			margin-inline: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--layout-doors) .hero__panel-title {
			max-width: 50%;
			padding-inline-start: var(--hero-bleed);
		}
		:where(.hero--layout-doors) .hero__facts {
			flex: 1 1 auto;
		}
		/* The arrow, the words and the line under them are one group in the middle of the door, the arrow over the words. */
		:where(.hero--layout-doors.hero--panel-routes) .hero__fact {
			justify-content: center;
			gap: var(--so-space-md);
			padding-block: var(--so-space-xl) var(--so-space-2xl);
		}
		:where(.hero--layout-doors.hero--panel-routes) .hero__fact-label {
			padding-inline-end: 0;
			font-family: var(--so-text-display-family);
			font-size: clamp(var(--so-text-h3-size), min(22cqi, 172cqi / var(--hero-word, 8)), var(--so-text-display-size) * 1.42);
			line-height: 0.96;
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
		:where(.hero--layout-doors.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
			position: static;
			order: -1;
			align-self: start;
			/* The glyph's own margin, taken off so it starts on the line of the words. */
			text-indent: -0.095em;
			/* design-lint-allow literal-font-size: the arrow is half as large again as the words under it, with a cap in step */
			font-size: min(calc(var(--so-text-display-size) * 2), 13.5vw);
			line-height: 0.8;
		}
		:where(.hero--layout-doors.hero--panel-routes) .hero__fact-value {
			max-width: 20em;
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
		}
		:where(.hero--layout-doors) .hero__fact:where(:first-child) {
			padding-inline-start: var(--hero-bleed);
		}
		:where(.hero--layout-doors) .hero__fact:where(:last-child) {
			padding-inline-end: var(--hero-bleed);
		}
		:where(.hero--layout-doors) .hero__fact:where(.hero__fact--linked:last-child)::after {
			inset-inline-end: var(--hero-bleed);
		}

	}

	/* Compact: an inner page's opening. The heading is a page heading, and nothing stretches to the fold. */
	.hero__heading:where(.hero--size-compact .hero__heading) {
		font-size: clamp(var(--so-text-h3-size), 168cqi / var(--hero-title-word, 10), var(--so-text-h1-size) * 1.08);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	@media (min-width: 768px) {
		:where(.hero--size-compact.hero--panel-routes) .hero__fact {
			min-height: 12rem;
		}
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--size-compact) {
			min-height: 0;
			padding-block-start: var(--so-space-2xl);
		}
		.hero__masthead:where(.hero--size-compact:not(.hero--layout-column, .hero--layout-panorama) .hero__masthead) {
			padding-block-end: var(--so-space-xl);
		}
		:where(.hero--size-compact:is(.hero--layout-column, .hero--layout-panorama)) .hero__aside {
			margin-block-start: calc(-1 * var(--so-space-2xl));
		}
		:where(.hero--size-compact.hero--layout-picture-rail) .hero__figure {
			inset-block-start: calc(-1 * var(--so-space-2xl));
		}
		:where(.hero--size-compact.hero--panel-index) .hero__fact:where(.hero--aside-panel:not(.hero--layout-foot) .hero__fact) {
			padding-block: var(--so-space-md);
		}
		:where(.hero--size-compact.hero--layout-foot) .hero__content {
			padding-block-end: var(--so-space-xl);
		}
		:where(.hero--size-compact.hero--layout-foot) .hero__heading:where(:not(.hero__heading--long)) {
			font-size: calc(var(--so-text-display-size) * 0.94);
			line-height: var(--so-text-display-line-height);
		}
		:where(.hero--size-compact.hero--layout-foot.hero--panel-routes) .hero__fact-label,
		:where(.hero--size-compact.hero--layout-foot.hero--panel-routes) .hero__fact:where(.hero__fact--linked)::after {
			font-size: clamp(var(--so-text-h3-size), 100cqi / (1.25 + 0.55 * var(--hero-word, 8)), var(--so-text-h1-size) * 1.08);
		}
	}

	@media print and (not (min-width: 1024px)) {
		.hero__inner {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
	}
	@media (min-width: 1024px) {
		/* Compact doors keep a line for the heading over them, and their words at a page heading's size. */
		.hero__heading:where(.hero--size-compact.hero--layout-doors .hero__heading) {
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
		}
		:where(.hero--size-compact.hero--layout-doors) .hero__fact {
			padding-block: var(--so-space-xl);
		}
		:where(.hero--size-compact.hero--layout-doors) .hero__fact-label {
			font-size: clamp(var(--so-text-h3-size), 172cqi / var(--hero-word, 8), var(--so-text-display-size));
		}
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--size-compact.hero--layout-doors) {
			padding-block-start: 0;
		}
		/* Three faces need room: the field takes a column more than an index does, and the pictures stand closer together. */
		:where(.hero--layout-column-end.hero--panel-portraits) .hero__inner {
			--hero-line: calc(round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-portraits-split) / 12)), 1) + 1);
		}
		:where(.hero--layout-column-end.hero--panel-portraits) .hero__facts {
			grid-template-rows: auto auto minmax(0, 1fr);
			column-gap: var(--so-space-md);
		}
		:where(.hero--layout-column-end.hero--panel-portraits) .hero__portrait {
			aspect-ratio: 10 / 22;
			margin-block-end: var(--so-space-md);
		}
		:where(.hero--layout-column-end.hero--panel-portraits) .hero__panel {
			padding-inline-end: var(--so-space-lg);
		}
	}

	/* ---- The picture behind the words: it fills the opening, and sinks into the opening's own ground on the start side ---- */
	.hero:where(.hero--layout-cover) {
		--hero-ground: var(--so-color-background);
	}
	.hero:where(.hero--layout-cover:not(.hero--cover-band)) {
		--hero-field: var(--hero-ground);
		--hero-on-field: var(--so-color-text);
	}
	.hero:where(.hero--layout-cover.hero--tone-muted) {
		--hero-ground: var(--so-color-surface-alt);
	}
	.hero:where(.hero--layout-cover.hero--tone-inverse) {
		--hero-ground: var(--so-color-inverse);
	}
	.hero:where(.hero--layout-cover.hero--tone-inverse:not(.hero--cover-band)) {
		--hero-on-field: var(--so-color-on-inverse);
	}
	@media (max-width: 1023.98px) {
		/* On a phone nothing is laid over it: the picture opens the page, then the words on the plain ground. */
		:where(.hero--layout-cover, .hero--layout-patch) .hero__aside {
			display: contents;
		}
		:where(.hero--layout-cover, .hero--layout-patch) .hero__figure {
			order: -1;
			width: auto;
			max-width: none;
			margin-block: calc(-1 * var(--so-space-xl)) var(--so-space-xl);
			margin-inline: calc(-1 * var(--so-container-gutter));
			aspect-ratio: 5 / 4;
		}
		:where(.hero--layout-cover, .hero--layout-patch) .hero__panel {
			margin-inline: calc(-1 * var(--so-container-gutter));
			background: var(--hero-field);
			color: var(--hero-on-field);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		:where(.hero--layout-cover, .hero--layout-patch) .hero__figure {
			margin-block-start: calc(-1 * var(--so-space-2xl));
			aspect-ratio: 2 / 1;
		}
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--layout-cover) {
			position: relative;
			isolation: isolate;
		}
		:where(.hero--layout-cover) .hero__inner {
			--hero-cover-line: calc(round(var(--hero-columns) * 7 / 12, 1) + 1);
			grid-template-rows: minmax(0, 1fr) auto auto;
		}
		:where(.hero--layout-cover) .hero__masthead {
			grid-column: 1 / var(--hero-cover-line);
			align-self: end;
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero--layout-cover) .hero__heading:where(:not(.hero__heading--long)) {
			max-width: 9em;
			font-size: calc(var(--so-text-display-size) * 1.2);
			line-height: 0.98;
		}
		:where(.hero--layout-cover) .hero__content {
			grid-column: 1 / calc(round(var(--hero-columns) * 5 / 12, 1) + 1);
			padding-block: 0 var(--so-space-2xl);
			border-block-start: 0;
		}
		:where(.hero--layout-cover) .hero__aside {
			position: static;
			grid-row: 3;
			grid-column: 1 / var(--hero-cover-line);
			margin-inline: 0;
			background: none;
		}
		:where(.hero--layout-cover) .hero__figure {
			position: absolute;
			inset: 0;
			z-index: -1;
			min-height: 0;
		}
		:where(.hero--layout-cover) .hero__figure::after {
			content: '';
			position: absolute;
			inset: 0;
			background: linear-gradient(to right, var(--hero-ground) 25%, color-mix(in srgb, var(--hero-ground) 94%, transparent) 45%, color-mix(in srgb, var(--hero-ground) 82%, transparent) 58%, transparent 72%);
		}
		:where(.hero--layout-cover) .hero__figure:where(:dir(rtl))::after {
			background: linear-gradient(to left, var(--hero-ground) 25%, color-mix(in srgb, var(--hero-ground) 94%, transparent) 45%, color-mix(in srgb, var(--hero-ground) 82%, transparent) 58%, transparent 72%);
		}
		/* The facts are annotations: a fine rule over each, on the picture's plain side. */
		:where(.hero--layout-cover:not(.hero--cover-band)) .hero__panel {
			padding: 0 0 var(--so-space-xl);
		}
		:where(.hero--layout-cover:not(.hero--cover-band)) .hero__facts {
			grid-template-columns: repeat(var(--hero-across), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-cover:not(.hero--cover-band)) .hero__fact {
			padding-block: var(--so-space-xs) 0;
			border-block-start: 1px solid currentColor;
		}
		:where(.hero--layout-cover.hero--panel-ledger) .hero__fact-label {
			color: var(--hero-on-field);
		}

		/* A comparison or a plan needs its full width. The picture ends at the top of that field. */
		:where(.hero--cover-band) .hero__inner {
			position: relative;
			grid-template-rows: minmax(0, 1fr) auto auto;
		}
		:where(.hero--cover-band) .hero__aside {
			display: contents;
		}
		:where(.hero--cover-band) .hero__figure {
			grid-row: 1 / 3;
			grid-column: 1 / -1;
			inset-block-start: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs)));
			inset-inline: calc(-1 * var(--hero-bleed));
			width: auto;
			max-width: none;
		}
		:where(.hero--cover-band) .hero__panel {
			grid-row: 3;
			grid-column: 1 / -1;
			margin-inline: calc(-1 * var(--hero-bleed));
			padding-inline: var(--hero-bleed);
			background: var(--hero-field);
			color: var(--hero-on-field);
		}
		:where(.hero--cover-band.hero--panel-routes) .hero__panel {
			padding-inline: 0;
		}
		:where(.hero--cover-band.hero--panel-cascade) .hero__panel {
			padding-inline-end: 0;
		}

		/* ---- The picture runs into the facts: the two open the page edge to edge, and a wide heading closes the opening ---- */
		:where(.hero--layout-patch) .hero__inner {
			--hero-line: calc(round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-patch-split) / 12)), 1) + 1);
			grid-template-rows: minmax(0, 1fr) auto;
		}
		:where(.hero--layout-patch) .hero__masthead {
			grid-row: 2;
			grid-column: 1 / var(--hero-line);
			align-self: end;
			padding-block: var(--so-space-xl) calc(var(--so-space-xl) + var(--so-space-2xs));
		}
		:where(.hero--layout-patch) .hero__heading:where(:not(.hero__heading--long)) {
			max-width: 13em;
			font-size: calc(var(--so-text-display-size) * 1.04);
		}
		:where(.hero--layout-patch) .hero__content {
			grid-row: 2;
			grid-column: var(--hero-line) / -1;
			align-self: end;
			padding-block: var(--so-space-xl);
			border-block-start: 0;
		}
		:where(.hero--layout-patch) .hero__lead {
			font-size: var(--so-text-lead-size);
		}
		:where(.hero--layout-patch) .hero__actions:where(.hero__lead + *) {
			margin-block-start: var(--so-space-md);
		}
		:where(.hero--layout-patch) .hero__aside {
			grid-row: 1;
			grid-column: 1 / -1;
			margin-block-start: calc(-1 * (var(--so-space-2xl) + var(--so-space-2xs)));
			flex-direction: row;
			margin-inline: calc(-1 * var(--hero-bleed));
		}
		:where(.hero--layout-patch) .hero__figure {
			flex: 1 1 64%;
		}
		:where(.hero--layout-patch) .hero__panel {
			flex: 1 0 calc((22rem + var(--hero-panel-width-adjustment) * 1rem) + var(--hero-bleed));
			padding-inline: var(--so-space-xl) var(--hero-bleed);
		}
		:where(.hero--layout-patch:not(.hero--panel-index, .hero--panel-ledger)) .hero__panel {
			flex-basis: 60%;
			padding-inline: var(--so-space-lg);
		}
		:where(.hero--layout-patch:is(.hero--panel-routes, .hero--panel-cascade)) .hero__panel {
			padding-inline: 0;
		}
		:where(.hero--layout-patch.hero--panel-index) .hero__fact {
			align-items: center;
			grid-template-columns: 2.5rem minmax(0, 1fr);
		}

		/* ---- A comparison or a plan along the foot of a home page is the opening: it is set as large as a poster, and the
		   heading over it is a line or two ---- */
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup):not(.hero--size-compact)) .hero__inner {
			--hero-line: calc(round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-heading-split) / 12)), 1) + 1);
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup):not(.hero--size-compact)) .hero__masthead {
			grid-column: 1 / var(--hero-line);
			padding-block-end: var(--so-space-xl);
		}
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup):not(.hero--size-compact)) .hero__heading:where(:not(.hero__heading--long)) {
			max-width: 14em;
			font-size: calc(var(--so-text-display-size) * 0.74);
			line-height: 1.04;
		}
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup):not(.hero--size-compact)) .hero__content {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			align-self: end;
			flex-direction: column;
			align-items: start;
			gap: var(--so-space-md);
			padding-block-end: var(--so-space-xl);
		}
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup):not(.hero--size-compact)) .hero__lead {
			flex: 0 1 auto;
			font-size: var(--so-text-lead-size);
		}
		:where(.hero--layout-foot:is(.hero--panel-compare, .hero--panel-cascade, .hero--panel-flow, .hero--panel-holdup):not(.hero--size-compact)) .hero__aside {
			grid-row: 2;
		}

		/* The comparison: what was is an arrow driven into what is. The first line is the poster, the rest stand under it. */
		.hero:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) {
			--hero-tip: clamp(5rem, 9vw, 8.5rem);
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__panel {
			padding-block: var(--so-space-lg);
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__panel::after {
			inset-inline: 45% 0;
			clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%, var(--hero-tip) 50%);
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__panel:where(:dir(rtl))::after {
			clip-path: polygon(0 0, 100% 0, calc(100% - var(--hero-tip)) 50%, 100% 100%, 0 100%);
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) :is(.hero__compare-head, .hero__fact) {
			grid-template-columns: minmax(0, 45fr) minmax(0, 55fr);
			column-gap: var(--so-space-md);
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) :is(.hero__fact-after, .hero__compare-label:where(:last-child:not(.hero__compare-label--row))) {
			margin-inline-start: calc(var(--hero-tip) + var(--so-space-lg));
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__facts {
			flex: 1 1 auto;
			grid-template-rows: minmax(0, 1fr);
			grid-auto-rows: auto;
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__fact {
			grid-template-rows: auto auto;
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__fact::before {
			inset-inline: 0 calc(55% + var(--so-space-md));
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__fact:where(:first-child)::before,
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact) .hero__fact:first-child) .hero__fact-after::before {
			content: none;
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact) .hero__fact:not(:first-child)) :is(.hero__fact-value, .hero__fact-after) {
			font-size: calc(var(--so-text-h3-size) * 0.92);
			line-height: 1.2;
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact)) .hero__fact:where(:first-child) {
			align-content: center;
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact) .hero__fact:first-child) :is(.hero__fact-value, .hero__fact-after) {
			font-family: var(--so-text-display-family);
			font-size: calc(var(--so-text-display-size) * 1.08);
			line-height: 0.98;
			letter-spacing: var(--so-text-display-tracking);
		}
		:where(.hero--layout-foot.hero--panel-compare:not(.hero--size-compact) .hero__fact:first-child) .hero__fact-after {
			font-weight: var(--so-text-display-weight);
		}

		/* The plan: each milestone is the largest thing on the page. */
		:where(.hero--layout-foot.hero--panel-cascade:not(.hero--size-compact)) .hero__fact {
			grid-template-columns: fit-content(50%) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			margin-inline-start: calc((var(--hero-at) - 1) * 7%);
			padding-block: var(--so-space-xs);
		}
		:where(.hero--layout-foot.hero--panel-cascade:not(.hero--size-compact)) .hero__fact-label {
			font-family: var(--so-text-display-family);
			font-size: clamp(var(--so-text-h3-size), 78cqi / var(--hero-word, 8), var(--so-text-display-size) * 1.12);
			line-height: 1;
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
		:where(.hero--layout-foot.hero--panel-cascade:not(.hero--size-compact)) .hero__fact-value {
			max-width: 24em;
			font-size: var(--so-text-lead-size);
			line-height: 1.35;
			text-wrap: balance;
		}
	}
	@media (max-width: 1023.98px) {
		/* On a phone the same two are still the poster: large milestones, and an arrow down from what was to what is. */
		:where(.hero--panel-cascade:not(.hero--size-compact)) .hero__fact-label {
			font-family: var(--so-text-display-family);
			font-size: clamp(var(--so-text-h3-size), 163cqi / var(--hero-word, 8), var(--so-text-display-size));
			line-height: 1.04;
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
		:where(.hero--panel-compare:not(.hero--size-compact) .hero__fact:first-child) :is(.hero__fact-value, .hero__fact-after) {
			font-size: calc(var(--so-text-display-size) * 1.02);
			line-height: 1.02;
		}
	}

	/* ---- A plan stepping down across a picture: as each stage drops, more of the picture opens above it. On a phone the
	   stages are bars climbing over the foot of the picture; from desktop up they are columns, the words beside them. ---- */
	:where(.hero--vista) .hero__aside {
		display: grid;
		margin-inline: calc(-1 * var(--hero-bleed));
		overflow: hidden;
	}
	:where(.hero--vista) :is(.hero__figure, .hero__panel) {
		grid-area: 1 / 1;
		min-width: 0;
	}
	:where(.hero--vista) .hero__figure {
		align-self: start;
		height: auto;
		margin: 0;
		aspect-ratio: 10 / 7;
	}
	:where(.hero--vista .hero__figure) :global(.hero__media) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 0;
	}
	:where(.hero--vista) .hero__panel {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: end;
		padding: 62vw 0 0;
		background: transparent;
	}
	/* What the plan is an example of, along its foot. */
	:where(.hero--vista) .hero__panel-title {
		order: 1;
		margin: 0;
		padding-block: var(--so-space-md);
		padding-inline: var(--hero-bleed);
		background: var(--so-color-plate, var(--so-color-surface));
		color: var(--so-color-on-plate, var(--so-color-text));
	}
	:where(.hero--vista) .hero__fact {
		padding-inline: var(--so-container-gutter) var(--hero-bleed);
		/* A look whose panels share one colour still shows where each stage begins. */
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	@media (min-width: 640px) and (max-width: 1023.98px) {
		:where(.hero--vista) .hero__figure {
			aspect-ratio: 100 / 58;
		}
		:where(.hero--vista) .hero__panel {
			padding-block-start: 54vw;
		}
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--vista) {
			padding-block-start: 0;
		}
		:where(.hero--vista) .hero__inner {
			grid-template-rows: auto minmax(0, 1fr);
			min-height: min(46rem, calc(100svh - 4.5rem));
			--hero-line: calc(round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-vista-split) / 12)), 1) + 1);
		}
		:where(.hero--vista) .hero__masthead {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			padding-block: var(--so-space-2xl) 0;
			padding-inline-end: var(--so-space-lg);
		}
		:where(.hero--vista) .hero__heading:where(:not(.hero__heading--long)) {
			font-size: clamp(var(--so-text-h3-size), 172cqi / var(--hero-title-word, 10), var(--so-text-display-size) * 1.18);
		}
		/* Straight under the heading: whatever height the stages need is left over below the actions. */
		:where(.hero--vista) .hero__content {
			grid-row: 2;
			grid-column: 1 / var(--hero-line);
			align-self: start;
			padding-block: var(--so-space-lg) var(--so-space-xl);
			padding-inline-end: var(--so-space-xl);
		}
		:where(.hero--vista) .hero__lead {
			font-size: calc(var(--so-text-lead-size) * 1.2);
		}
		:where(.hero--vista) .hero__aside {
			grid-row: 1 / -1;
			grid-column: var(--hero-line) / -1;
			margin-inline: 0 calc(-1 * var(--hero-bleed));
		}
		:where(.hero--vista) .hero__figure {
			align-self: stretch;
			height: 100%;
			aspect-ratio: auto;
		}
		:where(.hero--vista) .hero__panel {
			/* Scale the clear part of the photograph with the width the plan actually gets. */
			padding-block-start: clamp(12rem, 35%, 18rem);
		}
		:where(.hero--vista) .hero__panel-title {
			padding-inline: var(--so-space-md);
		}
		:where(.hero--vista) .hero__facts {
			grid-template-columns: repeat(var(--hero-stages, 4), minmax(0, 1fr));
			gap: 0;
			grid-auto-rows: auto;
			align-items: end;
		}
		:where(.hero--vista) .hero__fact {
			display: flex;
			flex-direction: column;
			align-items: start;
			justify-content: start;
			gap: var(--so-space-xs);
			border-block-start: 0;
			border-inline-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
			min-height: calc(12.5rem + (var(--hero-stages, 4) - var(--hero-at)) * var(--hero-stage-drop) * 1rem);
			container-type: inline-size;
			margin-inline-start: 0;
			padding: var(--so-space-md);
		}
		:where(.hero--vista) .hero__fact-label {
			font-size: min(calc(var(--so-text-h2-size) * 1.08), max(var(--so-text-body-size), 100cqi / (var(--hero-word, 6) * 0.6)));
			white-space: normal;
			overflow-wrap: break-word;
		}
		:where(.hero--vista) .hero__fact-value {
			font-size: var(--so-text-body-size);
			line-height: 1.4;
			text-wrap: pretty;
		}
	}

	/* Stages named by a number alone, an age or a year: the numbers are the second staircase over the picture. On a phone
	   the picture gives up height, so every stage is on the first screen. */
	@media (max-width: 639.98px) {
		:where(.hero--numerals) .hero__figure {
			aspect-ratio: 20 / 9;
		}
		:where(.hero--numerals) .hero__panel {
			padding-block-start: 40vw;
		}
		:where(.hero--numerals) .hero__fact {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			align-items: center;
			column-gap: var(--so-space-md);
			padding-block: var(--so-space-xs);
		}
		:where(.hero--numerals) .hero__fact-value {
			font-size: var(--so-text-small-size);
			line-height: 1.35;
		}
	}
	:where(.hero--numerals) .hero__fact-label {
		font-variant-numeric: lining-nums tabular-nums;
	}
	@media (min-width: 1024px) {
		:where(.hero--numerals) .hero__fact {
			gap: var(--so-space-xs);
			padding-block-start: var(--so-space-xs);
			min-height: calc(15.5rem + (var(--hero-stages, 4) - var(--hero-at)) * var(--hero-stage-drop) * 1rem);
		}
		:where(.hero--numerals) .hero__fact-label {
			font-family: var(--so-text-display-family);
			/* A number fills its stage, whose width the picture's column sets. */
			font-size: min(calc(var(--so-text-display-size) * 1.5), calc(100cqi / (var(--hero-word, 2) * 0.58)));
			line-height: 0.95;
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
			text-indent: -0.04em;
		}
	}

	@media (min-width: 1600px) {
		/* The picture is wider here and so taller at the same crop: the stages start lower, clear of what it shows. */
		:where(.hero--numerals) .hero__inner {
			min-height: min(52rem, calc(100svh - 4.5rem));
		}
		:where(.hero--numerals) .hero__fact {
			min-height: calc(12.5rem + (var(--hero-stages, 4) - var(--hero-at)) * var(--hero-stage-drop) * 1rem);
		}
	}

	/* ---- A line of work before and after: both start together and run on one scale, so the stage that is gone shows as
	   time. Down the page on a phone, side by side; across it from tablet up, one over the other. ---- */
	.hero:where(.hero--panel-flow) {
		--hero-wait: var(--so-color-field-mark, var(--so-color-on-inverse));
		--hero-on-wait: var(--so-color-field, var(--so-color-inverse));
	}
	.hero:where(.hero--panel-flow.hero--tone-inverse) {
		--hero-field: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--hero-on-field: var(--so-color-on-inverse);
	}
	:where(.hero--panel-flow) .hero__panel {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: var(--so-space-xs);
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
	}
	:where(.hero--panel-flow) .hero__panel-title {
		grid-column: 1 / -1;
		margin: 0;
	}
	.hero__lane {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.hero__line {
		flex: 1 1 auto;
		display: flex;
		flex-direction: column;
		gap: 2px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.hero__stage {
		flex: 0 0 auto;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		min-height: 6.5rem;
		margin: 0;
		padding: var(--so-space-xs);
		background: color-mix(in srgb, var(--hero-on-field) 7%, var(--hero-field));
	}
	:where(.hero__lane--after) .hero__stage {
		background: var(--so-color-plate, var(--so-color-surface));
		color: var(--so-color-on-plate, var(--so-color-text));
	}
	.hero__stage-label,
	.hero__stage-text {
		margin: 0;
		overflow-wrap: break-word;
		hyphens: manual;
	}
	.hero__stage-label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.hero__stage-text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.3;
		text-wrap: balance;
	}
	.hero__stage:where(.hero__stage--wait) {
		min-height: 15rem;
		background: var(--hero-ticks) var(--hero-wait);
		color: var(--hero-on-wait);
	}
	/* Time passing: a scale along the stage that waits, and along the room it leaves. */
	.hero__stage:where(.hero__stage--wait, .hero__stage--gone) {
		--hero-ticks: repeating-linear-gradient(to bottom, currentColor 0 1px, transparent 1px 0.75rem) 100% 0 / 0.75rem 100% no-repeat;
	}
	.hero__stage:where(.hero__stage--wait:dir(rtl), .hero__stage--gone:dir(rtl)) {
		--hero-ticks: repeating-linear-gradient(to bottom, currentColor 0 1px, transparent 1px 0.75rem) 0 0 / 0.75rem 100% no-repeat;
	}
	:where(.hero__stage--wait) .hero__stage-text {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1.04;
		font-weight: var(--so-text-h2-weight);
		font-stretch: var(--so-space-heading-width, 100%);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.hero__lane--after) .hero__stage:where(.hero__stage--gone) {
		flex: 1 1 auto;
		border: 2px dashed color-mix(in srgb, currentColor 45%, transparent);
		background: none;
		color: var(--hero-on-field);
	}
	:where(.hero__stage--gone) .hero__stage-label {
		text-decoration: line-through;
	}
	@media (max-width: 767.98px) {
		.hero__stage:where(.hero__stage--wait) {
			container-type: inline-size;
		}
		:where(.hero__stage--wait) .hero__stage-text {
			font-size: clamp(var(--so-text-lead-size), 8cqi, var(--so-text-h2-size));
		}
	}
	@media (min-width: 768px) {
		:where(.hero--panel-flow) .hero__panel {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: 4fr 3fr;
			row-gap: var(--so-space-md);
		}
		:where(.hero--panel-flow) .hero__panel:where(:has(> .hero__panel-title)) {
			grid-template-rows: auto 4fr 3fr;
		}
		.hero__stage:where(.hero__stage--wait, .hero__stage--gone) {
			--hero-ticks: repeating-linear-gradient(to right, currentColor 0 1px, transparent 1px 1rem) 0 100% / 100% 0.75rem no-repeat;
		}
		.hero__line {
			flex-direction: row;
			align-items: stretch;
		}
		.hero__stage {
			flex: 1 1 0;
			min-height: 8rem;
		}
		.hero__stage:where(.hero__stage--wait) {
			flex-grow: 2.6;
			min-height: 8rem;
			/* Its words stay clear of the scale. */
			padding-block-end: var(--so-space-lg);
		}
		:where(.hero__lane--after) .hero__stage:where(.hero__stage--gone) {
			flex: 2.6 1 0;
		}
	}
	@media (min-width: 1024px) {
		:where(.hero--panel-flow) .hero__panel {
			padding-block: var(--so-space-md) var(--so-space-lg);
			padding-inline: var(--hero-bleed);
		}
		.hero__stage {
			padding: var(--so-space-md);
		}
		.hero__stage-text {
			font-family: var(--so-text-h3-family);
			font-size: calc(var(--so-text-h3-size) * 0.92);
			line-height: 1.18;
			font-weight: var(--so-text-h3-weight);
		}
		:where(.hero__stage--wait) .hero__stage-text {
			font-family: var(--so-text-display-family);
			font-size: calc(var(--so-text-display-size) * 0.96);
			line-height: 0.98;
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
	}

	/* ---- A hold-up, cleared: lines of work run in from the page's edge and stop at a block; under them the same lines run
	   on to the other edge, and only the last still stops. Every size follows the width of the drawing. ---- */
	.hero:where(.hero--panel-holdup) {
		--hero-block: var(--so-color-field-mark, var(--so-color-on-inverse));
		--hero-on-block: var(--so-color-field, var(--so-color-inverse));
	}
	:where(.hero--panel-holdup) .hero__panel {
		--hero-lines-edge: var(--so-container-gutter);
		justify-content: center;
		padding-block: var(--so-space-md);
		container-type: inline-size;
	}
	.hero__gate {
		--hero-lane: clamp(1.375rem, 3.5cqi, 3rem);
		--hero-lines: repeating-linear-gradient(to bottom, currentColor 0 calc(var(--hero-lane) * 0.64), transparent calc(var(--hero-lane) * 0.64) var(--hero-lane));
		--hero-gate-split: 5;
		/* A phone keeps the room for the words. */
		--hero-gate-at: 3;
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
	}
	.hero__gate-run {
		grid-column: 1 / span var(--hero-gate-at);
		margin-inline-start: calc(-1 * var(--hero-lines-edge));
		background: var(--hero-lines);
	}
	.hero__gate-side {
		grid-column: calc(var(--hero-gate-at) + 1) / -1;
		display: flex;
		align-items: center;
		gap: clamp(0.75rem, 2.4cqi, 2rem);
		min-width: 0;
		min-height: calc(var(--hero-lane) * 4.64);
	}
	.hero__gate-block {
		flex: 0 0 auto;
		align-self: stretch;
		display: grid;
		place-content: center;
		/* A turned line measures its own inline axis down the page, so its sizes name the width outright. */
		width: clamp(2.75rem, 8.4cqw, 7rem);
		margin: 0;
		background: var(--hero-block);
		color: var(--hero-on-block);
		font-family: var(--so-text-h2-family);
		/* design-lint-allow literal-font-size: the word is turned to fill its block, whose width follows the drawing */
		font-size: clamp(1.25rem, 4.4cqw, 3.5rem);
		line-height: 1;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		writing-mode: vertical-rl;
		rotate: 180deg;
	}
	.hero__gate-words {
		min-width: 0;
		margin: 0;
		font-family: var(--so-text-display-family);
		/* design-lint-allow literal-font-size: the words are as large as the room beyond the block, which follows the drawing */
		font-size: clamp(1.375rem, min(8.6cqi, 78cqi / var(--hero-word, 8)), 7.25rem);
		line-height: 0.94;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		overflow-wrap: break-word;
		text-wrap: balance;
	}
	:where(.hero__gate-words) :global(.hero__gate-link) {
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.12em;
	}
	.hero__gate-through {
		grid-column: 1 / -1;
		height: calc(var(--hero-lane) * 3.64);
		margin-block-start: clamp(2rem, 4.4cqi, 3.5rem);
		margin-inline: calc(-1 * var(--hero-lines-edge));
		background: var(--hero-lines);
	}
	/* The one that still stops: a single line, level with the middle of its block. */
	.hero__gate-run:where(.hero__gate-run--one) {
		align-self: center;
		height: calc(var(--hero-lane) * 0.64);
		margin-block-start: calc(var(--hero-lane) * 0.36);
		background: currentColor;
	}
	.hero__gate-side:where(.hero__gate-side--one) {
		min-height: calc(var(--hero-lane) * 1.6);
		margin-block-start: calc(var(--hero-lane) * 0.36);
	}
	:where(.hero__gate-side--one) .hero__gate-words {
		/* design-lint-allow literal-font-size: one line beside the last block, in step with the words above it */
		font-size: clamp(1.25rem, min(4.1cqi, 78cqi / var(--hero-word, 8)), 3.5rem);
		line-height: 1;
	}
	@media (max-width: 767.98px) {
		.hero__gate-run:where(.hero__gate-run--wide) {
			display: none;
		}
	}
	@media (min-width: 768px) {
		.hero__gate {
			--hero-gate-at: var(--hero-gate-split);
		}
		.hero__gate-run:where(.hero__gate-run--narrow) {
			display: none;
		}
	}
	@media (min-width: 1024px) {
		:where(.hero--panel-holdup) .hero__panel {
			--hero-lines-edge: min(var(--hero-bleed), var(--so-space-xl));
			padding-inline: var(--hero-lines-edge);
		}
		:where(.hero--panel-holdup:is(.hero--layout-foot, .hero--layout-panorama, .hero--cover-band)) .hero__panel {
			--hero-lines-edge: var(--hero-bleed);
		}
	}

	/* ---- Three people, the first as the principal: pictures run edge to edge, each name on a ground of its own ---- */
	:where(.hero--principal) .hero__panel {
		padding: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.hero--principal) .hero__facts {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0;
	}
	:where(.hero--principal) .hero__fact {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block-end: var(--so-space-md);
	}
	:where(.hero--principal) .hero__fact-value {
		color: var(--so-color-muted);
	}
	:where(.hero--principal) .hero__fact:where(:first-child) {
		grid-column: 1 / -1;
		background: var(--hero-field);
		color: var(--hero-on-field);
	}
	:where(.hero--principal .hero__fact:first-child) .hero__fact-value {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	:where(.hero--principal) .hero__portrait {
		flex: 0 0 auto;
		min-height: 0;
		aspect-ratio: 1;
		margin-block-end: var(--so-space-xs);
	}
	:where(.hero--principal .hero__portrait) :global(.hero__portrait-image) {
		object-position: 50% 8%;
	}
	:where(.hero--principal) :is(.hero__fact-label, .hero__fact-value) {
		align-self: stretch;
		padding-inline: var(--so-space-xs);
	}
	:where(.hero--principal .hero__fact:first-child) :is(.hero__fact-label, .hero__fact-value) {
		padding-inline: var(--so-container-gutter);
	}
	@media (min-width: 640px) and (max-width: 1023.98px) {
		:where(.hero--principal) .hero__facts {
			grid-template-columns: minmax(0, 8fr) minmax(0, 5fr);
		}
		:where(.hero--principal) .hero__fact:where(:first-child) {
			grid-row: 1 / span 2;
			grid-column: 1;
		}
		:where(.hero--principal .hero__fact:first-child) .hero__portrait {
			flex: 1 1 auto;
			aspect-ratio: auto;
		}
		:where(.hero--principal) .hero__portrait {
			aspect-ratio: 5 / 4;
		}
	}
	@media (min-width: 1024px) {
		:where(.hero--principal) .hero__panel {
			padding: 0;
		}
		:where(.hero--principal) .hero__facts {
			flex: 1 1 auto;
			grid-template-columns: minmax(0, 8fr) minmax(0, 5fr);
			grid-template-rows: repeat(2, minmax(0, 1fr));
			gap: 0;
		}
		:where(.hero--principal) .hero__fact {
			display: flex;
			grid-row: auto;
		}
		:where(.hero--principal) .hero__fact:where(:first-child) {
			grid-row: 1 / -1;
			grid-column: 1;
		}
		:where(.hero--principal) .hero__portrait {
			flex: 1 1 11rem;
			min-height: 11rem;
			aspect-ratio: auto;
			margin-block-end: var(--so-space-xs);
		}
		:where(.hero--principal) :is(.hero__fact-label, .hero__fact-value) {
			padding-inline: var(--so-space-md);
		}
		:where(.hero--principal .hero__fact:first-child) :is(.hero__fact-label, .hero__fact-value) {
			padding-inline: var(--hero-bleed) var(--so-space-md);
		}
		:where(.hero--principal .hero__fact:first-child) .hero__fact-label {
			font-size: calc(var(--so-text-h3-size) * 1.2);
		}
	}
</style>
