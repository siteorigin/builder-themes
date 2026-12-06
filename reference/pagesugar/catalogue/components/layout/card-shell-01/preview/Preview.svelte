<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	type Mark = 'timeline' | 'board' | 'list' | 'clock';
	type Art = 'roadmap' | 'sprint' | 'checklist' | 'boule' | 'croissant' | 'tin';

	interface CardData {
		eyebrow?: string;
		title?: string;
		body: string[];
		href?: string;
		variant?: 'outline' | 'elevated' | 'muted';
		padding?: 'sm' | 'md' | 'lg';
		media?: Art;
		footer?: { mark?: Mark; start: string; end?: string; action?: { label: string; href: string } };
	}

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Card, fixture }: Props = $props();

	const cards = $derived((fixture.props.cards ?? []) as CardData[]);
	const layout = $derived((fixture.props.layout ?? 'grid') as 'grid' | 'single');

	/* The rtl fixture renders inside a right-to-left, Arabic-language container, as a translated page would. */
	const rtl = $derived(fixture.id === 'rtl');
</script>

<!-- Monochrome product surfaces and plain marks, drawn inline so the preview needs no image files. -->
{#snippet art(kind: Art)}
	{#if kind === 'roadmap'}
		<svg viewBox="0 0 320 200" fill="none" aria-hidden="true">
			<rect width="320" height="200" fill="#f4f4f5" />
			<g fill="#d4d4d8">
				<rect x="24" y="24" width="40" height="6" rx="3" />
				<rect x="96" y="24" width="40" height="6" rx="3" />
				<rect x="168" y="24" width="40" height="6" rx="3" />
				<rect x="240" y="24" width="40" height="6" rx="3" />
			</g>
			<g stroke="#e4e4e7">
				<path d="M88 44v140M160 44v140M232 44v140" />
			</g>
			<g fill="#ffffff" stroke="#d4d4d8">
				<rect x="24.5" y="52.5" width="110" height="22" rx="5.5" />
				<rect x="112.5" y="88.5" width="140" height="22" rx="5.5" />
				<rect x="60.5" y="124.5" width="96" height="22" rx="5.5" />
			</g>
			<rect x="176.5" y="124.5" width="112" height="22" rx="5.5" fill="#e4e4e7" stroke="#a1a1aa" />
			<rect x="188" y="133" width="48" height="5" rx="2.5" fill="#52525b" />
			<g fill="#a1a1aa">
				<rect x="36" y="61" width="52" height="5" rx="2.5" />
				<rect x="124" y="97" width="64" height="5" rx="2.5" />
				<rect x="72" y="133" width="40" height="5" rx="2.5" />
			</g>
			<path d="M135 63.5h6a4 4 0 0 1 4 4V88" stroke="#a1a1aa" stroke-dasharray="3 3" />
		</svg>
	{:else if kind === 'sprint'}
		<svg viewBox="0 0 320 200" fill="none" aria-hidden="true">
			<rect width="320" height="200" fill="#f4f4f5" />
			{#each [24, 96, 168, 240] as x, column (x)}
				<rect
					x={x + 0.5}
					y="24.5"
					width="56"
					height="168"
					rx="7.5"
					fill="#fafafa"
					stroke="#e4e4e7"
				/>
				<rect x={x + 8} y="34" width="24" height="5" rx="2.5" fill="#a1a1aa" />
				{#each column === 0 ? [48, 84, 120] : column === 1 ? [48, 84] : column === 2 ? [48] : [48, 84, 120, 156] as y (y)}
					<rect
						x={x + 6.5}
						y={y + 0.5}
						width="43"
						height="28"
						rx="4.5"
						fill={column === 1 && y === 48 ? '#e4e4e7' : '#ffffff'}
						stroke={column === 1 && y === 48 ? '#a1a1aa' : '#d4d4d8'}
					/>
					<rect
						x={x + 13}
						y={y + 9}
						width="24"
						height="4"
						rx="2"
						fill={column === 1 && y === 48 ? '#52525b' : '#d4d4d8'}
					/>
				{/each}
			{/each}
		</svg>
	{:else if kind === 'checklist'}
		<svg viewBox="0 0 320 200" fill="none" aria-hidden="true">
			<rect width="320" height="200" fill="#f4f4f5" />
			<rect x="40.5" y="24.5" width="240" height="176" rx="9.5" fill="#ffffff" stroke="#e4e4e7" />
			{#each [48, 80, 112, 144, 176] as y, row (y)}
				{#if row < 2}
					<circle cx="64" cy={y} r="7" fill="#18181b" />
					<path
						d="M60.5 {y}l2.5 2.5 4.5-5"
						stroke="#ffffff"
						stroke-width="1.75"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				{:else}
					<circle cx="64" cy={y} r="6.5" stroke="#a1a1aa" />
				{/if}
				<rect
					x="82"
					y={y - 3}
					width={[112, 84, 128, 96, 72][row]}
					height="6"
					rx="3"
					fill={row < 2 ? '#d4d4d8' : '#a1a1aa'}
				/>
				<rect x="236" y={y - 3} width="20" height="6" rx="3" fill="#e4e4e7" />
				{#if row < 4}<path d="M56 {y + 16}h208" stroke="#f4f4f5" />{/if}
			{/each}
		</svg>
	{:else}
		<svg viewBox="0 0 320 200" fill="none" aria-hidden="true">
			<rect width="320" height="200" fill="#f1ede6" />
			<g stroke="#3f3a33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
				{#if kind === 'boule'}
					<path
						d="M104 128c0-34 25.07-56 56-56s56 22 56 56c0 6.63-5.37 12-12 12H116c-6.63 0-12-5.37-12-12Z"
					/>
					<path d="M136 96l16 16M156 88l20 20M180 94l10 10" />
				{:else if kind === 'croissant'}
					<path
						d="M92 124c10-28 36-44 68-44s58 16 68 44c-8 6-18 6-26-2-10 10-26 14-42 14s-32-4-42-14c-8 8-18 8-26 2Z"
					/>
					<path d="M134 88l6 44M160 82v52M186 88l-6 44" />
				{:else}
					<path d="M100 88h120l-8 52H108l-8-52Z" />
					<path d="M104 88c0-14 20-22 56-22s56 8 56 22" />
					<path d="M136 72v10M160 68v12M184 72v10" />
				{/if}
			</g>
		</svg>
	{/if}
{/snippet}

{#snippet mark(kind: Mark)}
	<svg class="h-lh w-4 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
		<g stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
			{#if kind === 'timeline'}
				<path d="M2.5 4h6M5.5 8h7M3.5 12h5" />
			{:else if kind === 'board'}
				<path d="M3 3h3v10H3zM10 3h3v6h-3z" />
			{:else if kind === 'list'}
				<path d="M6 4h7.5M6 8h7.5M6 12h7.5M2.5 4h.01M2.5 8h.01M2.5 12h.01" />
			{:else}
				<circle cx="8" cy="8" r="5.5" />
				<path d="M8 5v3l2 1.5" />
			{/if}
		</g>
	</svg>
{/snippet}

{#snippet one(card: CardData)}
	{#snippet media()}
		{#if card.media}{@render art(card.media)}{/if}
	{/snippet}
	{#snippet header(link: Snippet<[string]>)}
		{#if card.eyebrow}<p>{card.eyebrow}</p>{/if}
		<h3>{@render link(card.title ?? '')}</h3>
	{/snippet}
	{#snippet footer()}
		{#if card.footer}
			<span class="flex min-w-0 items-start gap-2">
				{#if card.footer.mark}{@render mark(card.footer.mark)}{/if}
				<span class="min-w-0">{card.footer.start}</span>
			</span>
			{#if card.footer.action}
				<a
					href={card.footer.action.href}
					class="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium text-[var(--card-shell-ink,#18181b)] ring-1 ring-black/12 transition-colors duration-150 ring-inset hover:bg-black/4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--card-shell-accent,#18181b)] pointer-coarse:min-h-11"
				>
					{card.footer.action.label}
				</a>
			{:else if card.footer.end}
				<span>{card.footer.end}</span>
			{/if}
		{/if}
	{/snippet}
	<Card
		as={layout === 'grid' ? 'li' : 'article'}
		href={card.href}
		variant={card.variant}
		padding={card.padding}
		media={card.media ? media : undefined}
		header={card.title ? header : undefined}
		footer={card.footer ? footer : undefined}
	>
		{#each card.body as paragraph, index (index)}
			<p>{paragraph}</p>
		{/each}
	</Card>
{/snippet}

<div
	class="px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
	dir={rtl ? 'rtl' : undefined}
	lang={rtl ? 'ar' : undefined}
>
	{#if layout === 'single'}
		<div class="mx-auto max-w-sm">
			{#each cards as card, index (index)}{@render one(card)}{/each}
		</div>
	{:else}
		<ul class="mx-auto grid max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" role="list">
			{#each cards as card, index (index)}{@render one(card)}{/each}
		</ul>
	{/if}
</div>
