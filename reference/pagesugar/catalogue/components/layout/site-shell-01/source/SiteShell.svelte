<!--
	The outer frame of a page: skip link, optional announcement banner, header, main and
	footer in a column at least one viewport tall, so a short page still ends on its footer.
	The shell draws no navigation. The header, banner and footer are the consumer's snippets.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** Page content, rendered inside the main landmark. */
		children: Snippet;
		/** Site header, rendered inside the shell's header element. */
		header?: Snippet;
		/** Site footer, rendered inside the shell's footer element. */
		footer?: Snippet;
		/** Announcement bar above the header. It scrolls away; only the header sticks. */
		banner?: Snippet;
		/** Accessible name of the banner region. */
		bannerLabel?: string;
		/** Keeps the header at the top while the page scrolls and clears it from anchor jumps. */
		stickyHeader?: boolean;
		/** Id of the main element and target of the skip link. */
		mainId?: string;
		/** Text of the skip link. */
		skipLabel?: string;
		/**
		 * Wrap the header and footer snippets in header and footer elements. Set false when the
		 * snippets render their own, so the page keeps one banner and one contentinfo landmark.
		 */
		landmarks?: boolean;
	}

	let {
		children,
		header,
		footer,
		banner,
		bannerLabel = 'Announcement',
		stickyHeader = false,
		mainId = 'main',
		skipLabel = 'Skip to content',
		landmarks = true
	}: Props = $props();

	let headerElement = $state<HTMLElement>();
	let mainElement = $state<HTMLElement>();

	const sticky = $derived(stickyHeader && !!header);
	/* Blank strings would leave an unnamed link, an unnamed region or a skip link to nowhere. */
	const targetId = $derived(mainId.trim() || 'main');
	const skipText = $derived(skipLabel.trim() || 'Skip to content');
	const regionLabel = $derived(bannerLabel.trim() || 'Announcement');

	/*
	 * The document's scroll padding (see the html rule below) starts from an estimate that holds
	 * without JavaScript. Once the page is running, the header's real height replaces it and
	 * follows every resize, such as navigation that wraps onto a second row.
	 */
	$effect(() => {
		if (!sticky || !headerElement) return;
		const root = document.documentElement;
		const target = headerElement;
		const measure = () => {
			const height = Math.ceil(target.getBoundingClientRect().height);
			root.style.setProperty('--_site-shell-header', `${height}px`);
		};
		// Measured now as well, so a fragment jump right after mount already clears the header.
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(target, { box: 'border-box' });
		return () => {
			observer.disconnect();
			root.style.removeProperty('--_site-shell-header');
		};
	});

	/*
	 * The link's own fragment navigation moves focus to main without JavaScript. Focusing it here
	 * as well keeps the skip working under routers that cancel in-page link clicks.
	 */
	function skip() {
		mainElement?.focus();
	}
</script>

<div
	class="site-shell flex min-h-(--_min-height) flex-col bg-(--_surface) text-(--_ink) print:min-h-0"
	data-sticky-header={sticky ? '' : undefined}
>
	<!--
		First focusable element on the page. It waits above the viewport and slides in on focus,
		as the one floating surface in the shell: popover elevation, accent focus ring. The
		transparent border becomes its outline in forced-colours mode, where shadows disappear.
	-->
	<a
		href="#{encodeURIComponent(targetId)}"
		onclick={skip}
		class="fixed start-3 top-3 z-50 inline-flex min-h-11 max-w-[calc(100%-1.5rem)] -translate-y-[calc(100%+3rem)] items-center rounded-lg border border-transparent bg-(--_surface) px-4 py-3 text-sm leading-5 font-medium break-words text-(--_ink) shadow-(--_shadow-popover) transition-transform duration-150 ease-[cubic-bezier(.4,0,1,1)] focus:translate-y-0 focus:duration-200 focus:ease-[cubic-bezier(.16,1,.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) motion-reduce:transition-none print:hidden"
	>
		{skipText}
	</a>

	{#if banner}
		<section aria-label={regionLabel} class="print:hidden">
			{@render banner()}
		</section>
	{/if}

	{#if header}
		<svelte:element
			this={landmarks ? 'header' : 'div'}
			bind:this={headerElement}
			class={[sticky && 'site-shell__sticky sticky top-0 z-40 bg-(--_surface) print:static']}
		>
			{@render header()}
		</svelte:element>
	{/if}

	<!-- tabindex -1 lets the skip link move focus here; main is never a tab stop itself. -->
	<main bind:this={mainElement} id={targetId} tabindex="-1" class="grow outline-none">
		{@render children()}
	</main>

	{#if footer}
		<svelte:element this={landmarks ? 'footer' : 'div'} class="text-(--_muted)">
			{@render footer()}
		</svelte:element>
	{/if}
</div>

<style>
	/* Public tokens: set --site-shell-* on the shell or any ancestor to retone it. */
	.site-shell {
		--_surface: var(--site-shell-surface, #ffffff);
		--_ink: var(--site-shell-ink, #18181b);
		--_muted: var(--site-shell-muted, #52525b);
		--_hairline: var(--site-shell-hairline, rgb(0 0 0 / 0.08));
		--_accent: var(--site-shell-accent, #18181b);
		--_min-height: var(--site-shell-min-height, 100dvh);

		/* Formula, read by the skip link's shadow-(--_shadow-popover): hairline plus popover lift. */
		--_shadow-popover:
			0 0 0 1px var(--_hairline), 0 4px 6px -1px rgb(0 0 0 / 0.07),
			0 10px 15px -3px rgb(0 0 0 / 0.05);
	}

	/*
	 * With a sticky header, anchor jumps, the skip link and keyboard focus scroll their target
	 * clear of it. Scroll padding belongs to the scrolling element, so this rule sits on html and
	 * applies only while a sticky shell is on the page. Set these two tokens on :root.
	 */
	:global(html:has(.site-shell[data-sticky-header])) {
		--_site-shell-estimate: var(--site-shell-header-height, 4rem);
		--_site-shell-gap: var(--site-shell-scroll-gap, 1rem);
		scroll-padding-top: calc(
			var(--_site-shell-header, var(--_site-shell-estimate)) + var(--_site-shell-gap)
		);
	}

	/*
	 * Once the page has scrolled, the stuck header lifts off the content with a faint shadow lit
	 * from above. Scroll-driven, so it needs no listener; browsers without scroll timelines keep
	 * the header flat, and the header's own bottom edge still marks it.
	 */
	@supports (animation-timeline: scroll()) {
		.site-shell__sticky {
			animation: site-shell-lift linear both;
			animation-timeline: scroll(root block);
			animation-range: 0 2rem;
		}
	}

	@keyframes site-shell-lift {
		from {
			box-shadow:
				0 1px 2px rgb(0 0 0 / 0),
				0 8px 24px -12px rgb(0 0 0 / 0);
		}
		to {
			box-shadow:
				0 1px 2px rgb(0 0 0 / 0.04),
				0 8px 24px -12px rgb(0 0 0 / 0.12);
		}
	}
</style>
