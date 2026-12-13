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

	const pictured = $derived(so_editing === true || has(image));
	/** A shape's width for its height: "9:16" is 0.5625. */
	const shape = (ratio) => {
		const [wide, high] = String(ratio ?? '1:1').split(':').map(Number);
		return wide > 0 && high > 0 ? wide / high : 1;
	};
	/** The crops repeat the picture, so only the whole of it is described. */
	const crop = $derived(image ? { ...image, alt: '' } : image);
</script>

<section class={['frames', 'so-section', `frames--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['frames__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['frames__intro', so_o?.intro]}>
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['frames__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['frames__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if pictured}
			<div class={['frames__shot', so_o?.shot]}>
				<div class="frames__wide">
					<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1200px, 100vw" class="frames__picture" />
					{#if has(wideLabel)}<span data-so-text={so_text?.('wideLabel')} class="frames__label">{wideLabel}</span>{/if}
				</div>
				{#each frames ?? [] as frame (frame.id)}
					<div class="frames__frame" style:--frames-ratio={shape(frame.ratio)}>
						<SoImage image={crop} sizes="(min-width: 768px) 1px, 60vw" class="frames__crop" />
						{#if has(frame.label)}<span data-so-text={so_text?.('frames.label', frame.id)} class={['frames__label', so_o?.label, so_oi?.[frame.id]?.label]}>{frame.label}</span>{/if}
					</div>
				{/each}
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
		overflow-wrap: break-word;
	}
	.frames__lead {
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	/* A phone: the whole picture, then each crop, all one height, their widths in proportion. */
	.frames__shot {
		--frames-subject: 50;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
		direction: ltr;
	}
	.frames__wide {
		position: relative;
		flex: 0 0 100%;
		aspect-ratio: 16 / 9;
	}
	.frames__frame {
		/* The crop's width as a share of the 16:9 picture, where its left edge falls, and that as an object position. */
		--frames-share: calc(var(--frames-ratio) * 900 / 16);
		--frames-left: clamp(0, var(--frames-subject) - var(--frames-share) / 2, 100 - var(--frames-share));
		position: relative;
		flex: var(--frames-ratio) 1 0;
		min-inline-size: 0;
		aspect-ratio: var(--frames-ratio);
	}
	:where(.frames__shot) :global(.frames__picture),
	:where(.frames__shot) :global(.frames__crop) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}
	:where(.frames__frame) :global(.frames__crop) {
		object-position: calc(var(--frames-left) / (100 - var(--frames-share)) * 100%) 50%;
	}
	.frames__label {
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: 0;
		padding: 0.4em 0.7em;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: 1.2;
		font-variant-numeric: tabular-nums;
	}

	@media (min-width: 768px) {
		.frames__shot {
			position: relative;
			display: block;
			overflow: hidden;
		}
		/* The guide: two fine lines the height of the picture, and everything outside them a little darker. */
		.frames__frame {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--frames-left) * 1%);
			box-sizing: border-box;
			inline-size: calc(var(--frames-share) * 1%);
			aspect-ratio: auto;
			border-inline: 2px solid white;
			box-shadow: 0 0 0 100vmax color-mix(in srgb, black 30%, transparent);
		}
		:where(.frames__frame) :global(.frames__crop) {
			display: none;
		}
		/* Above the shade the frames cast. */
		.frames__label {
			z-index: 1;
		}
	}
</style>
