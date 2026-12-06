<!--
	Announcement bar: one short site-wide message in a thin band above the site header, with an
	optional badge, link and dismiss control. The message is set as a single sentence (badge,
	text, then the link with its arrow joined to the last word), centred on the page by a spacer
	that mirrors the dismiss control, so the line centres on the band and not on what is left.
-->
<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { cubicIn } from 'svelte/easing';

	interface AnnouncementLink {
		label: string;
		href: string;
	}

	interface Props {
		/** Stable message id, used as the dismissal key. Change it to show a new announcement. */
		id: string;
		/** The announcement text. Keep it to one sentence. */
		message: string;
		/** Optional link set after the message. */
		link?: AnnouncementLink;
		/** Short label in a pill before the message, such as "New". */
		badge?: string;
		/** Badge or icon markup before the message; replaces `badge` when both are given. */
		leading?: Snippet;
		/** Shows the dismiss button. */
		dismissible?: boolean;
		/** ISO timestamp after which the bar is not rendered. */
		expiresAt?: string;
		/** Request time from the server for the expiry check; omitted, expiry is checked after hydration. */
		now?: string;
		/** Called after dismissal with the message id, for example to set a cookie. */
		onDismiss?: (id: string) => void;
		/** Where the sentence sits from the sm breakpoint up; below it the text always starts at the edge. */
		align?: 'center' | 'start';
		/** Accessible name of the region. */
		label?: string;
		/** Accessible name of the dismiss button. */
		dismissLabel?: string;
	}

	let {
		id,
		message,
		link,
		badge,
		leading,
		dismissible = true,
		expiresAt,
		now,
		onDismiss,
		align = 'center',
		label = 'Announcement',
		dismissLabel = 'Dismiss announcement'
	}: Props = $props();

	const uid = $props.id();
	const domId = `${uid}-announcement`;
	const guardId = `${domId}-guard`;
	const storageKey = $derived(`announcement-bar:dismissed:${id}`);

	let root = $state<HTMLElement>();
	let dismissed = $state(false);
	/** Set after hydration when no server time was supplied. */
	let clientNow = $state<number>();
	/** Collapse length; zero until a person dismisses, so hydration never animates the bar away. */
	let outDuration = $state(0);

	const expired = $derived.by(() => {
		const end = expiresAt ? Date.parse(expiresAt) : NaN;
		if (Number.isNaN(end)) return false;
		const serverNow = now ? Date.parse(now) : NaN;
		const at = Number.isNaN(serverNow) ? clientNow : serverNow;
		return at !== undefined && at >= end;
	});

	const centred = $derived(align === 'center');
	/*
	 * A sentence too long for one line at the measure below is set as a short paragraph: still
	 * centred on the band as a block, but its lines start on one edge so the eye finds each one.
	 */
	const long = $derived(message.length + (link?.label.length ?? 0) > 110);

	/*
	 * The last word of the message carries the separator dot, so when the link wraps the dot
	 * ends the line like punctuation instead of leading the next one.
	 */
	const words = $derived.by(() => {
		const text = message.trimEnd();
		const at = text.lastIndexOf(' ');
		return at < 0
			? { head: '', last: text }
			: { head: text.slice(0, at + 1), last: text.slice(at + 1) };
	});

	/*
	 * Runs as the server HTML is parsed, before the bar's own markup arrives, so a bar dismissed
	 * on an earlier visit never paints on reload. It adds a style rule hiding this bar; hydration
	 * then removes the bar and the rule. A Content Security Policy without 'unsafe-inline' blocks
	 * it, and the bar hides after hydration instead; gate rendering on a cookie set in onDismiss
	 * to avoid that.
	 */
	const guard = $derived(
		dismissible
			? `<script>try{if(localStorage.getItem(${json(storageKey)})){var s=document.createElement('style');s.id=${json(guardId)};s.textContent='[id='+${json(JSON.stringify(domId))}+']{display:none!important}';document.head.appendChild(s)}}catch(e){}</` +
					`script>`
			: ''
	);
	function json(value: string) {
		return JSON.stringify(value).replace(/</g, '\\u003c');
	}

	onMount(() => {
		document.getElementById(guardId)?.remove();
		if (!now || Number.isNaN(Date.parse(now))) clientNow = Date.now();
	});

	// Reconciles with storage on hydration and whenever the id changes, so a new id shows again.
	$effect(() => {
		const key = storageKey;
		outDuration = 0;
		if (!dismissible) {
			dismissed = false;
			return;
		}
		try {
			dismissed = Boolean(localStorage.getItem(key));
		} catch {
			// Storage blocked (private mode, disabled cookies): the bar simply shows.
			dismissed = false;
		}
	});

	const FOCUSABLE =
		'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';

	/**
	 * Moves focus to the first element after the bar that actually takes it, else the nearest one
	 * before it, so focus is not dropped to the body when the bar is removed.
	 */
	function moveFocusFrom(bar: HTMLElement) {
		const all = [...document.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
			(el) =>
				!bar.contains(el) &&
				!el.matches(':disabled') &&
				!el.closest('[inert]') &&
				el.getClientRects().length > 0
		);
		const after = all.filter(
			(el) => bar.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING
		);
		const before = all
			.filter((el) => bar.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)
			.reverse();
		for (const el of [...after, ...before]) {
			el.focus();
			if (document.activeElement === el) return;
		}
	}

	function dismiss() {
		if (root) moveFocusFrom(root);
		try {
			localStorage.setItem(storageKey, '1');
		} catch {
			// Storage blocked: the bar hides for this page view only.
		}
		outDuration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160;
		dismissed = true;
		onDismiss?.(id);
	}

	/** Height and opacity collapse on the exit curve; zero length under reduced motion. */
	function collapse(node: HTMLElement, { duration }: { duration: number }) {
		const height = node.offsetHeight;
		return {
			duration,
			easing: cubicIn,
			css: (t: number) => `height:${t * height}px;opacity:${t};overflow:hidden`
		};
	}
</script>

{#if !dismissed && !expired}
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- a fixed script built from JSON-escaped strings -->
	{@html guard}
	<section
		bind:this={root}
		id={domId}
		aria-label={label}
		class="announcement-bar border-b border-(--_hairline) bg-(--_surface) text-(--_ink)"
		out:collapse={{ duration: outDuration }}
	>
		<div
			class={[
				'mx-auto grid max-w-7xl items-start px-4 sm:px-6 lg:px-8',
				!dismissible && 'grid-cols-1',
				dismissible && !centred && 'grid-cols-[minmax(0,1fr)_2.75rem]',
				dismissible &&
					centred &&
					'grid-cols-[minmax(0,1fr)_2.75rem] sm:grid-cols-[2.75rem_minmax(0,1fr)_2.75rem]'
			]}
		>
			{#if dismissible && centred}
				<!-- Mirrors the dismiss button so the sentence centres on the band. -->
				<span class="hidden sm:block" aria-hidden="true"></span>
			{/if}
			<p
				class={[
					'announcement-bar__text py-3 text-sm leading-5 break-words',
					long ? 'max-w-[36em] text-pretty' : 'max-w-4xl',
					centred && 'sm:mx-auto',
					centred && !long ? 'text-pretty sm:text-center sm:text-balance' : 'text-pretty'
				]}
			>
				{#if leading}
					<span class="me-1 inline-flex h-5 items-center align-top">{@render leading()}</span>
				{:else if badge}
					<span
						class="me-1 inline-flex h-5 items-center rounded-full bg-(--_accent) px-2 align-top text-xs font-medium text-(--_on-accent)"
						>{badge}</span
					>
				{/if}
				<span
					>{words.head}<span class="whitespace-nowrap"
						>{words.last}{#if link}<span
								class={['ms-2 me-2 hidden text-(--_muted)', !long && 'sm:inline']}
								aria-hidden="true">·</span
							>{/if}</span
					></span
				>{#if link}<wbr /><a
						href={link.href}
						class={[
							"group/link relative mt-2 block w-fit rounded-sm font-medium text-(--_accent) decoration-1 underline-offset-4 transition-[color] duration-150 ease-(--_ease) after:absolute after:inset-x-0 after:-inset-y-3 after:content-[''] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) focus-visible:outline-solid",
							!long && 'sm:mt-0 sm:inline sm:after:hidden'
						]}
						><span>{link.label}</span>&#8288;<svg
							class="ms-1 inline-block size-3.5 align-[-0.125em] transition-transform duration-150 ease-(--_ease) motion-safe:group-hover/link:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100 rtl:motion-safe:group-hover/link:-translate-x-0.5"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							stroke-linejoin="round"
							aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" /></svg
						></a
					>
				{/if}
			</p>
			{#if dismissible}
				<button
					type="button"
					class="group/dismiss -me-3 flex size-11 items-center justify-center rounded-lg text-(--_muted) outline-none"
					aria-label={dismissLabel}
					onclick={dismiss}
				>
					<span
						class="flex size-7 items-center justify-center rounded-md transition-[background-color,color,scale] duration-150 ease-(--_ease) group-hover/dismiss:bg-(--_press) group-hover/dismiss:text-(--_ink) group-focus-visible/dismiss:text-(--_ink) group-focus-visible/dismiss:outline-2 group-focus-visible/dismiss:outline-offset-2 group-focus-visible/dismiss:outline-(--_accent) group-focus-visible/dismiss:outline-solid group-active/dismiss:scale-[.94] group-active/dismiss:duration-75 motion-reduce:group-active/dismiss:scale-100"
					>
						<svg
							class="size-4"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
							aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg
						>
					</span>
				</button>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* Public tokens: set --announcement-bar-* on this bar or any ancestor to retone it. */
	.announcement-bar {
		--_surface: var(--announcement-bar-surface, #09090b);
		--_ink: var(--announcement-bar-ink, #fafafa);
		--_muted: var(--announcement-bar-muted, #a1a1aa);
		--_accent: var(--announcement-bar-accent, #fafafa);
		--_on-accent: var(--announcement-bar-on-accent, #09090b);
		--_hairline: var(--announcement-bar-hairline, rgb(255 255 255 / 0.1));
		/* Hover fill of the dismiss control, mixed from the ink so every palette gets one. */
		--_press: color-mix(in oklab, var(--_ink) 14%, transparent);
		/* The state-change curve shared by the link, its arrow and the dismiss control. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/* Japanese breaks at phrase boundaries rather than mid-word. */
	.announcement-bar__text:lang(ja) {
		word-break: auto-phrase;
	}
</style>
