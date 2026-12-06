<script lang="ts" module>
	export interface FooterLink {
		label: string;
		href: string;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The organisation's name as text, or your own logo snippet (give its image a text alternative). */
		brand: string | Snippet;
		/** Where the brand links, usually the home page. Omitted, the brand is not a link. */
		brandHref?: string;
		/** Complete copyright text, year included. The component never reads the clock. */
		copyright: string;
		/** A handful of main destinations; four to six read best. */
		links?: FooterLink[];
		/** Policy destinations such as Privacy and Terms, set in the small print. */
		legalLinks?: FooterLink[];
		/** Brand at the start and links at the end, or everything centred and stacked. */
		layout?: 'inline' | 'centered';
		/** Accessible name of the navigation holding `links`. */
		navLabel?: string;
		/** Accessible name of the navigation holding `legalLinks`. */
		legalLabel?: string;
	}

	let {
		brand,
		brandHref,
		copyright,
		links = [],
		legalLinks = [],
		layout = 'inline',
		navLabel = 'Footer',
		legalLabel = 'Legal'
	}: Props = $props();

	const centered = $derived(layout === 'centered');
	/* With nothing to divide, the copyright joins the brand's row and the small-print tier goes. */
	const bare = $derived(links.length === 0 && legalLinks.length === 0);

	/*
	 * One link style for both navs: muted at rest, ink on hover. A 28 by 24 px minimum on a fine
	 * pointer, its row level with the brand's; on a coarse pointer every link is at least 44 by 44 px.
	 */
	const linkClass = $derived([
		'inline-flex max-w-full min-h-11 min-w-11 items-center rounded-sm text-(--_muted) transition-colors duration-150 ease-[cubic-bezier(.2,0,0,1)] hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) pointer-fine:min-h-7 pointer-fine:min-w-6',
		centered && 'justify-center'
	]);
</script>

{#snippet anchor(link: FooterLink)}
	<a href={link.href} class={linkClass}>
		<span class="min-w-0 [overflow-wrap:anywhere]">{link.label}</span>
	</a>
{/snippet}

{#snippet brandBlock()}
	{#if brandHref}
		<a
			href={brandHref}
			class="inline-flex min-h-11 max-w-full min-w-11 items-center rounded-sm text-(--_ink) transition-colors duration-150 ease-[cubic-bezier(.2,0,0,1)] hover:text-(--_muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) pointer-fine:min-h-7"
		>
			{@render brandMark()}
		</a>
	{:else}
		<div class="flex min-h-7 max-w-full items-center text-(--_ink)">
			{@render brandMark()}
		</div>
	{/if}
{/snippet}

{#snippet brandMark()}
	{#if typeof brand === 'string'}
		<span
			class="min-w-0 text-lg leading-7 font-semibold tracking-[-0.015em] text-balance [overflow-wrap:anywhere] rtl:tracking-normal"
		>
			{brand}
		</span>
	{:else}
		{@render brand()}
	{/if}
{/snippet}

{#snippet copyrightLine()}
	<p class="max-w-[30em] min-w-0 text-balance [overflow-wrap:anywhere] tabular-nums">
		{copyright}
	</p>
{/snippet}

{#snippet legalNav()}
	<nav aria-label={legalLabel} class="min-w-0">
		<ul role="list" class={['flex flex-wrap gap-x-6', centered && 'justify-center']}>
			{#each legalLinks as link, index (index)}
				<li class="min-w-0">{@render anchor(link)}</li>
			{/each}
		</ul>
	</nav>
{/snippet}

<footer
	class="footer-minimal border-t border-(--_hairline) bg-(--_surface) px-4 py-12 text-start sm:px-6 sm:py-16 lg:px-8"
>
	<div class="mx-auto max-w-6xl">
		{#if centered}
			<div class="flex flex-col items-center gap-6 text-center">
				{@render brandBlock()}
				{#if links.length}
					<nav aria-label={navLabel} class="max-w-full min-w-0">
						<ul role="list" class="flex flex-wrap justify-center gap-x-6 text-sm leading-5">
							{#each links as link, index (index)}
								<li class="min-w-0">{@render anchor(link)}</li>
							{/each}
						</ul>
					</nav>
				{/if}
				{#if bare}
					<div class="text-[0.8125rem] leading-5 text-(--_muted)">
						{@render copyrightLine()}
					</div>
				{/if}
			</div>
			{#if !bare}
				<div
					class="mt-8 flex flex-col items-center gap-3 border-t border-(--_hairline) pt-8 text-center text-[0.8125rem] leading-5 text-(--_muted)"
				>
					{#if legalLinks.length}{@render legalNav()}{/if}
					{@render copyrightLine()}
				</div>
			{/if}
		{:else}
			<!-- Brand and destinations share a 28 px first row, so their first lines sit level. -->
			<div class="flex flex-col items-start gap-6 md:flex-row md:justify-between md:gap-8">
				<div class="max-w-full min-w-0 md:max-w-sm md:shrink-0">
					{@render brandBlock()}
				</div>
				{#if bare}
					<div class="text-[0.8125rem] leading-5 text-(--_muted) md:leading-7">
						{@render copyrightLine()}
					</div>
				{:else if links.length}
					<nav aria-label={navLabel} class="w-full min-w-0 md:w-auto md:flex-1">
						<ul
							role="list"
							class="grid grid-cols-2 gap-x-6 text-sm leading-5 sm:flex sm:flex-wrap md:justify-end"
						>
							{#each links as link, index (index)}
								<li class="min-w-0">{@render anchor(link)}</li>
							{/each}
						</ul>
					</nav>
				{/if}
			</div>
			{#if !bare}
				<!-- The small print repeats the row's two edges: copyright under the brand, policies under the links. -->
				<div
					class="mt-8 flex flex-col items-start gap-3 border-t border-(--_hairline) pt-8 text-[0.8125rem] leading-5 text-(--_muted) md:flex-row md:items-baseline md:justify-between md:gap-8"
				>
					{@render copyrightLine()}
					{#if legalLinks.length}{@render legalNav()}{/if}
				</div>
			{/if}
		{/if}
	</div>
</footer>

<style>
	/* Public tokens: set --footer-minimal-* on this footer or any ancestor to retone it. */
	.footer-minimal {
		--_accent: var(--footer-minimal-accent, #18181b);
		--_on-accent: var(--footer-minimal-on-accent, #ffffff);
		--_ink: var(--footer-minimal-ink, #18181b);
		--_muted: var(--footer-minimal-muted, #52525b);
		--_hairline: var(--footer-minimal-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--footer-minimal-surface, transparent);
	}

	/*
	 * Selected text takes the accent pair, so a copied company name reads in the brand's colours.
	 * CSS, because it styles every element the footer renders rather than one.
	 */
	.footer-minimal ::selection {
		background-color: var(--_accent);
		color: var(--_on-accent);
	}
</style>
