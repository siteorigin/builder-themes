<script>
	/**
	 * Team, in Pavilion's language: people as one even grid of square portraits with the name and role flush below.
	 * A person with no portrait gets a monogram panel in the portrait's place (their initials on a soft ground), never a
	 * stand-in photograph, so a team with some pictures and some without stays in line. A team with no portraits at all
	 * becomes a directory instead: each person a ruled row with a small monogram beside the name and role, so empty
	 * panels never outweigh the people. Three people fill three columns rather than three of four (and so do five, six or
	 * nine, which rows of four would leave with a short last row), and one or two pictured people sit side by side as
	 * portrait-beside-text cards, so a pair fills the row. The directory's last row shares the panel's width. A person
	 * with a link has the whole figure (portrait, name) as that link.
	 *
	 * Behind the table seats them as a panel at an event: each row of people behind one long table that runs past both
	 * sides of the page, a microphone in front of each and their name on a folded card standing on the table's edge. The
	 * role and bio are on the cloth.
	 *
	 * On the toy shelf stands the portraits along one long shelf among the children's things (blocks, a bear, a pot of
	 * brushes, stacking rings), each framed in its own way, with the names under the shelf.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Who you’ll meet',
		headingLevel = 'h2',
		lead = 'These are the people to ask about a session, volunteering or a visit to the hall.',
		people,
		shape = 'square',
		columns = 'auto',
		showObjects = true,
		so_eager = false,
		variant_tone = 'default',
		variant_layout = 'grid',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each person's name sits one level below the section's heading (Heading 6 at most), so the outline skips none; with
	 * no heading shown (a page whose own title names the people), the names take the heading's level themselves. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** A name identifies each profile, including one reached through a link. */
	const members = $derived(people?.filter((person) => has(person.name)) ?? []);
	const count = $derived(members.length);
	const shown = $derived(hasIntro || count > 0 || !!so_editing);

	const panel = $derived(variant_layout === 'panel');
	const shelf = $derived(variant_layout === 'shelf');
	/** Everyone stands along one line that runs across the page: a table's edge or a shelf. */
	const seated = $derived(panel || shelf);
	/** A directory can be picked even with pictures. It is automatic when the grid has none. */
	const directory = $derived(variant_layout === 'directory' || (!seated && !members.some((person) => has(person.portrait))));
	/** One person under a heading: the two share a row on a desktop. */
	const profile = $derived(hasIntro && count === 1);
	/** Counts that rows of four would leave short at the end (five as four and one, six as four and two) go in threes. */
	const autoThrees = $derived((count % 3 === 0 && count % 4 !== 0) || count === 5);
	const portraitGrid = $derived(!seated && !directory);
	const threes = $derived(portraitGrid && columns !== 'auto' ? columns === 'three' || count === 3 : autoThrees);
	const pairs = $derived(portraitGrid && columns === 'two');

	/** The first letters of the first and last words of a name, for the monogram panel. */
	const initialsOf = (name) => {
		const words = String(name ?? '').trim().split(/\s+/).filter(Boolean);
		if (!words.length) return '';
		const first = (word) => word.normalize().match(/^.\p{M}*/u)?.[0] ?? '';
		return (first(words[0]) + (words.length > 1 ? first(words.at(-1)) : '')).toUpperCase();
	};
</script>

{#snippet toy(kind)}
	<svg class="team__toy" viewBox="0 0 120 150" aria-hidden="true" focusable="false">
		{#if kind === 0}
			<rect class="team__paint team__paint--a" x="4" y="96" width="52" height="52" rx="5" />
			<rect class="team__paint team__paint--b" x="62" y="96" width="52" height="52" rx="5" />
			<rect class="team__paint team__paint--c" x="30" y="42" width="52" height="52" rx="5" transform="rotate(-5 56 68)" />
			<path class="team__paint team__paint--b" d="M30 40 54 4l28 31Z" />
			<circle class="team__mark" cx="30" cy="122" r="11" /><path class="team__mark" d="m88 110 13 24H75Z" />
		{:else if kind === 1}
			<circle class="team__paint team__paint--b" cx="33" cy="22" r="14" /><circle class="team__paint team__paint--b" cx="87" cy="22" r="14" />
			<ellipse class="team__paint team__paint--b" cx="60" cy="105" rx="37" ry="41" />
			<circle class="team__paint team__paint--b" cx="60" cy="44" r="34" />
			<ellipse class="team__paint team__paint--c" cx="60" cy="55" rx="15" ry="12" />
			<path class="team__paint team__paint--a" d="m60 80 22-9v20l-22-9-22 9V71Z" />
			<ellipse class="team__paint team__paint--b" cx="24" cy="133" rx="20" ry="15" /><ellipse class="team__paint team__paint--b" cx="96" cy="133" rx="20" ry="15" />
			<g class="team__dots"><circle cx="46" cy="38" r="4" /><circle cx="74" cy="38" r="4" /><ellipse cx="60" cy="50" rx="6" ry="4" /></g>
		{:else if kind === 2}
			<path class="team__stick" d="M44 88 28 28M62 88V22M78 88l17-50" />
			<path class="team__paint team__paint--b" d="M20 30C14 16 18 8 22 2c8 4 14 12 14 24Z" />
			<path class="team__paint team__paint--a" d="M53 24c-2-10 3-18 9-22 6 4 11 12 9 22Z" />
			<path class="team__paint team__paint--c" d="M87 38c2-10 8-17 17-19 2 8 1 17-7 24Z" />
			<path class="team__paint team__paint--c" d="M22 78h76l-8 70H30Z" /><path class="team__paint team__paint--a" d="m25 102 70 0-3 22H28Z" />
		{:else}
			<path class="team__stick" d="M60 110V20" /><circle class="team__paint team__paint--c" cx="60" cy="18" r="13" />
			<rect class="team__paint team__paint--a" x="34" y="38" width="52" height="26" rx="13" />
			<rect class="team__paint team__paint--b" x="26" y="66" width="68" height="26" rx="13" />
			<rect class="team__paint team__paint--c" x="17" y="94" width="86" height="26" rx="13" />
			<rect class="team__paint team__paint--a" x="8" y="122" width="104" height="26" rx="13" />
		{/if}
	</svg>
{/snippet}

{#if shown}
<section class={['team', 'so-section', `team--tone-${variant_tone}`, panel && 'team--layout-panel', shelf && 'team--layout-shelf', portraitGrid && `team--shape-${shape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['team__inner', so_o?.container]}>
		<div class={['team__row', profile && 'team__row--profile', profile && so_o?.profile]}>
			{#if hasIntro}
				<div class={['team__side', 'team__side--intro', profile && so_o?.introColumn]}>
					<div class={['team__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['team__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
			{/if}
			{#if count}
				<div class={['team__side', 'team__side--people', profile && so_o?.profileColumn]}>
					<ul
						class={[
							'team__grid',
							directory && 'team__grid--directory',
							threes && 'team__grid--three',
							pairs && 'team__grid--columns-two',
							count === 4 && !threes && 'team__grid--four',
							portraitGrid && count <= 2 && 'team__grid--pair',
							seated && 'team__grid--seated',
							seated && count === 2 && 'team__grid--two',
							count === 1 && 'team__grid--one',
							so_o?.grid
						]}
					>
						{#each people as person, index (person.id)}
							{#if has(person.name)}
								<li class={['team__member', has(person.link) && 'team__member--linked', so_o?.card, so_oi?.[person.id]?.card]}>
									<div class="team__figure">
										{#if has(person.portrait)}
											<div class={['team__frame', so_o?.frame, so_oi?.[person.id]?.frame]}>
												<SoImage
													image={person.portrait}
													eager={so_eager && index < 2}
													sizes={directory ? '64px' : '(min-width: 1024px) 380px, (min-width: 600px) 40vw, 50vw'}
													class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]}
												/>
											</div>
										{:else}
											<div class={['team__monogram', so_o?.frame, so_oi?.[person.id]?.frame]} aria-hidden="true">
												<span data-so-text={so_text?.('people.initials', person.id)} class={['team__initials', person.initials?.length > 2 && 'team__initials--long', so_o?.initials, so_oi?.[person.id]?.initials]}>{has(person.initials) ? person.initials : initialsOf(person.name)}</span>
											</div>
										{/if}
										{#if panel && showObjects}
											<svg class="team__microphone" viewBox="0 0 60 120" aria-hidden="true" focusable="false"><path class="team__neck" d="M20 120V76C20 52 26 42 36 32" /><rect class="team__windshield" x="35" y="4" width="22" height="34" rx="11" transform="rotate(38 46 21)" /></svg>
										{/if}
										{#if shelf && showObjects}{@render toy(index % 4)}{/if}
									</div>
									<div class="team__place">
										<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
											{#if has(person.link)}
												<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
											{:else}
												<span data-so-text={so_text?.('people.name', person.id)}>{person.name}</span>
											{/if}
										</svelte:element>
										{#if has(person.role)}<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
										{#if has(person.bio)}<div class="team__about"><p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p></div>{/if}
									</div>
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	.team {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.team:where(.team--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Measured by its own width, so a narrow column of a page lays the people out as a phone does. */
	.team__inner {
		container: team / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.team__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: anywhere;
	}
	.team__lead {
		margin-block-start: var(--so-space-xs);
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.team--tone-inverse) .team__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.team--tone-inverse) .team__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* Two across from a large phone's width, three from a tablet's, four from a desktop's (a narrow phone: below). */
	.team__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
	}
	.team__member {
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	/* What is said about them: each line a part of the card itself, until they sit behind a table. */
	.team__place {
		display: contents;
	}
	/* The portrait's place in the card, which the portrait fills unless it is given a width of its own. */
	.team__figure {
		min-width: 0;
	}
	/* The picture zooms inside its frame. A change of crop keeps the shelf and table in place. */
	.team__frame {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: 100%;
		max-width: 100%;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: var(--so-radius-md);
	}
	:where(.team__frame) :global(.team__portrait) {
		contain: size;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* No portrait: the initials on a soft ground, the portrait's own shape. */
	.team__monogram {
		container-type: inline-size;
		display: flex;
		align-items: flex-end;
		width: 100%;
		aspect-ratio: 1;
		max-width: 100%;
		padding: var(--so-space-md);
		background: color-mix(in srgb, var(--so-color-brand) 9%, var(--so-color-surface-alt));
		border-radius: var(--so-radius-md);
	}
	.team__initials {
		min-width: 0;
		text-align: center;
		font-family: var(--so-text-h1-family);
		font-size: min(44cqi, var(--so-text-h1-size));
		line-height: 1;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		color: var(--so-color-brand);
	}
	:where(.team--tone-inverse) .team__monogram {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}
	:where(.team--tone-inverse) .team__initials {
		color: var(--so-color-accent);
	}

	:where(.team--shape-portrait, .team--shape-arch) :is(.team__frame, .team__monogram) {
		aspect-ratio: 4 / 5;
	}
	:where(.team--shape-arch) :is(.team__frame, .team__monogram) {
		border-start-start-radius: var(--so-radius-pill);
		border-start-end-radius: var(--so-radius-pill);
	}
	:where(.team--shape-circle) :is(.team__frame, .team__monogram) {
		border-radius: var(--so-radius-pill);
	}
	:where(.team--shape-circle) .team__monogram {
		align-items: center;
		justify-content: center;
	}

	/* The name and role sit flush below the portrait. */
	.team__name {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		overflow-wrap: anywhere;
	}
	.team__role {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	.team__bio {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.team--tone-inverse) .team__role,
	:where(.team--tone-inverse) .team__bio {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* A person with a link: the figure is the link, its box stretched over portrait and name. */
	:where(.team__member--linked) :global(a.team__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.team__member--linked:has(:global(a:focus-visible))) :global(.team__link:where(:focus-visible)) {
		outline: none;
	}
	.team__member:where(:has(:global(a:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
		border-radius: var(--so-radius-md);
	}
	/* At phone width the name is a fingertip tall however short it is (WCAG 2.5.5's 44 px): its box reaches above and
	   below the line by as much as it falls short, so the words stay flush under the portrait and close to the role. */
	@media (any-pointer: coarse), (max-width: 767.98px) {
		:where(.team__name) :global(a.team__link) {
			--team-reach: max(0px, (44px - 1lh) / 2);
			display: block;
			min-height: 44px;
			padding-block: var(--team-reach);
			margin-block: calc(-1 * var(--team-reach));
		}
	}
	/* A linked name is underlined at rest, quietly, so a touch screen shows which people have a page; the hover darkens
	   the line over the whole card the link covers. */
	:where(.team__name) :global(a.team__link) {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
	}
	@media (hover: hover) {
		:where(.team__member--linked:hover) :global(a.team__link) {
			text-decoration-color: currentColor;
		}
	}

	/* A narrow phone: two portraits across would leave each name, role and bio a column a couple of words wide, so each
	   pictured person is a row instead, the portrait beside the words as a pair's cards have it. */
	@container team (max-width: 439.98px) {
		.team__grid:where(:not(.team__grid--directory)) {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-lg);
		}
		:where(.team__grid:not(.team__grid--directory)) .team__member {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-md);
			align-content: start;
		}
		:where(.team__grid:not(.team__grid--directory)) .team__figure {
			grid-column: 1;
			grid-row: 1 / span 3;
		}
		:where(.team__grid:not(.team__grid--directory)) .team__name,
		:where(.team__grid:not(.team__grid--directory)) .team__role,
		:where(.team__grid:not(.team__grid--directory)) .team__about {
			grid-column: 2;
		}
		:where(.team__grid:not(.team__grid--directory)) .team__name {
			margin-block-start: 0;
		}
	}

	@container team (min-width: 560px) {
		.team__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-2xl) var(--so-space-lg);
		}
	}
	/* Four people: two by two until all four fit on one row, never three and one left over. */
	@container team (min-width: 560px) {
		.team__grid:where(.team__grid--four) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container team (min-width: 944px) {
		.team__grid:where(:not(.team__grid--three)) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	@container team (min-width: 440px) {
		.team__grid:where(.team__grid--columns-two:not(.team__grid--one)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* One or two pictured people: each a card of portrait beside name and role, two across from a tablet's width. */
	@container team (min-width: 560px) {
		.team__grid--pair {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-xl);
		}
		:where(.team__grid--pair) .team__member {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			/* Name and role take their own height; the bio row takes what the portrait leaves, so the text sits together. */
			grid-template-rows: auto auto 1fr;
			column-gap: var(--so-space-lg);
			align-content: start;
		}
		/* The portrait (an image the runtime draws, or the monogram) takes the first column; name, role and bio the second. */
		:where(.team__grid--pair) .team__figure {
			grid-column: 1;
			grid-row: 1 / span 3;
		}
		:where(.team__grid--pair) .team__name,
		:where(.team__grid--pair) .team__role,
		:where(.team__grid--pair) .team__about {
			grid-column: 2;
		}
		:where(.team__grid--pair) .team__name {
			margin-block-start: 0;
		}
		/* One person: a single profile, the portrait beside the words, at a reading width rather than half a row. */
		.team__grid--pair:where(.team__grid--one) {
			grid-template-columns: minmax(0, var(--so-container-reading));
		}
		:where(.team__grid--one) .team__member {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		}
	}

	/* The directory lists each person in a ruled row with a small portrait or monogram beside
	   the name, role and line about them; one column on a phone, two from a tablet's width, three from a desktop's. */
	.team__grid--directory {
		grid-template-columns: minmax(0, 1fr);
		gap: 0 var(--so-space-xl);
	}
	:where(.team__grid--directory) .team__member {
		display: grid;
		grid-template-columns: minmax(0, 3.5rem) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-content: start;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
	}
	:where(.team__grid--directory) .team__place > :global(*) {
		grid-column: 2;
	}
	:where(.team__grid--directory) .team__figure {
		grid-column: 1;
		grid-row: 1 / span 3;
	}
	:where(.team__grid--directory) .team__frame {
		border-radius: var(--so-radius-sm);
	}
	:where(.team__grid--directory) .team__monogram {
		align-items: center;
		justify-content: center;
		width: 3.5rem;
		padding: 0;
		border-radius: var(--so-radius-sm);
	}
	:where(.team__grid--directory) .team__initials {
		font-family: var(--so-text-h3-family);
		font-size: min(38cqi, var(--so-text-h3-size));
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--so-color-brand);
	}
	.team__initials:where(.team__initials--long) {
		font-size: min(23cqi, var(--so-text-h2-size));
	}
	:where(.team__grid--directory) .team__name {
		margin-block-start: 0;
	}
	:where(.team--tone-inverse) :where(.team__grid--directory) .team__member {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.team--tone-inverse) :where(.team__grid--directory) .team__initials {
		color: var(--so-color-accent);
	}
	@container team (min-width: 560px) {
		.team__grid--directory {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0 var(--so-space-xl);
		}
	}
	/* Two across: a last row left alone takes both columns, its words still at a reading measure. */
	@container team (min-width: 560px) and (max-width: 943.98px) {
		:where(.team__grid--directory) .team__member:where(:last-child:nth-child(odd):not(:first-child)) {
			grid-column: 1 / -1;
		}
		:where(.team__grid--directory .team__member:last-child:nth-child(odd):not(:first-child)) .team__bio {
			max-width: 62ch;
		}
	}
	/*
	 * Three across, each four of twelve tracks, so a last row that does not fill the panel shares it: two left over take
	 * half each, and one left over turns the last four into two pairs (seven as three, two and two). Four rows of a
	 * directory stay two by two, not three and one.
	 */
	@container team (min-width: 944px) {
		.team__grid--directory:where(:not(.team__grid--four, .team__grid--one)) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.team__grid--directory:not(.team__grid--four, .team__grid--one)) .team__member {
			grid-column: span 4;
		}
		:where(.team__grid--directory:not(.team__grid--four, .team__grid--one)) .team__member:where(
			:nth-child(3n + 1):nth-last-child(2),
			:last-child:nth-child(3n + 2),
			:nth-child(3n + 1):nth-last-child(4),
			:nth-child(3n + 2):nth-last-child(3),
			:nth-child(3n + 3):nth-last-child(2),
			:last-child:nth-child(3n + 4)
		) {
			grid-column: span 6;
		}
	}

	/* One person in the directory: a single row at the reading measure, not a narrow cell at the start of the panel. */
	@container team (min-width: 560px) {
		.team__grid--directory:where(.team__grid--one) {
			grid-template-columns: minmax(0, var(--so-container-reading));
		}
	}

	/*
	 * The introduction over the people. One person's profile stands beside it on a desktop, so neither stands alone: the
	 * split is how many of twelve columns the introduction takes, of what the gap between them leaves.
	 */
	.team__row {
		--team-split: 5;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	.team__side {
		min-width: 0;
	}
	@container team (min-width: 56rem) {
		.team__row:where(.team__row--profile) {
			flex-direction: row;
			align-items: flex-start;
		}
		.team__side--intro:where(.team__row--profile *) {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--team-split) / 12);
		}
		.team__side--people:where(.team__row--profile *) {
			flex: 1 1 0;
		}
	}

	/* Opening: the section opens its page, on the ground of the look's openings and with the title at a page's size. */
	.team:where(.team--tone-opening) {
		padding-block-start: var(--so-space-xl);
		background: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.team__intro:where(.team--tone-opening *) {
		--so-surface-ink: var(--so-color-board-link, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-opening, var(--so-color-background));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
	}
	.team__eyebrow:where(.team--tone-opening *) {
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	.team__heading:where(.team--tone-opening *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.team__lead:where(.team--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	@media (min-width: 768px) {
		.team:where(.team--tone-opening) {
			padding-block-start: var(--so-space-section);
		}
	}
	.team__role:where(.team--tone-opening *),
	.team__bio:where(.team--tone-opening *) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}

	/*
	 * Behind the table. Everyone in a row is as tall as the tallest, so the table's edge runs along under the portraits
	 * and its cloth ends on one line however much is written on it.
	 */
	.team:where(.team--layout-panel) {
		--team-cloth: var(--so-color-brand);
		--team-cloth-ink: var(--so-color-on-brand);
		isolation: isolate;
		overflow: clip;
	}
	.team:where(.team--layout-panel.team--tone-opening) {
		--team-cloth: var(--so-color-inverse);
		--team-cloth-ink: var(--so-color-on-inverse);
	}
	.team__grid:where(.team__grid--seated) {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
	}
	.team__grid:where(.team__grid--seated.team__grid--one) {
		grid-template-columns: minmax(0, 24rem);
	}
	.team__member:where(.team__grid--seated *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		column-gap: 0;
		align-content: stretch;
	}
	/* Each seat takes two tracks. An incomplete row shifts in by one track per empty seat,
	   keeping everyone centred at the same size, in either direction. */
	:where(.team__grid--seated:not(.team__grid--one)) .team__member {
		grid-column: span 2;
	}
	:where(.team__grid--seated:not(.team__grid--one)) .team__member:where(:last-child:nth-child(odd)) {
		grid-column: 2 / span 2;
	}
	/* The cloth and, along its top, the table's edge: one long table, past both sides of the page. */
	.team__member:where(.team__grid--seated *)::before {
		content: '';
		grid-area: 2 / 1;
		z-index: -1;
		margin-inline: -100vw;
		border-block-start: var(--so-space-xs) solid color-mix(in srgb, var(--team-cloth) 55%, var(--team-cloth-ink));
		background: var(--team-cloth);
	}
	.team__member:where(.team__row--profile .team__grid--seated *)::before {
		margin-inline: calc(-1 * var(--so-space-md));
	}
	/* A square seat for everyone, with a smaller portrait standing on the table in it. */
	.team__figure:where(.team__grid--seated *) {
		position: relative;
		grid-area: 1 / 1;
		display: flex;
		align-items: flex-end;
		aspect-ratio: 1;
	}
	:is(.team__frame, .team__monogram):where(.team__grid--seated *) {
		border-end-start-radius: 0;
		border-end-end-radius: 0;
	}
	.team__monogram:where(.team__grid--seated *) {
		align-items: center;
		justify-content: center;
	}
	.team__microphone {
		position: absolute;
		inset-block-end: 0;
		inset-inline-start: 3%;
		width: min(24%, 3.75rem);
		height: auto;
		fill: none;
		stroke-linecap: round;
	}
	.team__microphone:where(:dir(rtl)) {
		scale: -1 1;
	}
	.team__neck {
		stroke: var(--so-color-inverse);
		stroke-width: 5;
	}
	.team__windshield {
		fill: var(--so-color-accent);
		stroke: var(--so-color-inverse);
		stroke-width: 4;
	}
	/* Not positioned, so a linked name reaches over the whole person; a grid item, so it still stands in front of them. */
	.team__place:where(.team__grid--seated *) {
		--so-surface-ink: currentColor;
		--so-surface-ink-text: var(--team-cloth);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		display: block;
		grid-area: 2 / 1;
		z-index: 1;
		min-width: 0;
		padding-block-end: var(--so-space-lg);
		color: var(--team-cloth-ink);
	}
	/* The folded card, standing on the edge in front of them. */
	.team__name:where(.team__grid--seated *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		width: 92%;
		--team-card-height: 3.5rem;
		min-height: var(--team-card-height);
		margin-block: calc(-0.5 * var(--team-card-height)) var(--so-space-xs);
		margin-inline: auto;
		padding: var(--so-space-xs);
		border-block-start: 4px solid color-mix(in srgb, var(--so-color-text) 22%, var(--so-color-surface));
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-size: calc(1.08 * var(--so-text-body-size));
		text-align: center;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	/* Focus is drawn inside the white card, which reads the same on every ground. */
	.team__member:where(.team__grid--seated *):where(:has(:global(a:focus-visible))) {
		outline: none;
	}
	.team__name:where(.team__grid--seated *):where(:has(:global(a:focus-visible))) {
		outline: 3px solid var(--so-color-text);
		outline-offset: -7px;
	}
	.team__role:where(.team__grid--seated *),
	.team__bio:where(.team__grid--seated *) {
		color: inherit;
		opacity: 1;
	}
	.team__role:where(.team__grid--seated *) {
		font-weight: var(--so-text-eyebrow-weight);
	}
	@container team (min-width: 560px) {
		.team__grid:where(.team__grid--seated:not(.team__grid--one)) {
			gap: var(--so-space-2xl) var(--so-space-lg);
		}
		.team__name:where(.team__grid--seated *) {
			width: 86%;
			font-size: var(--so-text-h3-size);
		}
		.team__place:where(.team__grid--seated *) {
			padding-block-end: var(--so-space-xl);
		}
	}
	@container team (min-width: 720px) {
		.team__grid:where(.team__grid--seated.team__grid--three) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.team__grid--seated.team__grid--three) .team__member {
			grid-column: span 2;
		}
		:where(.team__grid--seated.team__grid--three) .team__member:where(:nth-child(3n + 1):nth-last-child(2)) {
			grid-column: 2 / span 2;
		}
		:where(.team__grid--seated.team__grid--three) .team__member:where(:nth-child(3n + 1):last-child) {
			grid-column: 3 / span 2;
		}
		/* Two people sit together in the middle of the table. */
		.team__grid:where(.team__grid--seated.team__grid--two) {
			width: 100%;
			max-width: 44rem;
			margin-inline: auto;
		}
	}
	@container team (min-width: 944px) {
		.team__grid:where(.team__grid--seated:not(.team__grid--three, .team__grid--two, .team__grid--one)) {
			grid-template-columns: repeat(8, minmax(0, 1fr));
		}
		:where(.team__grid--seated:not(.team__grid--three, .team__grid--two, .team__grid--one)) .team__member {
			grid-column: span 2;
		}
		:where(.team__grid--seated:not(.team__grid--three, .team__grid--two)) .team__member:where(:nth-child(4n + 1):nth-last-child(3)) {
			grid-column: 2 / span 2;
		}
		:where(.team__grid--seated:not(.team__grid--three, .team__grid--two)) .team__member:where(:nth-child(4n + 1):nth-last-child(2)) {
			grid-column: 3 / span 2;
		}
		:where(.team__grid--seated:not(.team__grid--three, .team__grid--one)) .team__member:where(:nth-child(4n + 1):last-child) {
			grid-column: 4 / span 2;
		}
	}
	@media (forced-colors: active) {
		.team__microphone {
			display: none;
		}
		.team__member:where(.team__grid--seated *)::before {
			border-color: CanvasText;
		}
		.team__name:where(.team__grid--seated *) {
			border: 1px solid CanvasText;
		}
	}

	/*
	 * On the toy shelf: the line everyone stands on is a shelf rather than a table, with the wall above and below it,
	 * so the names are written straight on the wall under it.
	 */
	.team:where(.team--layout-shelf) {
		--team-ink: var(--so-color-inverse);
		--team-shelf: color-mix(in srgb, var(--so-color-brand) 78%, var(--so-color-surface));
		isolation: isolate;
		overflow: clip;
	}
	.team:where(.team--layout-shelf.team--tone-inverse) {
		--team-ink: var(--so-color-on-inverse);
		--team-shelf: color-mix(in srgb, var(--so-color-inverse) 55%, var(--so-color-on-inverse));
	}
	.team__member:where(.team--layout-shelf *)::before {
		border-block-start: var(--so-space-sm) solid var(--team-shelf);
		background: none;
	}
	.team__figure:where(.team--layout-shelf *) {
		justify-content: center;
		gap: 5%;
		aspect-ratio: 1.16;
	}
	.team__figure:where(.team--layout-shelf .team__member:nth-child(even) *) {
		flex-direction: row-reverse;
	}
	/* Three frames, one after another: a tall one with a round top, a round one, and a photograph leaning on the wall. */
	:is(.team__frame, .team__monogram):where(.team--layout-shelf *) {
		flex: none;
		width: 62%;
		aspect-ratio: 4 / 5;
		border: var(--so-space-xs) solid var(--so-color-surface);
		border-radius: var(--so-radius-pill) var(--so-radius-pill) 0 0;
		background-color: var(--so-color-surface);
	}
	:is(.team__frame, .team__monogram):where(.team--layout-shelf .team__member:nth-child(3n + 2) *) {
		width: 60%;
		aspect-ratio: 1;
		border-color: var(--team-shelf);
		border-radius: var(--so-radius-pill);
	}
	:is(.team__frame, .team__monogram):where(.team--layout-shelf .team__member:nth-child(3n) *) {
		width: 58%;
		aspect-ratio: 5 / 6;
		border-block-end-width: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		rotate: -4deg;
		transform-origin: 0 100%;
	}
	.team__initials:where(.team--layout-shelf *) {
		color: var(--so-color-brand);
	}
	.team__bio:where(.team--layout-shelf *) {
		margin-inline: auto;
	}
	.team__toy {
		flex: 0 1 30%;
		min-width: 0;
		height: auto;
		overflow: visible;
		stroke: var(--team-ink);
		stroke-width: 3.5;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.team__paint--a {
		fill: var(--so-color-brand);
	}
	.team__paint--b {
		fill: color-mix(in srgb, var(--so-color-error) 72%, var(--so-color-accent));
	}
	.team__paint--c {
		fill: var(--so-color-surface);
	}
	.team__mark {
		fill: var(--so-color-surface);
		stroke: none;
	}
	.team__dots {
		fill: var(--team-ink);
		stroke: none;
	}
	.team__stick {
		fill: none;
		stroke-width: 6;
	}
	.team__place:where(.team--layout-shelf *) {
		--so-surface-ink: var(--so-color-brand);
		--so-surface-ink-text: var(--so-color-on-brand);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		padding-block: var(--so-space-xl) 0;
		color: inherit;
		text-align: center;
	}
	.team__name:where(.team--layout-shelf *) {
		display: block;
		width: auto;
		min-height: 0;
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font-size: var(--so-text-h3-size);
	}
	.team__name:where(.team--layout-shelf *):where(:has(:global(a:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 4px;
	}
	@container team (max-width: 559.98px) {
		.team__grid:where(.team--layout-shelf *) {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-xl);
		}
		:where(.team--layout-shelf .team__grid) .team__member {
			grid-column: 1 / -1;
		}
		.team__figure:where(.team--layout-shelf *) {
			aspect-ratio: 1.7;
		}
		:is(.team__frame, .team__monogram):where(.team--layout-shelf *) {
			width: 45%;
		}
		:is(.team__frame, .team__monogram):where(.team--layout-shelf .team__member:nth-child(3n + 2) *) {
			width: 50%;
		}
		:is(.team__frame, .team__monogram):where(.team--layout-shelf .team__member:nth-child(3n) *) {
			width: 43%;
		}
	}
	@media (forced-colors: active) {
		.team__toy {
			display: none;
		}
		.team__name:where(.team--layout-shelf *) {
			border: 0;
		}
	}
</style>
