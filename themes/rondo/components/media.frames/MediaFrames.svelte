<script>
	/**
	 * One shot, several frames: a wide picture with the other shapes it will be cropped to ruled on it in fine lines, the way a
	 * camera's monitor marks them, the picture a little darker outside each. Every shape is cropped round the subject. On a
	 * phone the lines would be too close to read, so the wide picture is followed by the crops themselves, side by side at
	 * one height.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'One shot, three frames',
		headingLevel = 'h2',
		lead = 'Framed on the day for every screen it will be watched on.',
		image = null,
		wideLabel = 'Wide 16:9',
		frames,
		guideColor = 'var(--so-color-on-inverse)',
		variant_layout = 'guides',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const longLabels = $derived((frames ?? []).some((frame) => String(frame.label ?? '').length > 18));
	const pictured = $derived(so_editing === true || has(image));
	/** A shape's width for its height: "9:16" is 0.5625. */
	const shape = (ratio) => {
		const [wide, high] = String(ratio ?? '1:1').split(':').map(Number);
		return wide > 0 && high > 0 ? wide / high : 1;
	};
	/** The crops repeat the picture, so only the whole of it is described. */
	const crop = $derived(image ? { ...image, alt: '' } : image);
</script>

<section
	hidden={!pictured && !has(heading) && !has(lead)}
	class={['frames', 'so-section', `frames--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['frames__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['frames__intro', so_o?.intro]}>
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['frames__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['frames__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if pictured}
			<div class={['frames__shot', so_o?.shot]} style:--frames-guide={guideColor}>
				<div class={['frames__sheet', variant_layout === 'guides' && 'frames__sheet--guides', longLabels && 'frames__sheet--long']}>
					<div class="frames__wide">
						<div class="frames__screen">
							<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class="frames__picture" />
						</div>
						{#if has(wideLabel)}<span data-so-text={so_text?.('wideLabel')} class="frames__label">{wideLabel}</span>{/if}
					</div>
					{#each frames ?? [] as frame, i (frame.id)}
						<div class="frames__frame" style:--frames-ratio={shape(frame.ratio)} style:--frames-row={i + 2}>
							<div class="frames__window">
								<div class="frames__negative">
									<SoImage image={crop} sizes="(min-width: 1280px) 1200px, 100vw" class="frames__crop" />
								</div>
							</div>
							{#if has(frame.label)}
								<span data-so-text={so_text?.('frames.label', frame.id)} class={['frames__label', so_o?.label, so_oi?.[frame.id]?.label]}>{frame.label}</span>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.frames {
		padding-block: var(--so-space-xl) var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.frames:where(.frames--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.frames:where(.frames--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.frames__inner {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		inline-size: 100%;
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.frames__intro {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
	}
	.frames__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.frames__lead {
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	.frames__shot {
		--frames-subject: 50;
		--frames-height: 50;
		--frames-shade: 30;
		container-type: inline-size;
	}
	/* The physical left edge of a photograph stays put in either reading direction. */
	.frames__sheet {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-2xs);
		direction: ltr;
	}
	.frames__wide {
		position: relative;
		flex: 0 0 100%;
	}
	.frames__screen {
		aspect-ratio: 16 / 9;
	}
	.frames__frame {
		--frames-share: calc(var(--frames-ratio) * 900 / 16);
		--frames-left: clamp(0, var(--frames-subject) - var(--frames-share) / 2, 100 - var(--frames-share));
		position: relative;
		flex: var(--frames-ratio) 1 0;
		min-inline-size: 0;
	}
	.frames__frame:where(:nth-child(2):last-child) {
		max-inline-size: min(100%, var(--frames-ratio) * 40rem);
	}
	.frames__window {
		position: relative;
		aspect-ratio: var(--frames-ratio);
		overflow: clip;
	}
	/* Crop the very same 16:9 frame. A new object-fit on the original would change the
	   subject's height between proofs, especially if the source was a portrait. */
	.frames__negative {
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(-100% * var(--frames-left) / var(--frames-share));
		inline-size: calc(10000% / var(--frames-share));
	}
	:where(.frames__shot) :global(.frames__picture),
	:where(.frames__shot) :global(.frames__crop) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		object-position: 50% calc(var(--frames-height) * 1%);
	}
	.frames__label {
		unicode-bidi: plaintext;
		display: block;
		inline-size: fit-content;
		max-inline-size: 100%;
		padding: var(--so-space-2xs) var(--so-space-xs);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		overflow-wrap: anywhere;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}

	/* Long labels sit beside the proofs on small screens. All the cuts keep the same height. */
	@container (max-width: 32rem) {
		:where(.frames__sheet--long) .frames__frame {
			display: grid;
			grid-template-columns: calc(30cqi * var(--frames-ratio)) minmax(0, 1fr);
			align-items: start;
			gap: var(--so-space-xs);
			flex-basis: 100%;
			max-inline-size: none;
		}
	}

	/* A row per label keeps the tabs clear even when three guides share an edge.
	   The final track takes the rest of the photograph. */
	@container (min-width: 40rem) {
		.frames__sheet:where(.frames__sheet--guides) {
			position: relative;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto auto auto auto minmax(0, 1fr);
			gap: 0;
			overflow: clip;
			aspect-ratio: 16 / 9;
		}
		:where(.frames__sheet--guides) .frames__wide,
		:where(.frames__sheet--guides) .frames__frame {
			display: contents;
		}
		:where(.frames__sheet--guides) .frames__screen {
			position: absolute;
			inset: 0;
		}
		:where(.frames__sheet--guides) .frames__window {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--frames-left) * 1%);
			inline-size: calc(var(--frames-share) * 1%);
			aspect-ratio: auto;
			border-inline: var(--so-space-rule, 2px) solid var(--frames-guide);
			box-shadow: 0 0 0 100vmax color-mix(in srgb, black calc(var(--frames-shade) * 1%), transparent);
		}
		:where(.frames__sheet--guides) .frames__negative {
			display: none;
		}
		:where(.frames__sheet--guides) .frames__label {
			grid-column: 1;
			grid-row: var(--frames-row, 1);
			z-index: 1;
			margin-inline-start: calc(var(--frames-left, 0) * 1%);
			max-inline-size: calc(100% - var(--frames-left, 0) * 1%);
		}
	}
	.frames:where([hidden]) {
		display: none;
	}
</style>
