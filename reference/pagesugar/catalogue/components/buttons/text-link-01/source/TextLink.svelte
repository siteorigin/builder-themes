<!--
	A text link: a native <a> that takes its size and weight from the text around it. The underline
	is drawn rather than left to the browser: a tinted hairline set clear of the descenders that
	turns full strength and doubles on hover, and focus is a ring and a tinted fill cloned onto
	every line the link wraps across. The same anchor covers inline prose links, quiet footer and
	navigation lists, the current page, an action link with an arrow (optionally stretched over its
	card) and an external link that says in text when it opens a new tab.
-->
<script lang="ts" module>
	export type TextLinkTone = 'accent' | 'inherit' | 'muted';
	export type TextLinkUnderline = 'always' | 'hover';
	export type TextLinkIcon = 'arrow' | 'back' | 'chevron' | 'external';
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLAnchorAttributes,
		'href' | 'children' | 'class' | 'rel' | 'target' | 'aria-current'
	>;

	interface Props extends Passthrough {
		/** Destination. Always rendered, so the link is a real link before any script runs. */
		href: string;
		/** The link text. Name the destination: "Read the guest access guide", not "Learn more". */
		children: Snippet;
		/** accent for links in copy, muted for quiet footer and navigation lists, inherit to match the text. */
		tone?: TextLinkTone;
		/** always in running text (WCAG 1.4.1). hover only for standalone lists outside a sentence. */
		underline?: TextLinkUnderline;
		/** Marks the current page: aria-current="page", ink colour and weight 500 (and a solid underline in prose). */
		current?: boolean;
		/** A built-in decorative icon, or a snippet holding your own inline SVG. */
		icon?: TextLinkIcon | Snippet;
		/** Which side of the text the icon sits on. back defaults to start, everything else to end. */
		iconPosition?: 'start' | 'end';
		/** Open in a new tab: sets target="_blank", adds noopener and noreferrer, and says so in text. */
		newTab?: boolean;
		/** The text that announces a new tab. */
		newTabText?: string;
		/** Show newTabText on screen, small and muted after the link text. false keeps it for screen readers only. */
		showNewTabText?: boolean;
		/** Stretch the click area over the nearest positioned ancestor, such as a card. */
		stretched?: boolean;
		/** Extra rel tokens; noopener and noreferrer are always added for a new tab. */
		rel?: string;
		/** Passed through. target="_blank" is treated as newTab, so it is announced and made safe. */
		target?: string;
		/** Extra classes for placement. */
		class?: string;
	}

	let {
		href,
		children,
		tone = 'accent',
		underline = 'always',
		current = false,
		icon,
		iconPosition,
		newTab = false,
		newTabText = '(opens in new tab)',
		showNewTabText = true,
		stretched = false,
		rel,
		target,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const noteId = `${uid}-new-tab`;
	/* Target keywords are case-insensitive, so "_BLANK" opens a new tab too. */
	const opensNewTab = $derived(newTab || target?.toLowerCase() === '_blank');
	const relValue = $derived.by(() => {
		const tokens = (rel ?? '').split(/\s+/).filter(Boolean);
		if (opensNewTab) tokens.push('noopener', 'noreferrer');
		return tokens.length ? [...new Set(tokens)].join(' ') : undefined;
	});
	const side = $derived(iconPosition ?? (icon === 'back' ? 'start' : 'end'));
	/** A link outside a sentence (underline on hover) gets a 44 px hit area on touch screens. */
	const standalone = $derived(underline === 'hover' && !stretched);
	const visibleNote = $derived(opensNewTab && showNewTabText);
	/** A trailing icon and the visible note travel as one unbreakable group with the last word. */
	const trailing = $derived((icon && side === 'end') || visibleNote);
	/* A consumer's aria-label or aria-labelledby replaces the text as the name, so the new-tab
	   announcement is carried into whichever one they set. */
	const ariaLabel = $derived(
		opensNewTab && rest['aria-label'] ? `${rest['aria-label']} ${newTabText}` : rest['aria-label']
	);
	const ariaLabelledby = $derived(
		opensNewTab && rest['aria-labelledby']
			? `${rest['aria-labelledby']} ${noteId}`
			: rest['aria-labelledby']
	);
</script>

<a
	{...rest}
	{href}
	target={opensNewTab ? '_blank' : target}
	rel={relValue}
	aria-label={ariaLabel}
	aria-labelledby={ariaLabelledby}
	aria-current={current ? 'page' : undefined}
	data-tone={tone}
	class={[
		'text-link group -mx-0.5 rounded-[3px] box-decoration-clone px-0.5 py-px',
		'underline underline-offset-[0.2em]',
		'transition-[color,background-color] duration-150 ease-(--_ease) motion-reduce:transition-none',
		'hover:decoration-current hover:decoration-(length:--_thick)',
		'focus-visible:bg-(--_focus-fill) focus-visible:decoration-transparent focus-visible:shadow-(--_ring) focus-visible:outline-2 focus-visible:outline-transparent',
		'decoration-(length:--_thin)',
		underline === 'hover'
			? 'decoration-transparent'
			: current
				? 'decoration-current'
				: 'decoration-(--_line)',
		current
			? 'font-medium text-(--_ink)'
			: tone === 'accent'
				? 'text-(--_accent) visited:text-(--_visited) hover:text-(--_accent-hover)'
				: tone === 'muted'
					? 'text-(--_muted) hover:text-(--_ink) focus-visible:text-(--_ink)'
					: '',
		stretched && 'text-link--stretched',
		standalone && 'text-link--standalone',
		className
	]}
	>{#if icon && side === 'start'}{@render glyph(
			icon
		)}{@render joiner()}{/if}{@render children()}{#if trailing}<span class="whitespace-nowrap"
			>{@render joiner()}{#if icon && side === 'end'}{@render glyph(
					icon
				)}{/if}{#if visibleNote}<span
					class="ms-1 inline-block text-[0.8125em] font-normal text-(--_muted)"
					aria-hidden="true">{newTabText}</span
				>{/if}</span
		>{/if}{#if opensNewTab}<span id={noteId} class="sr-only">{` ${newTabText}`}</span>{/if}</a
>

<!-- The icon and the visible new-tab note are joined to the neighbouring word with a word joiner
     (U+2060), and a trailing pair sits in one nowrap group, so a wrapped label never leaves either
     alone on a line. Joiners, icons and the
     visible note are hidden; the text and the screen-reader note name the link. -->
{#snippet joiner()}<span aria-hidden="true">&#8288;</span>{/snippet}

{#snippet glyph(kind: TextLinkIcon | Snippet)}
	<span
		class={[
			'text-link__icon inline-block',
			kind === 'external'
				? 'size-[0.75em] align-baseline'
				: kind === 'chevron'
					? 'h-[1em] w-[0.75em] align-[-0.14em]'
					: 'size-[1em] align-[-0.14em]',
			side === 'start' ? 'me-1' : 'ms-1',
			kind !== 'external' &&
				'transition-transform duration-150 ease-(--_ease) motion-safe:group-hover:translate-x-(--_nudge) motion-safe:group-focus-visible:translate-x-(--_nudge) motion-reduce:transition-none',
			kind === 'back' && 'text-link__icon--back'
		]}
		aria-hidden="true"
	>
		{#if typeof kind === 'function'}
			{@render kind()}
		{:else if kind === 'external'}
			<!-- Cropped to the stroke, so the mark sits on the cap height and punctuation follows it. -->
			<svg class="block size-full" viewBox="3.5 3.5 9 9" fill="none">
				<path
					d="M6 4.75h5.25V10M11 5 4.75 11.25"
					stroke="currentColor"
					stroke-width="1.125"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		{:else if kind === 'chevron'}
			<svg class="block h-full w-[0.75em] rtl:-scale-x-100" viewBox="2.5 0 12 16" fill="none">
				<path
					d="m6.5 4 4 4-4 4"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		{:else}
			<svg
				class={[
					'block size-full',
					kind === 'back' ? '-scale-x-100 rtl:scale-x-100' : 'rtl:-scale-x-100'
				]}
				viewBox="0 0 16 16"
				fill="none"
			>
				<path
					d="M3 8h9.5M9 4.5 12.5 8 9 11.5"
					stroke="currentColor"
					stroke-width="1.5"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		{/if}
	</span>
{/snippet}

<style>
	/* Public tokens: set --text-link-* on the link or any ancestor to retone it. */
	.text-link {
		--_accent: var(--text-link-accent, #18181b);
		--_ink: var(--text-link-ink, #18181b);
		--_muted: var(--text-link-muted, #52525b);
		--_visited: var(--text-link-visited, #52525b);
		--_card-radius: var(--text-link-card-radius, 12px);

		/* Formulas, read by the utilities in the markup. The rest underline is the link's own
		   colour at 45%, so it follows every tone, the visited colour and a retoned accent. */
		--_line: color-mix(in oklab, currentColor 45%, transparent);
		--_thin: max(1px, 0.0625em);
		--_thick: max(2px, 0.125em);
		--_accent-hover: color-mix(in oklab, var(--_accent) 80%, var(--_ink));
		--_focus-fill: color-mix(in oklab, var(--_accent) 8%, transparent);
		--_ring: 0 0 0 2px var(--_accent);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
	}

	/* The arrow nudges 2 px the way it points, which flips with the reading direction. The
	   external mark stays still: it points out of the page, not along the line. */
	.text-link__icon {
		--_nudge: 2px;
	}
	.text-link__icon:dir(rtl),
	.text-link__icon--back {
		--_nudge: -2px;
	}
	.text-link__icon--back:dir(rtl) {
		--_nudge: 2px;
	}

	/* A consumer's icon snippet fills the same 1em box as the built-in ones. */
	@layer components {
		.text-link__icon :global(:where(svg)) {
			display: block;
			width: 100%;
			height: 100%;
		}
	}

	/* Stretched: an overlay covers the nearest positioned ancestor, so the whole card is the link,
	   and focus moves from the text to a ring around the card. Unlayered, so it beats the focus
	   utilities on the text. */
	.text-link--stretched::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		border-radius: var(--_card-radius);
	}
	.text-link--stretched:focus-visible {
		background-color: transparent;
		box-shadow: none;
	}
	/* Inset, so the ring follows the card's own corners and is never clipped by its parent. */
	.text-link--stretched:focus-visible::after {
		outline: 2px solid var(--_accent);
		outline-offset: -2px;
	}

	/* A link standing on its own row is at least 44 px tall to a finger; the box is invisible and
	   never moves the layout. Links inside a sentence keep WCAG 2.5.8's inline exception. */
	@media (pointer: coarse) {
		.text-link--standalone {
			position: relative;
		}
		.text-link--standalone::before {
			content: '';
			position: absolute;
			inset-inline: 0;
			top: 50%;
			height: max(100%, 44px);
			translate: 0 -50%;
		}
	}
</style>
