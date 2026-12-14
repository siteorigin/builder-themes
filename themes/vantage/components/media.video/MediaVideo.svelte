<script>
	/**
	 * Video, plain: an eyebrow, a heading and supporting copy, then one video in the site's runtime player. It keeps the
	 * contract and carries no design: redesign it in the theme's own language.
	 *
	 * The player shows a YouTube or Vimeo video's Play button, naming the video and its host over the poster, and loads
	 * the host's player only when a visitor presses it; a video file plays in the browser's own player, with controls or
	 * as a muted loop (`playback`). An empty or unsupported address shows no player.
	 */
	import { has } from '../runtime/util.js';
	import VideoPlayer from '../runtime/VideoPlayer.svelte';
	import { parseVideoUrl } from '../runtime/video.js';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		title = '',
		url = '',
		poster = { src: null, alt: '' },
		playback = 'controls',
		inset = false,
		align = 'center',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Follow the player's own test. Keep a place to finish the settings in Edit.
	const source = $derived(parseVideoUrl(url));
	const shown = $derived(Boolean(so_editing || so_text || source));
	// A file has no host to name it. Use the visible text when its title is blank.
	const playerTitle = $derived(source?.provider === 'file' && !has(title) ? heading : title);
</script>

{#if shown}
	<section
		class={[
			'video', 'so-section',
			`video--tone-${variant_tone}`,
			`video--layout-${variant_layout}`,
			`video--align-${align}`,
			inset && 'video--inset',
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['video__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['video__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['video__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['video__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['video__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<div class={['video__media', so_o?.media]}>
				<VideoPlayer {url} title={playerTitle} {poster} {playback} class={['video__player', so_o?.player]} />
			</div>
		</div>
	</section>
{/if}

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.video--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.video--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.video--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.video__inner) {
		--video-split: 4;
	}
	@media (min-width: 768px) {
		:where(.video--layout-split .video__inner, .video--layout-media-first .video__inner) {
			display: flex;
		}
		:where(.video__inner > .video__intro) {
			flex: var(--video-split) 1 0;
			min-width: 0;
		}
		:where(.video__inner > .video__media) {
			flex: calc(12 - var(--video-split)) 1 0;
			min-width: 0;
		}
		:where(.video--layout-media-first .video__intro) {
			order: 1;
		}
	}
</style>
