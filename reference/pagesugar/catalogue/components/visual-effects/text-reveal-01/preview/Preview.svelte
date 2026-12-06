<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/**
	 * The component takes its type from the page it sits in. This wrapper plays that page: a hero
	 * or section frame whose heading styles the component inherits, plus a replay control, because
	 * a reveal that runs once is otherwise gone before anyone has looked at it.
	 */
	const scale = $derived(
		fixture.id === 'typewriter' ? 'mono' : fixture.props.as === 'h1' ? 'display' : 'title'
	);
	const dir = $derived(fixture.id === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(fixture.id === 'cjk' ? 'ja' : fixture.id === 'rtl' ? 'he' : undefined);
	const replayable = $derived(fixture.props.animate !== false);
	// startOnView only shows itself when the heading begins below the fold.
	const offscreen = $derived(fixture.props.startOnView === true);

	let run = $state(0);
</script>

<div class="stage" data-scale={scale} {dir} {lang}>
	{#if offscreen}
		<p class="scroll-cue" lang="en">Scroll down. The heading waits until it is in view.</p>
	{/if}
	{#key run}
		<Subject {...fixture.props} />
	{/key}
	{#if replayable}
		<button type="button" class="replay" lang="en" onclick={() => (run += 1)}>
			<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
				<path
					d="M2.75 8a5.25 5.25 0 1 0 1.54-3.71M2.75 2.75v2.5h2.5"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
			Replay
		</button>
	{/if}
</div>

<style>
	/* Scoped CSS so the frame does not depend on the preview stylesheet scanning this file. */
	.stage {
		box-sizing: border-box;
		max-width: 72rem;
		margin: 0 auto;
		padding: 4rem 1rem;
		color: #09090b;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	.stage > :global([data-text-reveal]) {
		margin: 0;
		overflow-wrap: break-word;
		text-wrap: balance;
	}

	.stage[data-scale='display'] > :global([data-text-reveal]) {
		max-width: 20ch;
		font-size: clamp(3rem, 2.25rem + 3.2vw, 4.5rem);
		font-weight: 600;
		line-height: 1.05;
		letter-spacing: -0.03em;
	}

	.stage[data-scale='title'] > :global([data-text-reveal]) {
		max-width: 28ch;
		font-size: clamp(1.875rem, 1.5rem + 1.5vw, 2.25rem);
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.02em;
	}

	.stage[data-scale='mono'] > :global([data-text-reveal]) {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-size: 1.125rem;
		line-height: 1.5;
		color: #52525b;
	}

	/* Japanese is set without Latin display tracking, with room between dense rows, and wraps at
	   phrase boundaries where the browser supports it. */
	.stage:lang(ja) > :global([data-text-reveal]) {
		letter-spacing: 0;
		line-height: 1.2;
		word-break: auto-phrase;
	}

	.scroll-cue {
		margin: 0 0 60rem;
		font-size: 0.8125rem;
		color: #52525b;
	}

	.replay {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-block-size: 2.75rem;
		margin-top: 2rem;
		margin-inline-start: -0.5rem;
		border-radius: 0.5rem;
		padding: 0 0.5rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: #52525b;
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}

	.replay:hover {
		color: #09090b;
	}

	.replay:active {
		transform: translateY(1px);
	}

	.replay:focus-visible {
		outline: 2px solid #09090b;
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.replay {
			display: none;
		}
	}
</style>
