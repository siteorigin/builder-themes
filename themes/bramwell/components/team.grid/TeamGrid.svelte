<script>
	/**
	 * Team: a people directory on the ruled rail. The section's heading group sits in the start rail and the people
	 * hang from one ink rule each in the wide column: a 4:5 portrait (or, with no picture, an initials tile in the soft
	 * ground), a name, a role and a one-line specialism. A profile link makes the whole entry the click target.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'People',
		heading = 'The advisers you will work with',
		headingLevel = 'h2',
		lead = 'Each engagement is led by a named adviser, from the first conversation to the final review.',
		people = [],
		portraits = 'auto',
		rowOrder = 'alternate',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	// Count only the people a reader will see. A cleared name cannot leave an unlabelled profile link.
	const listed = $derived(people.filter(person => so_editing || has(person.name)));
	const count = $derived(listed.length);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** How many people sit across the wide column: a small team keeps its portraits a sensible size instead of stretching. */
	const across = $derived(count <= 2 ? Math.max(count, 1) : count === 4 ? 2 : 3);
	/**
	 * How many sit across from desktop: four people four across, and a larger team that would leave one person alone on
	 * its last row of three (seven, ten, sixteen) four across instead.
	 */
	const acrossWide = $derived(count === 4 || (count > 4 && count % 3 === 1 && count % 4 !== 1) ? 4 : across);
	/** With no portraits, keep the directory compact. */
	const plain = $derived(portraits !== 'auto' || !listed.some((person) => has(person.portrait)));
	const portraitSizes = $derived(
		variant_layout === 'rows' ? 'auto, (min-width: 600px) 48vw, 100vw'
			: variant_layout === 'wide' ? 'auto, (min-width: 1024px) 40vw, (min-width: 600px) 50vw, 100vw'
			: count <= 2 ? 'auto, (min-width: 1024px) 160px, (min-width: 600px) 136px, 96px'
			: 'auto, (min-width: 1024px) 272px, (min-width: 600px) 50vw, 96px'
	);

	/** The letters on a portrait's tile: the first of the first and last words of a name, or the first two of an unspaced one. */
	const letters = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
	const first = (word, count) => Array.from(letters.segment(word), letter => letter.segment).slice(0, count).join('');
	const initials = (name) => {
		const words = String(name ?? '')
			.trim()
			.split(/\s+/)
			.filter(Boolean);
		if (words.length === 0) return '';
		return (words.length > 1 ? first(words[0], 1) + first(words.at(-1), 1) : first(words[0], 2)).toUpperCase();
	};
</script>

{#snippet title()}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>{/snippet}
{#snippet opening()}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/snippet}

<!-- With nothing to list the section leaves the published page, heading and all; the editor keeps it to fill in. -->
{#if count > 0 || so_editing}
<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, variant_layout === 'rows' && `team--order-${rowOrder}`, portraits === 'none' && 'team--names', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['team__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['team__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['team__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if (variant_layout === 'wide' || variant_layout === 'rows') && has(heading) && has(lead)}
					<!-- Over people set across the page the heading and the lead each fill a share of the row, and keep their own measure inside it. -->
					<div class={['team__title-column', so_o?.titleColumn]}>{@render title()}</div>
					<div class={['team__lead-column', so_o?.leadColumn]}>{@render opening()}</div>
				{:else}
					{#if has(heading)}{@render title()}{/if}
					{#if has(lead)}{@render opening()}{/if}
				{/if}
			</div>
		{/if}
		{#if count > 0}
			<ul
				class={[
					'team__grid',
					count <= 4 && 'team__grid--few',
					count <= 2 && (!plain || variant_layout === 'default') && 'team__grid--pair',
					plain && 'team__grid--plain',
					plain && count % 3 === 0 && 'team__grid--threes',
					so_o?.grid
				]}
				style:--team-cols={across}
				style:--team-cols-wide={acrossWide}
			>
				{#each people as person (person.id)}
					{#if so_editing || has(person.name)}
						<li class={['team__member', has(person.name) && has(person.link) && 'team__member--linked', so_o?.card, so_oi?.[person.id]?.card]}>
							{#if portraits !== 'none'}
								<div class={['team__frame', so_o?.frame, so_oi?.[person.id]?.frame]}>
									{#if !plain && has(person.portrait)}
										<SoImage
											image={person.portrait}
											sizes={portraitSizes}
											fallbackAlt=""
											class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]}
										/>
									{:else}
										<span class="team__initials" aria-hidden="true">{initials(person.name)}</span>
									{/if}
								</div>
							{/if}
							<div class="team__text">
								<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
									{#if has(person.name) && has(person.link)}
										<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
									{:else}
										<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
									{/if}
								</svelte:element>
								{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
								{#if has(person.specialism)}<p data-so-text={so_text?.('people.specialism', person.id)} class={['team__specialism', so_o?.specialism, so_oi?.[person.id]?.specialism]}>{person.specialism}</p>{/if}
								{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
	:where(.team--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.team--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.team--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.team {
		--team-quiet: var(--so-color-muted);
		--team-tile: var(--so-color-surface-alt);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.team:where(.team--tone-muted) {
		--team-tile: var(--so-color-surface);
	}
	.team:where(.team--tone-inverse) {
		--team-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--team-tile: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the people, from
	   desktop up; stacked, the heading sits above them. */
	.team__inner {
		--team-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* On a phone the list starts a step closer to its heading, as the numbered steps do; the full step from a tablet. */
	@media (min-width: 768px) {
		.team__inner {
			row-gap: var(--so-space-2xl);
		}
	}
	/* The Intro part. Its split is how many of twelve columns the heading takes beside the lead, where the people run
	   across the page. */
	.team__intro {
		--team-title-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.team__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.team--tone-inverse) .team__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.team__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.team__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--team-quiet);
	}

	/* The people: a row of entries, each hung from its own ink rule. */
	/* Its share is how many of twelve columns each portrait takes beside the words, one person to a row. */
	.team__grid {
		--team-portrait-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-lg);
		min-width: 0;
	}
	.team__member {
		position: relative;
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.team__frame {
		width: 100%;
		aspect-ratio: 4 / 5;
		overflow: clip;
		border-radius: var(--so-radius-md);
	}
	:where(.team__frame) :global(.team__portrait) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: var(--team-position, 50% 50%);
	}
	/* No picture: a soft tile with the initials set at its foot, ruled like a mounted print so it reads as chosen. */
	.team__initials {
		display: flex;
		height: 100%;
		align-items: flex-end;
		padding: var(--so-space-xs);
		background: var(--team-tile);
		border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		color: var(--team-quiet);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		user-select: none;
	}
	.team__text {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.team__name {
		min-width: 0;
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.team__member--linked) .team__name {
		display: flex;
		align-items: baseline;
	}
	:where(.team__name) :global(.team__link) {
		min-width: min(44px, 100%);
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
	}
	/* A profile link covers the whole entry, so a fingertip anywhere on it lands. */
	:where(.team__name) :global(a.team__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.team__name) :global(.team__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.team__name) :global(.team__link:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	/* The arrow says the name is a link before anything is pointed at. */
	:where(.team__member--linked) .team__name::after {
		content: '→';
		content: '→' / '';
		position: relative;
		inset-inline-start: 0;
		pointer-events: none;
		margin-inline-start: var(--so-space-xs);
		font-weight: var(--so-text-small-weight);
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.team__member--linked) .team__name::after {
			transition: inset-inline-start 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	:where(.team__member--linked) .team__name:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	@media (hover: hover) {
		:where(.team__member--linked:hover) .team__name::after {
			inset-inline-start: 3px;
		}
		:where(.team__member--linked:hover) :global(a.team__link) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.2em;
		}
	}
	.team__role {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.team__specialism,
	.team__bio {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--team-quiet);
	}
	/* The bio is what someone reads to choose who to talk to: reading size, quiet. */
	.team__bio {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* On a phone the portrait and role form a single group, even with no biography beneath them. */
	@media (max-width: 599.98px) {
		:where(.team:not(.team--names)) .team__frame {
			grid-row: 1 / span 3;
			align-self: start;
		}
		:where(.team:not(.team--names)) .team__text {
			display: contents;
		}
		:where(.team:not(.team--names)) :is(.team__name, .team__role, .team__specialism) {
			grid-column: 2;
		}
		.team__bio {
			grid-column: 1 / -1;
			margin-block-start: var(--so-space-md);
		}
	}

	/* From 600px the portraits stand above their names, across as many columns as the team fills. */
	@media (min-width: 600px) {
		.team__grid {
			grid-template-columns: repeat(var(--team-cols), minmax(0, 1fr));
		}
		.team__grid:where(.team__grid--few) {
			grid-template-columns: repeat(var(--team-cols), minmax(0, 17rem));
		}
		.team__member {
			display: flex;
			flex-direction: column;
			gap: var(--so-space-md);
		}
		/* Along a row every name, role, specialism and bio starts on one line, whatever the others hold. */
		:where(.team__grid:not(.team__grid--pair, .team__grid--plain)) .team__member {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			grid-row: span 5;
			row-gap: 0;
		}
		:where(.team__grid:not(.team__grid--pair, .team__grid--plain)) .team__text {
			display: grid;
			grid-template-rows: subgrid;
			grid-row: 2 / -1;
			gap: 0;
			margin-block-start: var(--so-space-md);
		}
		:where(.team__grid:not(.team__grid--pair, .team__grid--plain)) .team__role {
			grid-row: 2;
			margin-block-start: var(--so-space-xs);
		}
		:where(.team__grid:not(.team__grid--pair, .team__grid--plain)) .team__specialism {
			grid-row: 3;
			margin-block-start: var(--so-space-xs);
		}
		:where(.team__grid:not(.team__grid--pair, .team__grid--plain)) .team__bio {
			grid-row: 4;
			margin-block-start: var(--so-space-xs);
		}
		/* Where nobody has a specialism there is no line kept for one. */
		:where(.team__grid:not(.team__grid--pair, .team__grid--plain, :has(.team__specialism))) .team__member {
			grid-row: span 4;
		}
		:where(.team__grid:not(.team__grid--pair, .team__grid--plain, :has(.team__specialism))) .team__bio {
			grid-row: 3;
		}
		/* One or two people are entries in a directory rather than a gallery: each a ruled row across the wide column,
		   the portrait at its start and the words beside it. */
		.team__grid:where(.team__grid--pair) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-xl);
		}
		:where(.team__grid--pair) .team__member {
			display: grid;
			grid-template-columns: minmax(0, 8.5rem) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		:where(.team__grid--pair) .team__text {
			max-width: 34em;
		}
		:where(.team__grid--pair) .team__bio {
			margin-block-start: var(--so-space-xs);
		}
	}
	@media (min-width: 1024px) {
		/* Four people sit four across beside the rail rather than two, so the wide column is filled. */
		.team__grid:where(.team__grid--few:not(.team__grid--pair)) {
			grid-template-columns: repeat(var(--team-cols-wide), minmax(0, 17rem));
		}
		.team__grid:where(:not(.team__grid--few, .team__grid--plain)) {
			grid-template-columns: repeat(var(--team-cols-wide), minmax(0, 1fr));
		}
		:where(.team__grid--pair) .team__member {
			grid-template-columns: minmax(0, 10rem) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
	}
	/* A directory (no portraits anywhere): each person a ruled row, a small initials mark at its start, two rows across
	   from desktop when there are more than two people. */
	:where(.team__grid--plain) .team__member {
		display: grid;
		grid-template-columns: 3rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
	}
	:where(.team--names) .team__member {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.team__grid--plain) .team__frame {
		aspect-ratio: 1 / 1;
	}
	:where(.team__grid--plain) .team__initials {
		align-items: center;
		justify-content: center;
		padding: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	@media (min-width: 600px) {
		.team__grid:where(.team__grid--plain) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-lg);
		}
		:where(.team__grid--plain) .team__text {
			max-width: 34em;
		}
	}
	@media (min-width: 1024px) {
		.team__grid:where(.team__grid--plain:not(.team__grid--pair)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Three, six or nine names go three across, so none is left alone on a row. */
		.team__grid:where(.team__grid--plain.team__grid--threes) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(14rem, 30%)), 1fr));
		}
		/* Pull a column back when widening the rail would leave little more than the width of the face. */
		.team__grid:where(.team--layout-default .team__grid:not(.team__grid--plain, .team__grid--pair)) {
			--team-cell: calc((100% + var(--so-space-lg)) / var(--team-cols-wide) - var(--so-space-lg));
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(10.5rem, var(--team-cell))), 1fr));
		}
	}
	/* From desktop the heading is a rail on the site's grid, so the people hang from the same line as every other
	   ruled list: the rail takes its share of twelve columns (four by default), rounded to whole columns. */
	@media (min-width: 1024px) {
		.team__inner {
			--team-columns: max(2, var(--so-grid-columns));
			--team-span: round(max(1, min(var(--team-columns) - 1, var(--team-columns) * var(--team-split) / 12)), 1);
			--team-line: calc(var(--team-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--team-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		.team__intro {
			grid-column: 1 / var(--team-line);
		}
		.team__grid {
			grid-column: var(--team-line) / -1;
		}
		/* A team with no rail starts at the edge of the page. */
		.team__grid:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* ---- Large portraits across the page: the heading over them, the pictures as wide as their share ---- */
	.team__grid:where(.team--layout-wide .team__grid:not(.team__grid--plain)) {
		column-gap: var(--so-space-lg);
		row-gap: var(--so-space-xl);
	}
	@media (min-width: 600px) {
		.team__grid:where(.team--layout-wide .team__grid:not(.team__grid--plain)) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, 22%)), 1fr));
		}
		/* Three stand three across on a tablet too, never two and one. */
		@media (min-width: 720px) {
			.team__grid:where(.team--layout-wide .team__grid:not(.team__grid--plain):has(> :nth-child(3):last-child)) {
				grid-template-columns: repeat(3, minmax(0, 1fr));
			}
		}
		/* Two people share the page: each picture fills its half. */
		.team__member:where(.team--layout-wide .team__grid--pair:not(.team__grid--plain) .team__member) {
			display: flex;
			flex-direction: column;
			gap: var(--so-space-md);
		}
		.team__grid:where(.team--layout-wide .team__grid--pair:not(.team__grid--plain):has(> :only-child)) {
			grid-template-columns: minmax(0, 36rem);
		}
		:where(.team--layout-wide .team__grid--pair:not(.team__grid--plain)) .team__frame {
			width: 100%;
			max-width: none;
			aspect-ratio: 5 / 4;
			--team-position: 50% 22%;
		}
	}
	/* ---- One person to a row: a large picture and the words beside it, from side to side ---- */
	.team__grid:where(.team--layout-rows .team__grid:not(.team__grid--plain)) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
	}
	@media (max-width: 599.98px) {
		.team__member:where(.team--layout-wide .team__grid:not(.team__grid--plain) .team__member, .team--layout-rows .team__grid:not(.team__grid--plain) .team__member) {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-xs);
			padding-block-start: 0;
			border-block-start: 0;
		}
		.team__name:where(:is(.team--layout-wide, .team--layout-rows) .team__grid:not(.team__grid--plain) .team__name) {
			grid-row: auto;
			grid-column: 1;
			margin-block-start: 0;
		}
		.team__role:where(:is(.team--layout-wide, .team--layout-rows) .team__grid:not(.team__grid--plain) .team__role) {
			grid-row: auto;
			grid-column: 1;
			margin-block-start: 0;
		}
		.team__specialism:where(:is(.team--layout-wide, .team--layout-rows) .team__grid:not(.team__grid--plain) .team__specialism) {
			grid-row: auto;
			grid-column: 1;
			margin-block-start: 0;
		}
		.team__bio:where(:is(.team--layout-wide, .team--layout-rows) .team__grid:not(.team__grid--plain) .team__bio) {
			grid-row: auto;
			grid-column: 1;
			margin-block-start: 0;
		}
		:where(.team--layout-wide .team__grid:not(.team__grid--plain), .team--layout-rows .team__grid:not(.team__grid--plain)) .team__frame {
			grid-row: auto;
			grid-column: 1;
			aspect-ratio: 1 / 1;
			--team-position: 50% 20%;
		}
	}
	@media (min-width: 600px) {
		.team__member:where(.team--layout-rows .team__grid:not(.team__grid--plain) .team__member) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: auto;
			grid-row: auto;
			align-items: end;
			gap: 0;
			column-gap: var(--so-grid-gutter);
			padding-block-start: 0;
			border-block-start: 0;
		}
		:where(.team--layout-rows .team__grid:not(.team__grid--plain)) .team__frame {
			grid-row: 1;
			grid-column: 1 / span var(--team-portrait-share);
			aspect-ratio: 5 / 4;
			--team-position: 50% 22%;
		}
		.team__text:where(.team--layout-rows .team__grid:not(.team__grid--plain) .team__text) {
			display: flex;
			flex-direction: column;
			grid-row: 1;
			grid-column: calc(var(--team-portrait-share) + 1) / -1;
			gap: var(--so-space-xs);
			max-width: none;
			margin-block-start: 0;
			padding-block: var(--so-space-md) 0;
			border-block-start: 1px solid currentColor;
		}
		:where(.team--order-alternate .team__grid:not(.team__grid--plain) .team__member:nth-child(2n), .team--order-end .team__grid:not(.team__grid--plain)) .team__frame {
			grid-column: calc(13 - var(--team-portrait-share)) / -1;
		}
		.team__text:where(.team--order-alternate .team__grid:not(.team__grid--plain) .team__member:nth-child(2n) .team__text, .team--order-end .team__grid:not(.team__grid--plain) .team__text) {
			grid-column: 1 / span calc(12 - var(--team-portrait-share));
		}
	}
	.team__text:where(.team--layout-rows .team__grid:not(.team__grid--plain) .team__text) {
		container-type: inline-size;
	}
	.team__name:where(.team--layout-rows .team__grid:not(.team__grid--plain) .team__name) {
		font-family: var(--so-text-h1-family);
		font-size: clamp(var(--so-text-h3-size), 10cqi, var(--so-text-h1-size) * 0.86);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.team__bio:where(.team--layout-rows .team__grid:not(.team__grid--plain) .team__bio) {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	@media (min-width: 1024px) {
		.team__inner:where(.team--layout-wide .team__inner, .team--layout-rows .team__inner) {
			display: flex;
			align-items: stretch;
		}
		.team__intro:where(:is(.team--layout-wide, .team--layout-rows) .team__intro:has(.team__lead)) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-grid-gutter);
		}
		:where(:is(.team--layout-wide, .team--layout-rows) .team__intro) .team__eyebrow {
			grid-column: 1 / -1;
		}
		:where(:is(.team--layout-wide, .team--layout-rows) .team__intro) .team__lead {
			grid-column: 8 / -1;
		}
		.team__title-column {
			grid-column: 1 / span var(--team-title-share);
		}
		.team__lead-column {
			grid-column: calc(var(--team-title-share) + 1) / -1;
		}
	}
</style>
