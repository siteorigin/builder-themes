<script>
	/**
	 * Sequence: pictures cut edge to edge in the order they happen. Each stands beside a solid block with its time set large
	 * over a line of text, and the two change sides at every cut. The pictures step through three widths, so the edge between
	 * picture and block moves as the page goes down. The words can be the large line instead, with the time small over them.
	 * A phone can keep the pair side by side or show a wide still over the words. The last cut is the section's own foot, so the section says it
	 * keeps no spacing and the next one on the same ground opens with its own.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'One morning, in order',
		headingLevel = 'h2',
		lead = '',
		frames = [],
		variant_tone = 'default',
		variant_emphasis = 'time',
		variant_mobile = 'paired',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The editor keeps an empty picture's place, to be filled; the published page gives its room to the words. */
	const pictured = (frame) => so_editing === true || has(frame.image);
	const worded = (frame) => has(frame.time) || has(frame.title) || has(frame.caption);
	/** A picture's title sits a level under the section's heading; with no heading, it takes that level. */
	const titleLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	// A paragraph and a photograph cannot share a narrow screen without cropping most of the still.
	const extended = (frame) => String(frame.caption ?? '').length > 96 || String(frame.title ?? '').length > 42;
	const longestWord = (time) => Math.max(1, ...String(time).split(/\s+/).map((word) => [...word].length));
	const any = $derived(frames.some((frame) => pictured(frame) || worded(frame)));
</script>

{#if hasIntro || any}
<section class={['sequence', 'so-section', `sequence--tone-${variant_tone}`, `sequence--large-${variant_emphasis}`, `sequence--mobile-${variant_mobile}`, 'sequence--spacing-none', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if hasIntro}
		<div class={['sequence__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="sequence__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['sequence__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['sequence__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	{/if}
	{#if any}
		<ol class="sequence__frames" role="list">
			{#each frames as frame (frame.id)}
				{#if pictured(frame) || worded(frame)}
				<li class={['sequence__frame', extended(frame) && 'sequence__frame--long', so_o?.frame, so_oi?.[frame.id]?.frame]}>
					{#if pictured(frame)}
						<SoImage
							image={frame.image}
							sizes={!worded(frame) ? '100vw' : variant_mobile === 'wide' || extended(frame) ? '(min-width: 640px) 67vw, 100vw' : '67vw'}
							class={['sequence__image', so_o?.image, so_oi?.[frame.id]?.image]}
						/>
					{/if}
					{#if worded(frame)}
						<div class={['sequence__words', so_o?.words, so_oi?.[frame.id]?.words]}>
							{#if has(frame.time)}
								<p data-so-text={so_text?.('frames.time', frame.id)} class={['sequence__time', so_o?.time]}>
									<bdi style:--sequence-run={longestWord(frame.time)}>{frame.time}</bdi>
								</p>
							{/if}
							{#if has(frame.title) || has(frame.caption)}
								<div class="sequence__text">
									{#if has(frame.title)}
										<svelte:element this={titleLevel} class={['sequence__title', so_o?.title]}>
											{#if has(frame.link)}
												<SoLink data-so-text={so_text?.('frames.title', frame.id)} link={frame.link} appearance="plain" class="sequence__link so-stretched-link">{frame.title}</SoLink>
											{:else}
												<span data-so-text={so_text?.('frames.title', frame.id)}>{frame.title}</span>
											{/if}
										</svelte:element>
									{/if}
									{#if has(frame.caption)}<p data-so-text={so_text?.('frames.caption', frame.id)} class={['sequence__caption', so_o?.caption]}>{frame.caption}</p>{/if}
								</div>
							{/if}
						</div>
					{/if}
				</li>
				{/if}
			{/each}
		</ol>
	{/if}
</section>
{/if}

<style>
	.sequence {
		padding-block: 0;
		/* A minimum height taller than the frames centres them in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.sequence:where(.sequence--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.sequence:where(.sequence--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.sequence__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		box-sizing: content-box;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--so-space-section) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
	}
	.sequence__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.sequence__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.sequence__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.sequence__frames {
		container: sequence / inline-size;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* One cut: the picture's share of the width, the rest the words'. The next cut changes sides. */
	.sequence__frame {
		--sequence-edge: min(15vw, max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
		--sequence-picture-adjust: 0;
		--sequence-share: 60%;
		position: relative;
		isolation: isolate;
		display: flex;
		align-items: stretch;
	}
	.sequence__frame:where(:nth-child(even)) {
		flex-direction: row-reverse;
	}
	.sequence__frame:where(:nth-child(3n + 2)) {
		--sequence-share: 52%;
	}
	.sequence__frame:where(:nth-child(3n + 3)) {
		--sequence-share: 56%;
	}

	:where(.sequence__frame) :global(.sequence__image) {
		flex: none;
		width: calc(var(--sequence-share) + 1% * var(--sequence-picture-adjust));
		height: auto;
		min-height: 0;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}

	/* The blocks take turns: the theme's solid field, then its soft surface. The words keep to the page's own edge. */
	.sequence__words {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--so-space-lg);
		min-width: 0;
		padding: var(--so-space-md);
		padding-inline-end: var(--so-container-gutter);
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.sequence__words:where(.sequence__frame:nth-child(even) *) {
		padding-inline: var(--so-container-gutter) var(--so-space-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.sequence__time {
		container-type: inline-size;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.sequence__text {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin-block-start: auto;
	}
	.sequence__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	/* The title is the only tab stop. Its link reaches across the still as well as its block of type. */
	:where(.sequence__title) :global(.sequence__link) {
		display: block;
		align-content: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		color: inherit;
		text-decoration: none;
		text-underline-offset: 0.14em;
	}
	:where(.sequence__title) :global(a.sequence__link:where(.so-stretched-link))::after {
		content: '';
		position: absolute;
		z-index: 1;
		inset: 0;
	}
	:where(.sequence__title) :global(.sequence__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.sequence__title) :global(.sequence__link:where(:focus-visible))::after {
		inset: 3px;
		border: 3px solid var(--so-color-text);
		outline: 3px solid var(--so-color-background);
	}
	@media (hover: none) {
		:where(.sequence__title) :global(a.sequence__link) {
			text-decoration: underline;
			text-decoration-thickness: 0.06em;
		}
	}
	@media (hover: hover) {
		:where(.sequence__frame:hover .sequence__title) :global(.sequence__link) {
			text-decoration: underline;
		}
	}
	.sequence__caption {
		max-width: 22em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.4;
		font-weight: var(--so-text-body-weight);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}

	@media (min-width: 768px) {
		.sequence__frame {
			--sequence-share: 66.667%;
		}
		.sequence__frame:where(:nth-child(3n + 2)) {
			--sequence-share: 50%;
		}
		.sequence__frame:where(:nth-child(3n + 3)) {
			--sequence-share: 58.333%;
		}
		:where(.sequence__frame) :global(.sequence__image) {
			aspect-ratio: 16 / 9;
		}
		.sequence__words {
			padding: var(--so-space-xl);
			padding-inline-end: var(--sequence-edge);
		}
		.sequence__words:where(.sequence__frame:nth-child(even) *) {
			padding-inline: var(--sequence-edge) var(--so-space-xl);
		}
		.sequence__caption {
			font-family: var(--so-text-lead-family);
			font-size: var(--so-text-lead-size);
			line-height: var(--so-text-lead-line-height);
			font-weight: var(--so-text-lead-weight);
		}
	}
	@media (min-width: 1024px) {
		.sequence__time {
			font-family: var(--so-text-display-family);
			font-size: var(--so-text-display-size);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
	}

	/* The words large, the time small: what a shot sounds like, what an hour was for. */
	.sequence__time:where(.sequence--large-text *) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.sequence__caption:where(.sequence--large-text *) {
		max-width: 13em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	@media (min-width: 1024px) {
		.sequence__caption:where(.sequence--large-text *) {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}
	/* A picture on its own has no text block to complete the row. A row of words alone shares the
	   opening's edge on either side. */
	:where(.sequence__frame) :global(.sequence__image:where(:only-child)) {
		width: 100%;
		aspect-ratio: 16 / 9;
	}
	.sequence__words:where(:only-child) {
		padding-inline: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
	}
	/* A day of the week may take the place of a time. Size its longest word against this block,
	   keeping the requested type size for short times and allowing very long words to wrap. */
	:where(.sequence--large-time) .sequence__time > :where(bdi) {
		display: block;
		text-align: match-parent;
		font-size: min(1em, max(var(--so-text-body-size), 155cqi / var(--sequence-run)));
	}
	@container sequence (min-width: 640px) {
		:where(.sequence__frame) :global(.sequence__image:where(:not(:only-child))) {
			max-width: max(46%, 100% - 15rem - var(--sequence-edge));
		}
	}

	/* Keep the changing cuts, with room for the time and the title even at the widest picture setting.
	   Wide stills, and long captions in either setting, get the whole line. */
	@container sequence (max-width: 639.98px) {
		.sequence__frame {
			--sequence-share: 54%;
		}
		.sequence__frame:where(:nth-child(3n + 2)) {
			--sequence-share: 46%;
		}
		.sequence__frame:where(:nth-child(3n + 3)) {
			--sequence-share: 50%;
		}
		:where(.sequence__frame) :global(.sequence__image:where(:not(:only-child))) {
			max-width: max(46%, 100% - 10.5rem);
		}
		.sequence__words {
			gap: var(--so-space-md);
		}
		.sequence__time:where(.sequence--large-time *) {
			font-size: min(var(--so-text-h1-size), 10.5cqi);
		}
		.sequence__caption:where(.sequence--large-time *) {
			font-size: clamp(var(--so-text-small-size), 4.6cqi, var(--so-text-body-size));
		}
		.sequence__frame:where(.sequence--mobile-wide *, .sequence__frame--long) {
			flex-direction: column;
		}
		:where(.sequence--mobile-wide .sequence__frame, .sequence__frame--long) :global(.sequence__image) {
			width: 100%;
			max-width: none;
			aspect-ratio: 16 / 9;
		}
		:where(.sequence--mobile-wide .sequence__frame, .sequence__frame--long) .sequence__words {
			padding-inline: var(--so-container-gutter);
		}
		:where(.sequence--mobile-wide .sequence__frame, .sequence__frame--long) .sequence__time:where(.sequence--large-time *) {
			font-size: var(--so-text-h2-size);
		}
	}
</style>
