<script lang="ts" module>
	export interface LegalLink {
		label: string;
		href: string;
	}
</script>

<script lang="ts">
	interface Props {
		/** Policy destinations in display order. */
		links: LegalLink[];
		/** Accessible name of the navigation landmark. */
		label?: string;
		/** Supplied, a Cookie settings button renders and calls it; your consent tool opens its panel. */
		onOpenCookieSettings?: () => void;
		/** Text of the cookie settings button. */
		cookieSettingsLabel?: string;
		/** Complete copyright text, including the year. */
		copyright?: string;
		/** Where the row sits: copyright then links from the start, stacked in the centre, or copyright at the start and links at the end. */
		align?: 'start' | 'center' | 'between';
		/** The mark drawn between items. */
		separator?: 'dot' | 'bar';
		/** The current page's path; the link whose href matches it, ignoring a trailing slash, the query and the hash, is marked aria-current="page". */
		currentHref?: string;
	}

	let {
		links,
		label = 'Legal',
		onOpenCookieSettings,
		cookieSettingsLabel = 'Cookie settings',
		copyright,
		align = 'start',
		separator = 'dot',
		currentHref
	}: Props = $props();

	let list = $state<HTMLUListElement>();

	const trimmed = $derived(copyright?.trim() ?? '');
	const hasItems = $derived(links.length > 0 || Boolean(onOpenCookieSettings));

	/* Trailing slashes, query strings and hashes do not stop a match: /legal/privacy/ is /legal/privacy. */
	const normalise = (href: string) => href.split(/[?#]/)[0].replace(/(.)\/+$/, '$1');
	const isCurrent = (href: string) =>
		currentHref !== undefined && normalise(href) === normalise(currentHref);

	/*
	 * Each item carries its separator in its own leading padding, and the list is pulled back by
	 * that padding and clipped there, so the mark before the first item of every start-aligned
	 * line falls outside the row. Centred lines start mid-row, where no clip reaches: once
	 * JavaScript runs, the item that opens each line is marked and its separator hidden, and
	 * marked again whenever an item, the list or the loaded fonts change where lines break.
	 */
	$effect(() => {
		const ul = list;
		/* Read so the marks are redone once new or relabelled items reach the page. */
		void links.map((link) => link.label);
		void cookieSettingsLabel;
		void onOpenCookieSettings;
		if (!ul || typeof ResizeObserver === 'undefined') return;
		let live = true;
		const mark = () => {
			let top = Number.NaN;
			for (const item of ul.children as HTMLCollectionOf<HTMLElement>) {
				const starts = !(Math.abs(item.offsetTop - top) < 2);
				item.toggleAttribute('data-line-start', starts);
				top = item.offsetTop;
			}
		};
		const observer = new ResizeObserver(mark);
		observer.observe(ul);
		for (const item of ul.children) observer.observe(item);
		mark();
		document.fonts?.ready.then(() => live && mark());
		return () => {
			live = false;
			observer.disconnect();
		};
	});

	/* 24 px targets under a fine pointer and 44 px under a coarse one; the colour is set per state. */
	const itemClass =
		'inline-flex min-h-11 min-w-11 items-center gap-2 rounded-sm transition-colors duration-150 ease-[cubic-bezier(.2,0,0,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) pointer-fine:min-h-6 pointer-fine:min-w-6';
</script>

<div
	class={[
		'footer-legal-links flex min-w-0 flex-col gap-y-4 text-[0.8125rem] leading-5',
		align === 'center' && 'items-center text-center',
		align === 'start' && 'sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-8',
		align === 'between' &&
			'sm:flex-row sm:flex-wrap sm:items-baseline sm:justify-between sm:gap-x-8'
	]}
	data-separator={separator}
>
	{#if trimmed}
		<!-- Links first on a phone and in the centred stack; the copyright leads the line from sm. -->
		<p
			class={[
				'order-last flex min-h-6 min-w-0 items-center [overflow-wrap:anywhere] text-(--_muted) tabular-nums',
				align === 'center' ? 'text-balance' : 'text-pretty',
				align !== 'center' && 'sm:order-none sm:max-w-[30em] sm:pointer-coarse:min-h-11'
			]}
		>
			{trimmed}
		</p>
	{/if}

	{#if hasItems}
		<!--
			The list's pulled-back strip never adds scrollable width, even in a right-to-left block.
			The nav reaches 8 px past the row on both sides, so focus rings at either end sit inside
			its clip.
		-->
		<nav
			aria-label={label}
			class={['-mx-2 min-w-0 overflow-x-clip px-2', align === 'center' && 'max-w-full']}
		>
			<ul
				bind:this={list}
				role="list"
				class={[
					'footer-legal-links__list -ms-6 flex flex-wrap gap-y-2 pointer-coarse:gap-y-0',
					align === 'center' && 'justify-center'
				]}
			>
				{#each links as link, index (index)}
					<li class="footer-legal-links__item relative flex min-w-0 items-center ps-6">
						<a
							href={link.href}
							class={[
								itemClass,
								isCurrent(link.href)
									? 'font-medium text-(--_ink)'
									: 'text-(--_muted) hover:text-(--_ink)'
							]}
							aria-current={isCurrent(link.href) ? 'page' : undefined}
						>
							<span class="min-w-0 [overflow-wrap:anywhere]">{link.label}</span>
						</a>
					</li>
				{/each}
				{#if onOpenCookieSettings}
					<li class="footer-legal-links__item relative flex min-w-0 items-center ps-6">
						<!-- A button, not a link: it opens the consent tool's panel instead of navigating. -->
						<button
							type="button"
							class={[itemClass, 'cursor-pointer text-start text-(--_muted) hover:text-(--_ink)']}
							onclick={() => onOpenCookieSettings?.()}
						>
							<svg
								class="size-3.5 shrink-0"
								viewBox="0 0 16 16"
								fill="none"
								stroke="currentColor"
								stroke-width="1.75"
								stroke-linecap="round"
								aria-hidden="true"
							>
								<path d="M2.5 5h6M12.5 5h1M2.5 11h1M7.5 11h6" />
								<circle cx="10.5" cy="5" r="1.75" />
								<circle cx="5.5" cy="11" r="1.75" />
							</svg>
							<span class="min-w-0 [overflow-wrap:anywhere]">{cookieSettingsLabel}</span>
						</button>
					</li>
				{/if}
			</ul>
		</nav>
	{/if}
</div>

<style>
	/* Public tokens: set --footer-legal-links-* on this row or any ancestor to retone it. */
	.footer-legal-links {
		--_accent: var(--footer-legal-links-accent, #18181b);
		--_ink: var(--footer-legal-links-ink, #18181b);
		--_muted: var(--footer-legal-links-muted, #52525b);
		--_hairline: var(--footer-legal-links-hairline, rgb(0 0 0 / 0.24));
	}

	/*
	 * The list sits 24 px before the row's start edge; clipping 18 px of that hides the separator
	 * of every item that opens a start-aligned line, and leaves room for its focus ring. The clip
	 * reaches past the other three sides so rings there are never cut. CSS, because the inset is
	 * tied to the items' padding and separator position and flips with the direction.
	 */
	.footer-legal-links__list {
		clip-path: inset(-0.5rem -0.5rem -0.5rem 1.125rem);
	}
	.footer-legal-links__list:dir(rtl) {
		clip-path: inset(-0.5rem 1.125rem -0.5rem -0.5rem);
	}

	/* Separators are generated content, so assistive technology never reads them. */
	.footer-legal-links__item::before {
		content: '';
		position: absolute;
		inset-inline-start: calc(0.75rem - 1.5px);
		top: 50%;
		width: 3px;
		height: 3px;
		margin-top: -1.5px;
		border-radius: 9999px;
		background-color: var(--_hairline);
	}
	[data-separator='bar'] .footer-legal-links__item::before {
		inset-inline-start: calc(0.75rem - 0.5px);
		width: 1px;
		height: 0.75rem;
		margin-top: -0.375rem;
		border-radius: 0;
	}
	.footer-legal-links__item:first-child::before,
	.footer-legal-links__item:global([data-line-start])::before {
		visibility: hidden;
	}
</style>
