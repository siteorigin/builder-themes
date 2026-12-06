<!--
	A download link: a native <a download> that names the file, its format and its size before the
	click. A document-shaped tile carries the format in small capitals and sits level with the
	title, so a stack of rows reads as one list of files you can judge at a glance. Three
	treatments share the anchor: a row (stacks into a divided list inside a <ul>), a card with a
	description, and a filled button. Nothing here runs in the browser; the link works with no
	script.
-->
<script lang="ts" module>
	export type DownloadLinkVariant = 'row' | 'button' | 'card';
</script>

<script lang="ts">
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	type Passthrough = Omit<
		HTMLAnchorAttributes,
		'href' | 'title' | 'download' | 'children' | 'class' | 'target' | 'rel'
	>;

	interface Props extends Passthrough {
		/** File URL. Same-origin for the download attribute to take effect. */
		href: string;
		/** Human-readable name, such as "2026 product brochure". */
		title: string;
		/** Suggested saved filename for the download attribute. */
		filename?: string;
		/** Display format, such as "PDF". Shown in the tile and the meta line. */
		format?: string;
		/** Pre-formatted size, such as "2.4 MB". */
		size?: string;
		/** One line under the title (row and card; the button ignores it). */
		description?: string;
		/** row for lists, card for a featured file, button for a single primary action. */
		variant?: DownloadLinkVariant;
		/** Open the file in a new tab instead of downloading it, for previewable PDFs. */
		newTab?: boolean;
		/** The words that announce a new tab, shown in the meta line and read with the name. */
		newTabText?: string;
		/** Extra rel tokens; noopener and noreferrer are added for a new tab. */
		rel?: string;
		/** Extra classes for placement. */
		class?: string;
	}

	let {
		href,
		title,
		filename,
		format,
		size,
		description,
		variant = 'row',
		newTab = false,
		newTabText = 'Opens in new tab',
		rel,
		class: className,
		...rest
	}: Props = $props();

	const uid = $props.id();
	const descriptionId = `${uid}-description`;
	const metaId = `${uid}-meta`;

	const fmt = $derived(format?.trim() || undefined);
	const sz = $derived(size?.trim() || undefined);
	/** Only the parts that were supplied, so no empty separator is ever drawn or read. */
	const facts = $derived([fmt, sz].filter((part): part is string => Boolean(part)));
	const tabNote = $derived(newTabText.trim() || 'Opens in new tab');
	const spoken = $derived([...facts, ...(newTab ? [tabNote] : [])]);
	const hasMeta = $derived(spoken.length > 0);
	const showDescription = $derived(Boolean(description?.trim()) && variant !== 'button');
	/** Formats longer than four characters (XLSX fits, TAR.GZ does not) step down a size in the tile. */
	/** The trailing glyph is muted at rest and takes the accent while its link is hovered or focused. */
	const glyphTone =
		'text-(--_muted) transition-colors duration-150 ease-(--_ease) group-hover:text-(--_accent) group-focus-visible:text-(--_accent) motion-reduce:transition-none';
	const longFormat = $derived((fmt?.length ?? 0) > 4);
	/* A consumer's aria-label or aria-labelledby replaces the content as the name, so the format,
	   size and new-tab note are carried into whichever one they set. Their own aria-describedby
	   is kept beside the description. */
	const ariaLabel = $derived(
		hasMeta && rest['aria-label']
			? `${rest['aria-label']}, ${spoken.join(', ')}`
			: rest['aria-label']
	);
	const ariaLabelledby = $derived(
		hasMeta && rest['aria-labelledby']
			? `${rest['aria-labelledby']} ${metaId}`
			: rest['aria-labelledby']
	);
	const ariaDescribedby = $derived(
		[showDescription && descriptionId, rest['aria-describedby']].filter(Boolean).join(' ') ||
			undefined
	);
	const relValue = $derived.by(() => {
		const tokens = (rel ?? '').split(/\s+/).filter(Boolean);
		if (newTab) tokens.push('noopener', 'noreferrer');
		return tokens.length ? [...new Set(tokens)].join(' ') : undefined;
	});
</script>

<a
	{...rest}
	{href}
	download={newTab ? undefined : (filename ?? '')}
	target={newTab ? '_blank' : undefined}
	rel={relValue}
	aria-label={ariaLabel}
	aria-labelledby={ariaLabelledby}
	aria-describedby={ariaDescribedby}
	data-variant={variant}
	class={[
		'download-link group relative max-w-full cursor-pointer text-start no-underline select-none',
		'transition-[background-color,box-shadow,scale] duration-150 ease-(--_ease) active:scale-(--_press) active:duration-[80ms] motion-reduce:transition-[background-color,box-shadow] motion-reduce:active:scale-100',
		'outline-(--_accent) focus-visible:outline-2',
		variant === 'row' &&
			'download-link--row flex w-full items-start gap-3 rounded-lg p-3 text-(--_ink) -outline-offset-2 hover:bg-(--_fill-hover) active:bg-(--_fill-active)',
		variant === 'card' &&
			'download-link--card flex h-full w-full flex-col rounded-xl bg-(--_surface) p-5 text-(--_ink) shadow-(--_edge) outline-offset-2 hover:shadow-(--_edge-hover)',
		variant === 'button' &&
			'download-link--button inline-flex min-h-10 items-start gap-2 rounded-lg bg-(--_accent) px-4 py-2 text-(--_on-accent) shadow-(--_raised) outline-offset-2 hover:bg-(--_accent-hover) pointer-coarse:min-h-11',
		className
	]}
>
	{#if variant === 'button'}
		<!-- One line-tall box, so the glyph stays level with the first line of a wrapped label. -->
		<span class="grid h-6 w-4 shrink-0 place-items-center" aria-hidden="true">
			{@render glyph('size-4')}
		</span>
		<span class="flex min-w-0 flex-wrap items-baseline gap-x-2">
			<span class="min-w-0 text-[15px] leading-6 font-medium text-pretty break-words">{title}</span
			>{#if hasMeta}<span
					class="min-w-0 text-[13px] leading-6 font-normal text-pretty break-words text-(--_on-accent) tabular-nums"
					aria-hidden="true">{@render metaLine()}</span
				>{/if}
		</span>
		{@render spokenMeta()}
	{:else if variant === 'card'}
		{@render tile()}
		<span
			class="mt-4 block text-base leading-6 font-semibold tracking-[-0.011em] text-pretty break-words rtl:tracking-normal"
			>{title}</span
		>{@render spokenMeta()}
		{#if showDescription}
			<span
				id={descriptionId}
				class="mt-1 block text-sm leading-5 text-pretty text-(--_muted)"
				aria-hidden="true">{description}</span
			>
		{/if}
		<!-- mt-auto pins the meta line to the foot, so cards in one grid row share it. -->
		<span class="mt-auto flex items-center justify-between gap-3 pt-4">
			<span class="min-w-0 text-[13px] leading-5 text-(--_muted) tabular-nums" aria-hidden="true"
				>{@render metaLine()}</span
			>
			<span class={['grid size-5 shrink-0 place-items-center', glyphTone]} aria-hidden="true">
				{@render glyph('size-5')}
			</span>
		</span>
	{:else}
		{@render tile()}
		<!-- Tile, title and glyph share a top edge, so however far the title wraps, the marks stay
		     level with its first line. With a meta line the text fills the tile's 44 px exactly. -->
		<span class="flex min-w-0 flex-1 flex-col">
			<span
				class="block text-base leading-6 font-semibold tracking-[-0.011em] text-pretty break-words rtl:tracking-normal"
				>{title}</span
			>{@render spokenMeta()}
			{#if hasMeta}
				<span class="block text-[13px] leading-5 text-(--_muted) tabular-nums" aria-hidden="true"
					>{@render metaLine()}</span
				>
			{/if}
			{#if showDescription}
				<span
					id={descriptionId}
					class="mt-1 block text-sm leading-5 text-pretty text-(--_muted)"
					aria-hidden="true">{description}</span
				>
			{/if}
		</span>
		<span class={['grid h-6 w-5 shrink-0 place-items-center', glyphTone]} aria-hidden="true">
			{@render glyph('size-5')}
		</span>
	{/if}
</a>

<!-- The visible meta line is hidden from assistive technology, because a middle dot is read
     aloud as "dot". This copy joins the facts with commas inside the link's name instead:
     "2026 product brochure, PDF, 2.4 MB". -->
{#snippet spokenMeta()}{#if hasMeta}<span id={metaId} class="sr-only"
			>{`, ${spoken.join(', ')}`}</span
		>{/if}{/snippet}

<!-- Each part is isolated, so in right-to-left text "1.3 ميغابايت" stays one unit and the parts
     keep their order instead of reshuffling around the Latin format name. -->
{#snippet metaLine()}{#each spoken as part, i (i)}{#if i > 0}<span class="mx-1">·</span>{/if}<bdi
			>{part}</bdi
		>{/each}{/snippet}

<!-- The tile is decorative: the format is already in the name. Without a format it shows text
     lines instead of a blank page. -->
{#snippet tile()}
	<span class="relative block h-11 w-8 shrink-0 text-(--_tile-edge)" aria-hidden="true">
		<svg class="block size-full" viewBox="0 0 32 44" fill="none">
			<path
				d="M4 .5h16.8L31.5 11.2V40a3.5 3.5 0 0 1-3.5 3.5H4A3.5 3.5 0 0 1 .5 40V4A3.5 3.5 0 0 1 4 .5Z"
				fill="var(--_surface)"
				stroke="currentColor"
			/>
			<path d="M20.5.5V8a3.5 3.5 0 0 0 3.5 3.5h7.5" stroke="currentColor" />
			{#if !fmt}
				<path d="M7 20.5h18M7 25.5h18M7 30.5h11" stroke="currentColor" stroke-linecap="round" />
			{/if}
		</svg>
		{#if fmt}
			<span
				class={[
					'download-link__format absolute inset-x-0 bottom-2 text-center font-mono leading-none font-semibold text-(--_accent) uppercase',
					longFormat ? 'text-[7px]' : 'text-[9px]'
				]}>{fmt}</span
			>
		{/if}
	</span>
{/snippet}

<!-- A tray arrow for a download, an out-of-page arrow for a new tab. The download arrow drops
     2 px on hover; the new-tab arrow stays still, as it points out of the page, not along it. -->
{#snippet glyph(box: string)}
	{#if newTab}
		<svg class={['block', box]} viewBox="0 0 20 20" fill="none">
			<path
				d="M8 4.75H5.75a1 1 0 0 0-1 1v8.5a1 1 0 0 0 1 1h8.5a1 1 0 0 0 1-1V12M11.25 4.75h4v4M15 5l-5.5 5.5"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	{:else}
		<svg
			class={[
				'block transition-transform duration-150 ease-(--_ease) motion-safe:group-hover:translate-y-0.5 motion-reduce:transition-none',
				box
			]}
			viewBox="0 0 20 20"
			fill="none"
		>
			<path
				d="M10 3.75v9M6.25 9.25 10 13l3.75-3.75M4.25 16.25h11.5"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	{/if}
{/snippet}

<style>
	/* Public tokens: set --download-link-* on the link or any ancestor to retone it. */
	.download-link {
		--_accent: var(--download-link-accent, #18181b);
		--_on-accent: var(--download-link-on-accent, #ffffff);
		--_ink: var(--download-link-ink, #18181b);
		--_muted: var(--download-link-muted, #52525b);
		--_hairline: var(--download-link-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--download-link-surface, #ffffff);

		/* Formulas, read by the utilities in the markup. Every tint is mixed from a token, so a
		   retoned accent or a dark page carries through without editing a class. */
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_press: 0.99;
		--_fill-hover: color-mix(in oklab, var(--_ink) 4%, transparent);
		--_fill-active: color-mix(in oklab, var(--_ink) 7%, transparent);
		--_tile-edge: color-mix(in oklab, var(--_ink) 24%, transparent);
		--_accent-hover: color-mix(in oklab, var(--_accent) 88%, var(--_on-accent));
		--_edge: 0 0 0 1px var(--_hairline), 0 1px 2px rgb(0 0 0 / 0.04);
		--_edge-hover:
			0 0 0 1px color-mix(in oklab, var(--_ink) 18%, transparent), 0 1px 2px rgb(0 0 0 / 0.06);
		--_raised: inset 0 1px 0 rgb(255 255 255 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08);
	}

	/* A row is a column of a list: scaling it would shift its tile and title off the shared edge,
	   so its press is a deeper fill instead. A button is a smaller object, so it takes the
	   standard 0.98. */
	.download-link--row {
		--_press: 1;
	}

	.download-link--button {
		--_press: 0.98;
	}

	/* Rows inside a <ul> draw a hairline between them, inset to the content edge. The line
	   steps aside next to a hovered or focused row, so the fill never butts against it. */
	:global(li + li) > .download-link--row::before {
		content: '';
		position: absolute;
		inset-inline: 12px;
		top: 0;
		border-top: 1px solid var(--_hairline);
		transition: border-color 150ms var(--_ease);
	}
	:global(li + li) > .download-link--row:focus-visible::before,
	:global(li:has(> .download-link--row:focus-visible) + li) > .download-link--row::before {
		border-top-color: transparent;
	}
	@media (hover: hover) {
		:global(li + li) > .download-link--row:hover::before,
		:global(li:has(> .download-link--row:hover) + li) > .download-link--row::before {
			border-top-color: transparent;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(li + li) > .download-link--row::before {
			transition: none;
		}
	}
</style>
