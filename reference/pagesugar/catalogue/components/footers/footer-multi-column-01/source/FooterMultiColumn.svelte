<script lang="ts" module>
	export interface FooterLink {
		label: string;
		href: string;
		/** Opens in a new tab and says so, visibly and to assistive technology. */
		external?: boolean;
	}

	export interface FooterColumn {
		heading: string;
		links: FooterLink[];
	}

	export interface FooterBrand {
		/** Organisation name, set beside the logo. */
		name: string;
		/** Where the name links, usually the home page. Omitted, the name is plain text. */
		href?: string;
		/** One or two sentences under the name. */
		tagline?: string;
	}

	export interface FooterContact {
		email?: string;
		/** Shown as written. The tel: link keeps the leading + and the digits before any extension. */
		phone?: string;
		/** The tel: destination, when the displayed number cannot be dialled as written. */
		phoneHref?: string;
		addressLines?: string[];
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		brand: FooterBrand;
		columns: FooterColumn[];
		copyright: string;
		logo?: Snippet;
		contact?: FooterContact;
		legalLinks?: FooterLink[];
		social?: Snippet;
		headingLevel?: 2 | 3 | 4;
		mobileBehaviour?: 'stack' | 'disclosure';
		brandPlacement?: 'start' | 'top';
		navLabel?: string;
		legalLabel?: string;
		newTabLabel?: string;
	}

	let {
		brand,
		columns,
		copyright,
		logo,
		contact,
		legalLinks = [],
		social,
		headingLevel = 2,
		mobileBehaviour = 'stack',
		brandPlacement = 'start',
		navLabel = 'Footer',
		legalLabel = 'Legal',
		newTabLabel = '(opens in new tab)'
	}: Props = $props();

	const uid = $props.id();
	const headingTag = $derived(`h${headingLevel}`);

	const groups = $derived(columns.filter((column) => column.links.length > 0));
	const addressLines = $derived((contact?.addressLines ?? []).filter((line) => line.trim()));
	const email = $derived(contact?.email?.trim() ?? '');
	const phone = $derived(contact?.phone?.trim() ?? '');
	const hasContact = $derived(Boolean(email || phone || addressLines.length));
	/* With no groups to sit beside, the brand spans the width and its contact moves to the end. */
	const beside = $derived(brandPlacement === 'start' && groups.length > 0);
	const disclosure = $derived(mobileBehaviour === 'disclosure');

	/*
	 * Complete static classes for each group count, so every track at lg holds a group. Above the
	 * columns, the brand's grid repeats their tracks and its contact takes the last one, so the
	 * contact starts on the same line as the last column below it.
	 */
	const lgCols: Record<number, string> = {
		1: 'lg:grid-cols-1',
		2: 'lg:grid-cols-2',
		3: 'lg:grid-cols-3',
		4: 'lg:grid-cols-4'
	};
	const topTracks: Record<number, [string, string]> = {
		2: ['lg:grid-cols-2', 'lg:col-span-1'],
		3: ['lg:grid-cols-3', 'lg:col-span-2'],
		4: ['lg:grid-cols-4', 'lg:col-span-3']
	};
	const columnsClass = $derived(lgCols[groups.length] ?? 'lg:grid-cols-5');
	const [topGrid, topSpan] = $derived(
		topTracks[groups.length] ??
			(groups.length > 4
				? ['lg:grid-cols-5', 'lg:col-span-4']
				: ['lg:grid-cols-3', 'lg:col-span-2'])
	);
	/* Below lg the groups pair up; an odd last group takes the whole row and splits its list in two. */
	const isWide = (index: number) => groups.length % 2 === 1 && index === groups.length - 1;

	/* Dial what precedes an extension ("ext. 12", "x12", ";", ","), keeping only + and digits. */
	const telHref = (value: string) => {
		const number = value.split(/[a-z;,]/i)[0].trim();
		return `tel:${number.startsWith('+') ? '+' : ''}${number.replace(/\D/g, '')}`;
	};

	/*
	 * The arrow travels with the label's last word, so a wrapped label never leaves it alone on a
	 * line. A last word too long to hold together is left free to break.
	 */
	const splitLabel = (label: string) => {
		const text = label.trim();
		const at = text.lastIndexOf(' ') + 1;
		return { head: text.slice(0, at), tail: text.slice(at) };
	};

	/* One link style for every list: muted at rest, ink on hover, a 44 px row on a coarse pointer. */
	const linkClass =
		'footer-multi-column__link inline-flex max-w-full min-h-11 min-w-11 items-center rounded-sm text-(--_muted) transition-colors duration-150 ease-[cubic-bezier(.2,0,0,1)] hover:text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) pointer-fine:min-h-0 pointer-fine:min-w-0';
</script>

{#snippet anchor(link: FooterLink)}
	<a
		href={link.href}
		class={linkClass}
		target={link.external ? '_blank' : undefined}
		rel={link.external ? 'noopener noreferrer' : undefined}
	>
		<span class="min-w-0 wrap-anywhere">
			{#if link.external}
				{@const { head, tail } = splitLabel(link.label)}
				{head}<span class={tail.length <= 24 ? 'whitespace-nowrap' : undefined}
					>{tail}<svg
						class="ms-0.5 inline size-3.5 align-[-0.125em] rtl:-scale-x-100"
						viewBox="0 0 16 16"
						fill="none"
						stroke="currentColor"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"><path d="M4.5 11.5l7-7M6 4.5h5.5V10" /></svg
					></span
				><span class="sr-only">&nbsp;{newTabLabel}</span>
			{:else}
				{link.label}
			{/if}
		</span>
	</a>
{/snippet}

{#snippet list(column: FooterColumn, labelId: string, wide = false)}
	<ul
		role="list"
		aria-labelledby={labelId}
		class={[
			'grid text-sm leading-5 pointer-fine:gap-y-3',
			wide && 'grid-cols-2 gap-x-8 lg:grid-cols-1'
		]}
	>
		{#each column.links as link, index (index)}
			<li class="min-w-0">{@render anchor(link)}</li>
		{/each}
	</ul>
{/snippet}

<footer
	class="footer-multi-column border-t border-(--_hairline) bg-(--_surface) px-4 pt-16 pb-8 text-start sm:px-6 sm:pt-24 lg:px-8 lg:pt-32"
>
	<div class="mx-auto max-w-6xl">
		<div class={['grid gap-x-8 gap-y-12', beside && 'lg:grid-cols-3']}>
			<!-- The brand hangs from the same rule as the columns, so every group starts on one line. -->
			<div
				class={[
					'min-w-0 border-t border-(--_rule) pt-4',
					!beside && ['lg:grid lg:gap-x-8', topGrid]
				]}
			>
				<div class={['min-w-0', !beside && topSpan]}>
					{#if brand.href}
						<a
							href={brand.href}
							class="inline-flex min-h-11 max-w-full items-center gap-2 rounded-sm text-lg leading-[1.3] font-semibold tracking-[-0.015em] text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) rtl:tracking-normal pointer-fine:min-h-0"
						>
							{#if logo}{@render logo()}{/if}
							<span class="min-w-0 wrap-anywhere">{brand.name}</span>
						</a>
					{:else}
						<p
							class="flex items-center gap-2 text-lg leading-[1.3] font-semibold tracking-[-0.015em] text-(--_ink) rtl:tracking-normal"
						>
							{#if logo}{@render logo()}{/if}
							<span class="min-w-0 wrap-anywhere">{brand.name}</span>
						</p>
					{/if}
					{#if brand.tagline}
						<p class="mt-4 max-w-sm text-base leading-6 text-pretty wrap-anywhere text-(--_muted)">
							{brand.tagline}
						</p>
					{/if}
				</div>
				{#if hasContact || social}
					<div class={['min-w-0', beside ? 'mt-8' : 'mt-8 lg:mt-0']}>
						{#if hasContact}
							<address class="grid text-sm leading-5 text-(--_muted) not-italic">
								{#if addressLines.length}
									<span class="block pb-3">
										{#each addressLines as line, index (index)}
											<span class="block wrap-anywhere">{line}</span>
										{/each}
									</span>
								{/if}
								{#if email}
									<span class="block min-w-0">
										<a href="mailto:{email}" class={linkClass}>
											<span dir="ltr" class="min-w-0 wrap-anywhere">{email}</span>
										</a>
									</span>
								{/if}
								{#if phone}
									<span class="block min-w-0 pointer-fine:pt-3">
										<a
											href={contact?.phoneHref?.trim() || telHref(phone)}
											class={[linkClass, 'tabular-nums']}
										>
											<span dir="ltr" class="min-w-0 wrap-anywhere">{phone}</span>
										</a>
									</span>
								{/if}
							</address>
						{/if}
						{#if social}
							<div class={hasContact ? 'mt-8' : undefined}>{@render social()}</div>
						{/if}
					</div>
				{/if}
			</div>

			{#if groups.length}
				<nav aria-label={navLabel} class={['min-w-0', beside && 'lg:col-span-2']}>
					<div
						class={[
							'grid-cols-2 items-start gap-x-8 gap-y-12',
							columnsClass,
							disclosure ? 'hidden sm:grid' : 'grid'
						]}
					>
						{#each groups as column, index (index)}
							<div
								class={[
									'min-w-0 border-t border-(--_rule) pt-4',
									isWide(index) && 'col-span-2 lg:col-span-1'
								]}
							>
								<svelte:element
									this={headingTag}
									id="{uid}-heading-{index}"
									class="text-sm leading-5 font-semibold text-balance wrap-anywhere text-(--_ink)"
								>
									{column.heading}
								</svelte:element>
								<div class="mt-4 pointer-coarse:mt-0">
									{@render list(column, `${uid}-heading-${index}`, isWide(index))}
								</div>
							</div>
						{/each}
					</div>

					{#if disclosure}
						<!-- Below sm each group folds into a native disclosure, so it opens without JavaScript. -->
						<div class="border-t border-(--_rule) sm:hidden">
							{#each groups as column, index (index)}
								<!-- A real heading for each group, read before its disclosure; the summary shows the same text. -->
								<svelte:element this={headingTag} id="{uid}-fold-{index}" class="sr-only">
									{column.heading}
								</svelte:element>
								<details class="group border-b border-(--_hairline) last:border-b-0">
									<summary
										class="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 rounded-sm text-sm leading-5 font-semibold text-(--_ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent) [&::-webkit-details-marker]:hidden"
									>
										<span class="min-w-0 wrap-anywhere">{column.heading}</span>
										<svg
											class="size-4 shrink-0 text-(--_muted) transition-transform duration-200 ease-[cubic-bezier(.2,0,0,1)] group-open:rotate-180 motion-reduce:transition-none"
											viewBox="0 0 16 16"
											fill="none"
											stroke="currentColor"
											stroke-width="1.75"
											stroke-linecap="round"
											stroke-linejoin="round"
											aria-hidden="true"
										>
											<path d="M4 6l4 4 4-4" />
										</svg>
									</summary>
									<div class="pb-3">
										{@render list(column, `${uid}-fold-${index}`)}
									</div>
								</details>
							{/each}
						</div>
					{/if}
				</nav>
			{/if}
		</div>

		<div
			class="mt-12 flex flex-col gap-3 border-t border-(--_hairline) pt-8 text-[0.8125rem] leading-5 text-(--_muted) sm:flex-row sm:items-start sm:justify-between sm:gap-8"
		>
			<p class="max-w-[30em] min-w-0 text-pretty wrap-anywhere tabular-nums">
				{copyright}
			</p>
			{#if legalLinks.length}
				<ul
					role="list"
					aria-label={legalLabel}
					class="flex flex-wrap gap-x-8 sm:justify-end pointer-fine:gap-y-3"
				>
					{#each legalLinks as link, index (index)}
						<li class="min-w-0">{@render anchor(link)}</li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</footer>

<style>
	/* Public tokens: set --footer-multi-column-* on this footer or any ancestor to retone it. */
	.footer-multi-column {
		--_accent: var(--footer-multi-column-accent, #18181b);
		--_on-accent: var(--footer-multi-column-on-accent, #ffffff);
		--_ink: var(--footer-multi-column-ink, #18181b);
		--_muted: var(--footer-multi-column-muted, #52525b);
		--_rule: var(--footer-multi-column-rule, #18181b);
		--_hairline: var(--footer-multi-column-hairline, rgb(0 0 0 / 0.08));
		--_surface: var(--footer-multi-column-surface, #ffffff);
	}

	/*
	 * Selected text takes the accent pair, so a copied address or email reads in the brand's
	 * colours. CSS, because it styles every element the footer renders rather than one.
	 */
	.footer-multi-column ::selection {
		background-color: var(--_accent);
		color: var(--_on-accent);
	}
</style>
