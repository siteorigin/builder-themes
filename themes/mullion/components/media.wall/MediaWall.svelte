<script>
	/**
	 * Work on a wall: one picture hung at its true size over a piece of furniture of a known width. Everything on the wall
	 * is measured in one unit, --cm, which the section's own width sets: a desktop shows about 165 cm of wall, a phone
	 * about 110, and a work too large for that brings more of the wall into view, the furniture with it. A work without
	 * its sizes hangs at a middling one and the note on the size stays away. Under the wall, the label on its own paper: the name at the
	 * start, what a gallery label says, a line each, and the link at the end of the row, one above the other on a phone.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'The name of the work',
		headingLevel = 'h2',
		facts = [],
		image = undefined,
		width = 0,
		height = 0,
		furniture = undefined,
		furnitureWidth = 140,
		scaleNote = '',
		linkLabel = '',
		link = { type: 'none', target: '' },
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_eager,
		so_editing,
		class: className = ''
	} = $props();

	const measured = $derived(Number(width) > 0 && Number(height) > 0);
	// The picture's own shape, for a work with no sizes yet: its longer side is taken as 48 cm.
	const own = $derived(Number(image?.width) > 0 && Number(image?.height) > 0 ? Number(image.width) / Number(image.height) : 1);
	const wide = $derived(measured ? Number(width) : own >= 1 ? 48 : 48 * own);
	const high = $derived(measured ? Number(height) : own >= 1 ? 48 / own : 48);
	const lines = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.value)));
	const hung = $derived(has(image) || so_editing === true);
</script>

<section class={['wall', 'so-section', `wall--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
	{#if hung}
		<div class={['wall__room', so_o?.wall]} style:--wall-work-width={wide} style:--wall-work-height={high} style:--wall-furniture={Number(furnitureWidth) || 140}>
			<div class={['wall__work', so_o?.work]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 768px) {Math.min(70, Math.ceil(wide / 1.6))}vw, {Math.min(90, Math.ceil(wide))}vw" class="wall__picture" />
			</div>
			{#if has(furniture)}<div class="wall__furniture"><SoImage image={furniture} eager={so_eager} sizes="(min-width: 768px) 85vw, 130vw" class="wall__piece" /></div>{/if}
		</div>
	{/if}
	<div class={['wall__paper', so_o?.labelBand]}><div class={['wall__label', so_o?.container]}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['wall__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if has(lines) || has(linkLabel) || has(scaleNote)}
			<div class={['wall__details', so_o?.details]}>
				{#if has(lines)}
					<dl class="wall__facts">
						{#each facts as fact (fact.id)}
							{#if has(fact.value)}
								<div>
									<dt class="so-visually-hidden">{fact.label}</dt>
									<dd data-so-text={so_text?.('facts.value', fact.id)} class={['wall__caption', so_o?.caption, so_oi?.[fact.id]?.caption]}>{fact.value}</dd>
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
				{#if has(linkLabel)}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['wall__action', so_o?.action]}>{linkLabel}</SoLink>{/if}
				{#if has(scaleNote) && measured && hung && has(furniture)}<p data-so-text={so_text?.('scaleNote')} class={['wall__note', so_o?.note]}>{scaleNote}</p>{/if}
			</div>
		{/if}
	</div></div>
</section>

<style>
	.wall {
		container-type: inline-size;
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.wall:where(.wall--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.wall:where(.wall--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The wall. --wall-across and --wall-up are how many centimetres of it are in view. */
	.wall__room {
		--wall-scale: 100;
		--wall-across: max(112, var(--wall-work-width) + 16);
		--wall-up: max(88, var(--wall-work-height) + 34);
		--cm: calc(min(100cqi, 100rem) / var(--wall-across) * var(--wall-scale) / 100);
		/* The look's own mount would change a measured work's size, so it goes: the paper round the print is drawn here. */
		--so-space-mount: 0px;
		position: relative;
		display: grid;
		justify-items: center;
		height: calc(var(--wall-up) * var(--cm));
		overflow: clip;
	}
	.wall__work {
		position: relative;
		z-index: 1;
		box-sizing: content-box;
		width: calc(var(--wall-work-width) * var(--cm));
		height: calc(var(--wall-work-height) * var(--cm));
		margin-block-start: calc(max(5, 33 - var(--wall-work-height) / 2) * var(--cm));
		padding: calc(2 * var(--cm));
		background: var(--so-color-mat, var(--so-color-surface));
		box-shadow: var(--so-shadow-md);
	}
	:where(.wall__work) :global(.wall__picture) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* The furniture stands on the lower edge of what is in view, its middle under the work's. */
	.wall__furniture {
		position: absolute;
		inset-block-end: 0;
		inset-inline-start: 50%;
		width: calc(var(--wall-furniture) * var(--cm));
		margin-inline-start: calc(var(--wall-furniture) * var(--cm) / -2);
	}
	:where(.wall__furniture) :global(.wall__piece) {
		display: block;
		width: 100%;
		height: auto;
		background: none;
	}

	/* The wall ends where the label's paper begins, and the line between them is where the furniture is cut. */
	.wall__paper {
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		border-block-start: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.wall--tone-inverse) .wall__paper {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
		background: none;
		color: inherit;
	}
	.wall__label {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-md);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.wall__heading {
		max-width: 14em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.wall__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		row-gap: var(--so-space-xs);
		max-width: 100%;
	}
	.wall__facts {
		margin: 0;
	}
	.wall__caption {
		max-width: 28em;
		margin: 0;
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.wall__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	@media (min-width: 768px) {
		.wall__room {
			--wall-across: max(164, var(--wall-work-width) + 24);
		}
		.wall__label {
			flex-direction: row;
			justify-content: space-between;
			column-gap: var(--so-space-2xl);
		}
		.wall__heading {
			flex: 1 1 0;
		}
		.wall__details {
			flex: 0 1 auto;
			width: 24em;
			padding-block-start: 0.5em;
		}
	}
</style>
