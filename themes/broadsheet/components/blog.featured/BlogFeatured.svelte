<script>
	/**
	 * Broadsheet's issue front: the issue line in small capitals across the top, then the lead story set large (its
	 * kicker, a page-title headline, the excerpt as an italic standfirst and the byline with its date in small capitals)
	 * and, in a narrow end column parted from it by a column rule, the section's heading and supporting text as the
	 * editor's note on what else is inside. A picture can stand on either side of the story or, in Standard, over its
	 * headline; Text only sets the story and the note entirely in type, as the front page's spread (the lead headline, the
	 * note's subject a section heading over a drop initial); Text only, quiet sets them in type at a page title's scale, as
	 * Broadsheet was first published: the headline a page title, the note a short heading over plain paragraphs, with no
	 * initial. With no note the story takes the measure; with no story yet the note does.
	 *
	 * Cover sets the story as the issue's own cover opened out: the whole section in the brand color, the issue line and
	 * its title across the top, the headline as large as the page allows, and a drawing running edge to edge along the
	 * foot (the story's picture, where no drawing is given). The title in the strap is plain text by default (the
	 * heading level's Plain text, the Cover's own default), so a cover never reads as a second story under the lead.
	 *
	 * Studio fills `items` with one entry, the newest of the collection, category and tag chosen or the one `entry`
	 * pins; the component only draws it. Its one link is the headline, a heading at the level the author gives it (a
	 * front page's lead is its h1, the note a level below), which stretches over the story wherever a finger can tap.
	 * The story comes before the note in the page's order, as it does on the page. Placed as the page's first section it
	 * is the page's lead, and the next section follows at the ordinary section gap (REVIEW.md D1).
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Featured reading',
		heading = 'Editor’s note',
		headingLevel = 'h3',
		titleLevel = 'h2',
		coverImage = undefined,
		lead = 'We open this issue at the water’s edge. The river has changed course twice since the first map of the town, and the streets still follow the old bank.',
		signature = '',
		imageShape = 'landscape',
		coverFit = 'bleed',
		collection = '',
		category = '',
		tag = '',
		entry = '',
		showCategory = true,
		showDate = true,
		showAuthor = true,
		showExcerpt = true,
		so_editing = false,
		so_eager = false,
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		variant_initial = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// A missing title would leave a nameless link. The editor's note can stand on its own until publication.
	const entries = $derived((items ?? []).filter((item) => has(item.pageLink) && has(item.title)).slice(0, 1));
	const hasNote = $derived(has(heading) || has(lead));
	// With no story yet, a front page whose story was its h1 keeps one: the note's heading, or the cover's title, takes
	// the level. With a story, Plain text sets it as a paragraph.
	const noteLevel = $derived(entries.length === 0 ? titleLevel : headingLevel);
	// A wide first letter, or one behind an opening quotation mark, is set less deep, so it leaves the note its lines.
	const wideInitial = $derived(/^\s*(?:\p{P}|[WMÆŒЖШЩЮ])/iu.test(String(lead ?? '')));
	/** Text only, quiet: the story and the note in type with none of the spread's emphasis. */
	const quiet = $derived(variant_layout === 'text-brief');
	// Keep joined scripts, East Asian text and very short notes intact. The quiet layout sets no initial at all.
	const drop = $derived(!quiet && variant_initial !== 'none' && lead?.trim().length >= 40 && /^[\s\p{P}]*[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u.test(lead));
	const cover = $derived(variant_layout === 'cover');
	const pictured = $derived(!cover && variant_layout !== 'text' && !quiet && entries.some((item) => has(item.image)));
	/** Cover's drawing: the one chosen for it, else the story's own picture. */
	const plate = $derived(cover ? (has(coverImage) ? coverImage : entries.find((item) => has(item.image))?.image) : undefined);
</script>

{#if so_editing || entries.length || hasNote || has(plate)}
<section
	class={[
		'featured',
		'so-section',
		// A cover with no tone of its own stands on the brand color, the ground the next section and the links go by.
		`featured--tone-${variant_layout === 'cover' && variant_tone === 'default' ? 'brand' : variant_tone}`,
		`featured--layout-${variant_layout}`,
		`featured--initial-${variant_initial}`,
		pictured && `featured--shape-${imageShape}`,
		cover && `featured--art-${coverFit}`,
		drop && 'featured--drop',
		hasNote && entries.length > 0 && 'featured--noted',
		wideInitial && 'featured--wide-letter',
		hasNote && entries.length > 0 && !pictured && !cover && 'featured--type',
		hasNote && entries.length > 0 && !pictured && !cover && !quiet && 'featured--spread',
		cover && has(plate) && 'featured--plated',
		has(eyebrow) && 'featured--issued',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['featured__inner', so_o?.spread]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['featured__issue', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#each entries as item (item.id)}
			{@const dated = showDate && has(item.dateLabel)}
			{@const credited = showAuthor && has(item.byline)}
			<article class={['featured__card', pictured && has(item.image) && 'featured__card--pictured', so_o?.card]}>
				{#if pictured && has(item.image)}
					<div class={['featured__media', so_o?.pictureColumn]}>
						<SoImage
							image={item.image}
							eager={so_eager}
							sizes={variant_layout !== 'standard' ? '(min-width: 1024px) 400px, (min-width: 768px) 40vw, 100vw' : '(min-width: 1024px) 800px, 100vw'}
							class={['featured__image', so_o?.cardImage]}
						/>
					</div>
				{/if}
				<div class={['featured__body', so_o?.cardBody]}>
					{#if showCategory && has(item.category)}<p class={['featured__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<svelte:element this={titleLevel} class={['featured__title', so_o?.cardTitle]}>
						<SoLink link={item.pageLink} appearance="plain" class="featured__title-link so-stretched-link">{item.title}</SoLink>
					</svelte:element>
					{#if showExcerpt && has(item.excerpt)}<p class={['featured__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
					{#if dated || credited}
						<p class={['featured__meta', so_o?.cardMeta]}>
							{#if credited}<span class="featured__byline">{item.byline}</span>{/if}
							{#if dated}
								<span class="featured__date">{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
							{/if}
						</p>
					{/if}
				</div>
			</article>
		{/each}
		{#if hasNote}
			<div class={['featured__note', entries.length > 0 && pictured && so_o?.editorialRail]}>
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={noteLevel} class={['featured__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(lead) && has(signature)}<p data-so-text={so_text?.('signature')} class={['featured__signature', so_o?.signature]}>{signature}</p>{/if}
			</div>
		{/if}
	</div>
	{#if cover && has(plate)}
		<SoImage image={plate} eager={so_eager} sizes="100vw" class={['featured__plate', so_o?.coverImage]} />
	{/if}
</section>
{/if}

<style>
	/* Measured by its own width, so a narrow column of a page sets the front as a phone does. */
	.featured {
		container: featured / inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		/* A taller minimum height, set by the owner, centres the content; at its own height it changes nothing. */
		align-content: center;
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.featured:where(.featured--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.featured:where(.featured--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Phone first: the issue line, the story, then the editor's note under it. */
	.featured__inner {
		--featured-story-split: 8;
		--featured-story-measure: 100;
		--featured-rule: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		/* A picture fills the story's column, so the rule beside one stands in the gutter's middle. */
		--featured-lean: 0px;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'issue' 'story' 'note';
		align-items: start;
	}

	/* The issue line: small capitals in the masthead red, held close over what it dates. */
	.featured__issue {
		grid-area: issue;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
	}
	:where(.featured--tone-inverse) .featured__issue {
		color: var(--so-color-accent);
	}

	/* The editor's note: a short heading in the headline face and its sentences in the reading face, in full ink
	   (REVIEW.md D8), taking its column, or the reading measure when it stands alone (D4). */
	.featured__note {
		position: relative;
		grid-area: note;
		max-width: var(--so-container-reading);
	}
	.featured__note:where(.featured--noted *) {
		margin-block-start: var(--so-space-xl);
	}
	.featured__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* Alone, before a story is published, the note is the section's own heading and standfirst: the heading no wider
	   than 1.2 times the standfirst (REVIEW.md D5). */
	.featured__heading:where(.featured:not(.featured--noted) *) {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	/* Beside a story set all in type the note is the second column of writing: the issue's subject at the size of a
	   section's heading, then the editor's paragraphs, the first opening on a drop initial. */
	.featured__heading:where(.featured--spread *) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	/* Over a tall initial the subject is the issue's title, a step larger again. */
	.featured__heading:where(.featured--spread.featured--initial-tall *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.featured__lead {
		white-space: pre-line;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		text-wrap: pretty;
	}
	.featured__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.featured__signature {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	/* Standing alone, its standfirst is the section's: `text.lead` in the ground's own ink (REVIEW.md D8). */
	.featured__lead:where(.featured:not(.featured--noted) *) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		font-style: italic;
	}

	/* The note's drop initial: two lines deep, three beside the story on a desktop (below). Only scripts that set
	   standalone initials use them, and only in a browser that can sink the letter. */
	@supports (initial-letter: 2) {
		.featured__lead:where(.featured--type.featured--drop *)::first-letter {
			margin-inline-end: var(--so-space-xs);
			font-family: var(--so-text-display-family);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
			initial-letter: 2;
		}
		/* Tall, under the story on a phone: three lines deep in the brand color (four beside the story, below). */
		.featured__lead:where(.featured--type.featured--drop.featured--initial-tall *)::first-letter {
			color: var(--so-color-brand);
			initial-letter: 3;
		}
		.featured__lead:where(.featured--type.featured--drop.featured--initial-tall.featured--wide-letter *)::first-letter {
			initial-letter: 2;
		}
		.featured__lead:where(.featured--type.featured--drop.featured--initial-tall.featured--tone-inverse *)::first-letter {
			color: var(--so-color-accent);
		}
	}

	/* The lead story. Its split is how many of twelve columns the picture takes beside the type. */
	.featured__card {
		--featured-split: 5;
		grid-area: story;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		align-items: start;
	}
	:where(.featured__card) :global(.featured__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3/2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.featured__body {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	/* The story's opening (REVIEW.md D19): its label `space.lg` over the headline, the headline `space.md` over the
	   standfirst, so each part reads as the next step down, the label never stuck to the headline. */
	.featured__category {
		order: 0;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.featured__title {
		order: 1;
		min-inline-size: min(44px, 100%);
		max-width: min(100%, 16em);
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	/* Set all in type beside its note, the story's headline runs in lines up to 1.1 times the standfirst's measure, which
	   is as wide as the story's column then grows (D61). In the spread it is the front page: the lead headline's size. */
	.featured__title:where(.featured--type *) {
		max-width: min(100%, calc(var(--so-container-reading) * 1.1 * var(--featured-story-measure) / 100));
	}
	.featured__title:where(.featured--spread *) {
		font-family: var(--so-text-headline-family, var(--so-text-h1-family));
		font-size: var(--so-text-headline-size, var(--so-text-h1-size));
		line-height: var(--so-text-headline-line-height, var(--so-text-h1-line-height));
		font-weight: var(--so-text-headline-weight, var(--so-text-h1-weight));
		letter-spacing: var(--so-text-headline-tracking, var(--so-text-h1-tracking));
		text-transform: var(--so-text-headline-transform, var(--so-text-h1-transform, none));
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.featured__text {
		order: 2;
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		font-style: italic;
		text-wrap: pretty;
	}
	/* In the front page's spread the standfirst is balanced, and the byline closes the column a step further down. */
	.featured__text:where(.featured--spread *) {
		text-wrap: balance;
	}
	/* The byline in its headline's ink and the date a step quieter in the ground's muted ink, so the name reads first
	   (REVIEW.md D7); both small capitals under the standfirst. */
	.featured__meta {
		order: 3;
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-sm);
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.featured__meta:where(.featured--spread *) {
		margin-block-start: var(--so-space-xl);
	}
	.featured__byline {
		order: 0;
	}
	.featured__date {
		order: 1;
		color: var(--so-color-muted);
	}

	/* The dark ground: the small print (the date) in the paper ink at 80 per cent, the kicker in the light red; the
	   standfirst keeps the ground's own ink (REVIEW.md D8). */
	:where(.featured--tone-inverse) .featured__category {
		color: var(--so-color-accent);
	}
	:where(.featured--tone-inverse) .featured__date {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* Under an issue line the red is the issue's: the story's department steps back to the quiet ink, in the same type. */
	.featured__category:where(.featured--issued *) {
		color: var(--so-color-muted);
	}
	.featured__category:where(.featured--issued.featured--tone-inverse *) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	.featured__card--pictured {
		container: story / inline-size;
	}
	.featured__media {
		overflow: clip;
		border-radius: var(--so-radius-md);
		min-width: 0;
	}
	:where(.featured--shape-original .featured__media) :global(.featured__image) {
		aspect-ratio: auto;
	}
	:where(.featured--shape-square .featured__media) :global(.featured__image) {
		aspect-ratio: 1;
	}
	:where(.featured--shape-portrait .featured__media) :global(.featured__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.featured--shape-wide .featured__media) :global(.featured__image) {
		aspect-ratio: 16 / 9;
	}
	/* A split only when the story itself has room. At a narrow story share on a wide page
	   the picture can still sit above the words, with the note beside both. */
	@container featured (min-width: 38rem) {
		.featured__card--pictured:where(.featured--layout-image-left *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-lg)) * var(--featured-split) / 12)) minmax(0, 1fr);
		}
		.featured__card--pictured:where(.featured--layout-image-right *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-space-lg)) * var(--featured-split) / 12));
		}
	}
	@container story (width < 38rem) {
		.featured__media,
		.featured__body {
			grid-column: 1 / -1;
		}
	}
	@container story (min-width: 38rem) {
		.featured__media:where(.featured--layout-image-right *) {
			grid-area: 1 / 2;
		}
		.featured__body:where(.featured--layout-image-right *) {
			grid-area: 1 / 1;
		}
		.featured__title:where(.featured--layout-image-left *, .featured--layout-image-right *) {
			font-size: clamp(var(--so-text-h2-size), 6cqi, var(--so-text-h1-size));
		}
	}

	/* Beside a story set all in type the rule stands a little nearer the text before it (REVIEW.md D44), and the story's
	   column is no wider than its words (its headline's cap, else its standfirst's measure), so the rule stands in the
	   gap between the words and the note rather than out past the words' end, by the note (D61). */
	.featured__inner:where(.featured--type *) {
		--featured-lean: calc(var(--so-grid-gutter) / 7);
	}

	/* On a tablet a story set all in type keeps its note beside it, in a narrower end track, so the front still reads
	   as a lead with its companion; a pictured story keeps the note under it until desktop. */
	@container featured (min-width: 42.5rem) and (max-width: 56.24rem) {
		.featured__inner:where(.featured--type *) {
			grid-template-columns: fit-content(calc(100% - 14rem - var(--so-grid-gutter))) minmax(14rem, 1fr);
			grid-template-areas: 'issue issue' 'story note';
			column-gap: var(--so-grid-gutter);
		}
		.featured__note:where(.featured--type *) {
			margin-block-start: 0;
		}
		.featured__note:where(.featured--type *)::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--featured-lean));
			border-inline-start: var(--featured-rule);
		}
	}

	/* From desktop the note takes the end third beside the story, never narrower than a short paragraph's measure, parted
	   from it by a column rule, the two columns the site grid's gutter apart (REVIEW.md D18), so
	   the note reads as the story's companion rather than a strip at the edge. */
	@container featured (min-width: 56.25rem) {
		.featured__inner:where(.featured--noted *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--featured-story-split) / 12)) minmax(0, 1fr);
			grid-template-areas: 'issue issue' 'story note';
			column-gap: var(--so-grid-gutter);
		}
		.featured__inner:where(.featured--type *) {
			grid-template-columns: fit-content(calc(var(--so-container-reading) * 1.2 * var(--featured-story-measure) / 100)) minmax(16rem, 1fr);
		}
		.featured__note:where(.featured--noted *) {
			max-width: none;
			margin-block-start: 0;
		}
		/* The rule runs the height of the spread, whichever column is the longer; quiet, it runs the note's own height. */
		.featured__note:where(.featured--spread *) {
			align-self: stretch;
		}
		@supports (initial-letter: 3) {
			.featured__lead:where(.featured--type.featured--drop *)::first-letter {
				initial-letter: 3;
			}
			/* Tall: the letter is the front page's one picture, four lines
			   deep in the brand color, with room for several words on each line beside it, as a printed review opens an issue. */
			.featured__lead:where(.featured--type.featured--drop.featured--initial-tall *)::first-letter {
				margin-block-start: var(--so-space-xs);
				margin-inline-end: var(--so-space-sm);
				initial-letter: 4;
			}
			.featured__lead:where(.featured--type.featured--drop.featured--initial-tall.featured--wide-letter *)::first-letter {
				initial-letter: 3;
			}
		}
		.featured__note:where(.featured--noted:not(.featured--layout-cover) *)::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--featured-lean));
			border-inline-start: var(--featured-rule);
		}
	}


	/* Cover: the section is the cover's ground, with the dark ground's light kickers; a tone of its own keeps its ground. */
	.featured:where(.featured--layout-cover) {
		padding-block: var(--so-space-lg) var(--so-space-section);
		padding-inline: 0;
	}
	.featured:where(.featured--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.featured:where(.featured--plated) {
		padding-block-end: 0;
	}
	/* The strap across the top: the issue line at the start, the issue's title at the end. */
	.featured__inner:where(.featured--layout-cover *) {
		--featured-cover-scale: 1;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		grid-template-areas: 'issue head' 'story story' 'note note' 'signature signature';
		column-gap: var(--so-space-lg);
	}
	.featured__note:where(.featured--layout-cover *) {
		display: contents;
	}
	.featured__issue:where(.featured--layout-cover *),
	.featured__heading:where(.featured--layout-cover *) {
		margin-block-end: var(--so-space-lg);
		color: inherit;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.featured__heading:where(.featured--layout-cover *) {
		grid-area: head;
		text-align: end;
	}
	.featured__issue:where(.featured--layout-cover:not(.featured--noted) *, .featured--layout-cover .featured__inner:not(:has(.featured__heading)) *),
	.featured__heading:where(.featured--layout-cover:not(.featured--issued) *) {
		grid-column: 1 / -1;
		text-align: start;
	}
	.featured__signature:where(.featured--layout-cover *) {
		grid-area: signature;
	}
	.featured__lead:where(.featured--layout-cover *) {
		grid-area: note;
		margin-block-start: var(--so-space-md);
		max-width: var(--so-container-reading);
	}
	/* The cover line: as large as a cover sets it, three or four lines at every width. Until a story is published the
	   issue's title is the cover line. */
	.featured__title:where(.featured--layout-cover *),
	.featured__heading:where(.featured--layout-cover:not(.featured--noted) *) {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * var(--featured-cover-scale));
		line-height: 0.98;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	.featured__heading:where(.featured--layout-cover:not(.featured--noted) *) {
		grid-area: story;
		text-align: start;
	}
	.featured__category:where(.featured--layout-cover *),
	.featured__date:where(.featured--layout-cover *) {
		color: inherit;
	}
	.featured__text:where(.featured--layout-cover *) {
		max-width: 44rem;
		text-wrap: balance;
	}
	.featured__body:where(.featured--layout-cover *) {
		align-items: stretch;
	}
	/* Anywhere inside, not as a child: a published page may write it as a <picture> around its image. */
	:where(.featured) :global(.featured__plate) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		/* Tall enough on a phone for its bays to be drawn large, whole from top to bottom; the sides run off. */
		min-block-size: 15rem;
		max-block-size: 40rem;
		margin-block-start: var(--so-space-xl);
		object-fit: cover;
	}
	:where(.featured--art-whole) :global(.featured__plate) {
		min-block-size: 0;
		object-fit: contain;
	}
	:where(.featured--art-strip) :global(.featured__plate) {
		block-size: clamp(9rem, 25cqi, 23rem);
		min-block-size: 0;
	}
	@container featured (min-width: 42.5rem) {
		.featured__inner:where(.featured--layout-cover *) {
			--featured-cover-scale: 1.15;
		}
		/* With artwork the picture is the cover and the headline its line: two lines for most, so the artwork stands whole
		 * in the first screen. */
		.featured__inner:where(.featured--plated *) {
			--featured-cover-scale: 0.9;
		}
		.featured__text:where(.featured--plated *) {
			max-width: 52rem;
		}
		/* The byline may wrap but never leaves the standfirst less than half the row. */
		.featured__body:where(.featured--layout-cover *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(36%);
			column-gap: var(--so-space-2xl);
			align-items: end;
		}
		.featured__meta:where(.featured--layout-cover *:not(.featured__text + *)) {
			grid-column: 1 / -1;
		}
		.featured__category:where(.featured--layout-cover *),
		.featured__title:where(.featured--layout-cover *) {
			grid-column: 1 / -1;
		}
	}

	@container featured (min-width: 68.75rem) {
		.featured__inner:where(.featured--layout-cover *) {
			--featured-cover-scale: 1.47;
		}
		.featured__inner:where(.featured--plated *) {
			--featured-cover-scale: 1;
		}
	}

	@container featured (width < 26rem) {
		.featured__inner:where(.featured--layout-cover *) {
			column-gap: var(--so-space-sm);
		}
	}
	/* A short headline still provides a full target. On touch screens the whole story follows it. */
	:where(.featured__title) :global(.featured__title-link) {
		max-inline-size: 100%;
		display: inline-block;
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		align-content: center;
	}
	@media (any-pointer: coarse) {
		.featured__card:where(*) {
			isolation: isolate;
		}
		:where(.featured__card) :global(.featured__title-link:where(.so-stretched-link))::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
	}
</style>
