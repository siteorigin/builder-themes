<script>
	/**
	 * Opening slide: a talk as the hall sees it just before it starts. Its title fills the screen that hangs from the top
	 * of the page, the screen's foot says when and where, the people giving it stand below, and the heads of the first rows
	 * run along the bottom. On a phone the screen is the page's width and the speakers stand under one another.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		backLabel = '',
		backLink = null,
		eyebrow = '',
		heading = 'Designing a public room that works for everyone',
		headingLevel = 'h1',
		lead = '',
		when = 'March 18, 2027 at 2:00 PM',
		zone = '',
		length = '60 minutes',
		room = 'Main hall',
		speakers,
		onlyListed = false,
		speakerLinks,
		showAudience = true,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'inverse',
		so_text,
		so_editing,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasBack = $derived(has(backLabel) && has(backLink));
	const hasTitle = $derived(hasBack || has(eyebrow) || has(heading) || has(lead));
	const long = $derived(String(heading ?? '').length > 52 || /\S{16,}/.test(heading ?? ''));
	// A session can select from a connected directory. Only published profiles have reference links.
	// Matching the page, rather than a name, keeps two speakers with the same name distinct.
	const profiles = $derived(new Set((speakerLinks ?? []).flatMap((block) =>
		(block.spans ?? []).map((span) => span.link?.href).filter(Boolean)
	)));
	const onStage = (person) => onlyListed ? has(person.name) && profiles.has(person.link?.href) : has(person.name) || so_editing;
	const people = $derived(speakers?.some(onStage));
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasFoot = $derived(has(when) || has(length) || has(room));
	const shown = $derived(hasTitle || hasFoot || people || hasAction || !!so_editing);
</script>

{#if shown}
<section
	class={['hero', 'slide', 'so-section', !showAudience && 'slide--no-audience', `slide--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['slide__hall', so_o?.container]}>
		{#if hasTitle || hasFoot || so_editing}
			<div class={['slide__screen', so_o?.screen]}>
				{#if hasTitle || so_editing}
					<div class={['slide__title', so_o?.titlePanel]}>
						{#if hasBack || has(eyebrow)}
							<div class="slide__line">
								{#if hasBack}<SoLink data-so-text={so_text?.('backLabel')} link={backLink} appearance="plain" class={['slide__back', so_o?.back]}>{backLabel}</SoLink>{/if}
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['slide__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							</div>
						{/if}
						{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['slide__heading', long && 'slide__heading--long', so_o?.heading]}>{heading}</svelte:element>{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['slide__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if hasFoot}
					<div class={['slide__foot', so_o?.foot]}>
						{#if has(when)}<p class={['slide__when', so_o?.when]}><span data-so-text={so_text?.('when')}>{when}</span>{#if has(zone)}{' '}<span data-so-text={so_text?.('zone')}>{zone}</span>{/if}</p>{/if}
						{#if has(length)}<p data-so-text={so_text?.('length')} class={['slide__length', so_o?.length]}>{length}</p>{/if}
						{#if has(room)}<p data-so-text={so_text?.('room')} class={['slide__room', so_o?.room]}>{room}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if people || hasAction}
			<div class={['slide__stage', so_o?.stage]}>
				{#if people}
					<ul role="list" class={['slide__speakers', so_o?.speakers]}>
						{#each speakers as person (person.id)}
							{#if onStage(person)}
								<li class={['slide__speaker', so_o?.speaker, so_oi?.[person.id]?.speaker]}>
									{#if person.portrait?.src}<SoImage image={person.portrait} fallbackAlt="" sizes="160px" class={['slide__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]} />{/if}
									<div class="slide__who">
										<p class={['slide__name', so_o?.name, so_oi?.[person.id]?.name]}>
											{#if has(person.name) && has(person.link)}<SoLink link={person.link} appearance="plain" class="slide__page"><span data-so-text={so_text?.('speakers.name', person.id)}>{person.name}</span></SoLink>{:else}<span data-so-text={so_text?.('speakers.name', person.id)}>{person.name}</span>{/if}
										</p>
										{#if has(person.role)}<p data-so-text={so_text?.('speakers.role', person.id)} class={['slide__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>{/if}
										{#if has(person.organisation)}<p data-so-text={so_text?.('speakers.organisation', person.id)} class={['slide__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.organisation}</p>{/if}
									</div>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if hasAction}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={['slide__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
			</div>
		{/if}
	</div>
	<!-- The first rows, from behind: the same eight heads over and over, so any width is filled. -->
	{#if showAudience}
		<svg class="slide__rows" aria-hidden="true" width="100%" height="84">
			<defs>
				<pattern id={`rows-${uid}`} width="640" height="84" patternUnits="userSpaceOnUse">
					<path transform="translate(9)" d="M-6 84c0-22 14-30 32-32-8-5-12-13-12-22 0-14 10-24 23-24s23 10 23 24c0 9-4 17-12 22 18 2 32 10 32 32ZM96 84c0-18 13-26 29-28-9-5-13-13-13-22 0-15 10-25 22-25 14 0 24 12 23 27 0 8-4 15-10 19 17 3 29 11 29 29ZM182 84c0-23 13-33 31-35-8-5-11-12-11-21 0-14 9-25 23-25s25 10 25 24c2 10 3 17 6 24-6 1-9 1-13-1 12 5 20 14 20 34ZM278 84c0-17 13-25 28-27-8-5-11-12-11-20 0-14 9-23 22-23s22 10 22 23c0 8-4 15-11 20 15 2 28 10 28 27ZM356 84c0-22 14-32 32-34-8-5-12-13-12-22 0-15 10-24 24-24 13 0 23 10 23 25 0 8-4 16-11 21 18 2 31 12 31 34ZM452 84c0-18 12-26 28-28-8-4-12-12-12-20 0-14 10-24 22-24 13 0 23 9 23 23 0 9-4 16-11 21 16 2 28 11 28 28ZM540 84c0-21 13-31 31-33-9-5-13-12-13-21 0-15 11-25 24-25s23 11 23 25c0 9-4 16-11 21 19 2 33 12 33 33Z" />
				</pattern>
			</defs>
			<rect width="100%" height="84" fill={`url(#rows-${uid})`} />
		</svg>
	{/if}
</section>
{/if}

<style>
	/* The hall with its lights down. */
	.slide {
		--slide-dark: color-mix(in srgb, var(--so-color-inverse) 62%, black);
		position: relative;
		align-content: center;
		overflow-wrap: anywhere;
		overflow: clip;
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.slide:where(.slide--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.slide:where(.slide--tone-page, .slide--tone-muted) {
		--slide-dark: var(--so-color-inverse);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.slide:where(.slide--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.slide--no-audience {
		padding-block-end: var(--so-space-xl);
	}
	.slide__hall {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The screen: it comes down from a housing at the top of the page. */
	.slide__screen {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: var(--so-space-xs) solid var(--so-color-brand);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.slide__title {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		padding: var(--so-space-md);
	}
	.slide__line {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--so-space-md);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
	}
	:where(.slide__line) :global(.slide__back) {
		display: inline-block;
		align-content: center;
		min-width: min(100%, 44px);
		min-height: 44px;
		max-width: 100%;
	}
	/* A box of its own, so the hover underline stays on the words. */
	:where(.slide__line) :global(.slide__back)::before {
		display: inline-block;
		margin-inline-end: var(--so-space-xs);
		content: '←';
		content: '←' / '';
	}
	:where(.slide__line) :global(.slide__back:where(:dir(rtl)))::before {
		content: '→';
		content: '→' / '';
	}
	.slide__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 1.04;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
		color: var(--so-color-brand);
	}
	.slide__lead {
		max-width: min(100%, 32em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.slide__foot {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
		padding: var(--so-space-md);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	.slide__when {
		flex: 1 1 auto;
		text-wrap: balance;
	}

	.slide__stage:where(:first-child) {
		padding-block-start: var(--so-space-lg);
	}
	.slide__stage {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-lg);
	}
	.slide__speakers {
		display: flex;
		min-width: 0;
		max-width: 100%;
		flex-wrap: wrap;
		gap: var(--so-space-lg) var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.slide__speaker {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		min-width: 0;
	}
	:where(.slide__speaker) :global(.slide__portrait) {
		flex: none;
		width: clamp(5.5rem, 11vw, 9rem);
		max-width: 40%;
		aspect-ratio: 1;
		border-radius: var(--so-radius-pill);
		object-fit: cover;
	}
	.slide__who {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.slide__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.slide__name) :global(a.slide__page) {
		display: inline-flex;
		align-items: center;
		min-width: min(100%, 44px);
		min-height: 44px;
		max-width: 100%;
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.05em);
		text-underline-offset: 0.18em;
	}
	.slide__role {
		color: color-mix(in srgb, currentColor 88%, transparent);
	}
	:where(.slide--tone-page, .slide--tone-muted) .slide__role {
		color: var(--so-color-muted);
	}
	:where(.slide__stage) :global(.slide__action) {
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		color: inherit;
	}
	:where(.slide__line) :global(.slide__back:where(:focus-visible)),
	:where(.slide__name) :global(.slide__page:where(:focus-visible)),
	:where(.slide__stage) :global(.slide__action:where(:focus-visible)) {
		outline-color: currentColor;
	}
	@media (hover: hover) {
		:where(.slide__line) :global(.slide__back:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		:where(.slide__name) :global(a.slide__page:where(:hover)) {
			text-decoration-thickness: max(2px, 0.1em);
		}
	}
	/* The first rows stand on the section's foot. */
	.slide__rows {
		display: block;
		height: 84px;
		margin-block-start: var(--so-space-md);
		margin-inline: calc(-1 * var(--so-container-gutter));
		width: calc(100% + 2 * var(--so-container-gutter));
		max-width: none;
		fill: var(--slide-dark);
	}

	@media (min-width: 768px) {
		:where(.slide__stage) :global(.slide__action) {
			margin-inline-start: auto;
		}
		.slide__title {
			min-height: clamp(20rem, 32vw, 27rem);
			padding: var(--so-space-lg) var(--so-space-xl) var(--so-space-xl);
		}
		.slide__line {
			margin-block-end: auto;
		}
		.slide__foot {
			padding-inline: var(--so-space-xl);
		}
	}
	@media (min-width: 1024px) {
		.slide__heading {
			font-size: calc(1.45 * var(--so-text-display-size));
		}
		.slide__heading:where(.slide__heading--long) {
			font-size: calc(1.1 * var(--so-text-display-size));
		}
	}
	@media (forced-colors: active) {
		.slide__screen {
			border: 1px solid CanvasText;
		}
		.slide__rows {
			display: none;
		}
	}
</style>
