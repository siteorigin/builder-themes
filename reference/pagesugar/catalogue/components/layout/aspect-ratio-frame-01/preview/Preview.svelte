<script lang="ts">
	import type { Component } from 'svelte';

	type Media =
		| { type: 'image'; src: string; alt: string }
		| { type: 'video'; src: string; poster: string; label: string }
		| { type: 'iframe'; title: string };

	interface Frame {
		ratio?: string;
		fit?: string;
		rounded?: boolean;
		caption?: string;
		placeholderLabel?: string;
		media?: Media;
	}

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { props: Record<string, unknown> };
	}

	let { component: AspectFrame, fixture }: Props = $props();

	const sceneProps = $derived(
		fixture.props as Frame & { scene?: string; dir?: 'ltr' | 'rtl'; lang?: string }
	);
	const frames = $derived((fixture.props.frames as Frame[] | undefined) ?? [sceneProps]);
	const scene = $derived(sceneProps.scene ?? 'figure');

	/*
	 * The preview allows no third-party frames, so the iframe fixture draws its own map inside a
	 * srcdoc document. A real page would point the iframe at its map provider instead.
	 */
	const mapDocument = `<!doctype html><html><head><style>html,body{margin:0;height:100%;background:#eef0ea;font:500 13px/1.3 system-ui,sans-serif;color:#18181b}svg{display:block;width:100%;height:100%}</style></head><body><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1600" height="900" fill="#eef0ea"/><path d="M0 610 L1600 470" stroke="#ffffff" stroke-width="44"/><path d="M520 0 L700 900" stroke="#ffffff" stroke-width="34"/><path d="M1080 0 L1180 900" stroke="#ffffff" stroke-width="26"/><path d="M0 230 L1600 300" stroke="#ffffff" stroke-width="22"/><rect x="760" y="80" width="420" height="300" rx="24" fill="#d5e3cf"/><rect x="860" y="150" width="200" height="120" rx="12" fill="#b9d6dc" stroke="#9cc3cb" stroke-width="3"/><g fill="#e4e4e7"><rect x="120" y="300" width="300" height="200" rx="8"/><rect x="120" y="660" width="320" height="180" rx="8"/><rect x="780" y="560" width="260" height="260" rx="8"/><rect x="1240" y="560" width="300" height="260" rx="8"/><rect x="1240" y="40" width="300" height="170" rx="8"/></g><path d="M300 820 C 420 700, 520 640, 640 600 S 860 420, 940 270" fill="none" stroke="#18181b" stroke-width="6" stroke-dasharray="2 16" stroke-linecap="round"/><circle cx="300" cy="820" r="14" fill="#18181b"/><circle cx="960" cy="250" r="26" fill="#18181b"/><circle cx="960" cy="250" r="9" fill="#ffffff"/><g font-family="system-ui,sans-serif" font-size="30" font-weight="600" fill="#18181b"><text x="1000" y="190">Brook Street Lido</text></g><g font-family="system-ui,sans-serif" font-size="24" fill="#52525b"><text x="330" y="860">Station</text><text x="1000" y="226">Park entrance</text></g></svg></body></html>`;
</script>

{#snippet media(item: Media)}
	{#if item.type === 'image'}
		<img src={item.src} alt={item.alt} />
	{:else if item.type === 'video'}
		<video
			src={item.src}
			poster={item.poster}
			aria-label={item.label}
			controls
			muted
			playsinline
			preload="none"
		></video>
	{:else}
		<iframe title={item.title} srcdoc={mapDocument} sandbox="" loading="lazy"></iframe>
	{/if}
{/snippet}

{#snippet frame(item: Frame)}
	{#snippet children()}
		{#if item.media}{@render media(item.media)}{/if}
	{/snippet}
	<AspectFrame
		ratio={item.ratio}
		fit={item.fit}
		rounded={item.rounded}
		caption={item.caption}
		placeholderLabel={item.placeholderLabel}
		children={item.media ? children : undefined}
	/>
{/snippet}

<div class="scene scene--{scene}" dir={sceneProps.dir} lang={sceneProps.lang}>
	{#if scene === 'grid'}
		<ul class="scene__grid" role="list">
			{#each frames as item, index (index)}
				<li>{@render frame(item)}</li>
			{/each}
		</ul>
	{:else}
		<div class="scene__column">{@render frame(sceneProps)}</div>
	{/if}
</div>

<style>
	.scene {
		padding: 64px 16px;
	}
	.scene__column {
		margin-inline: auto;
		max-width: 48rem;
	}
	.scene--medium .scene__column {
		max-width: 28rem;
	}
	.scene--narrow .scene__column {
		max-width: 20rem;
	}
	.scene__grid {
		display: grid;
		gap: 40px 24px;
		align-items: start;
		margin: 0 auto;
		padding: 0;
		max-width: 72rem;
		list-style: none;
	}
	@media (min-width: 640px) {
		.scene {
			padding: 96px 24px;
		}
		.scene__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.scene {
			padding-inline: 32px;
		}
		.scene__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
