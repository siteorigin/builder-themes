<script lang="ts">
	import { tick, type Component, type Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	/** One chip as a fixture describes it. */
	interface ChipSpec {
		label: string;
		href?: string;
		count?: number;
		selected?: boolean;
		removable?: boolean;
		toggle?: boolean;
		size?: string;
		icon?: string;
		rail?: string;
	}

	interface Scene {
		scene?: string;
		title?: string;
		kicker?: string;
		intro?: string;
		legend?: string;
		unit?: string;
		total?: number;
		clear?: string;
		emptyNote?: string;
		removeLabel?: string;
		disabled?: boolean;
		items?: ChipSpec[];
		rows?: ChipSpec[];
		dir?: string;
		lang?: string;
	}

	let { component: Chip, fixture }: Props = $props();

	/*
	 * A chip is a primitive, so this wrapper plays the surface around it: a filter bar above a
	 * board, the tag row under an article, a row of active filters with simulated removal, or a
	 * specimen list with a rail naming each case. Fixtures hold icons as names.
	 */
	const scene = $derived(fixture.props as Scene);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
	const uid = $props.id();

	// Local copies the scenes mutate; the fixture itself never changes.
	// svelte-ignore state_referenced_locally
	let items = $state(
		(fixture.props as Scene).items?.map((item) => ({
			...item,
			selected: Boolean(item.selected)
		})) ?? []
	);
	// svelte-ignore state_referenced_locally
	let rows = $state(
		(fixture.props as Scene).rows?.map((row) => ({ ...row, selected: Boolean(row.selected) })) ?? []
	);

	const shown = $derived(
		items.filter((item) => item.selected).reduce((sum, item) => sum + (item.count ?? 0), 0)
	);
	const all = $derived(items.reduce((sum, item) => sum + (item.count ?? 0), 0));
	const picked = $derived(items.filter((item) => item.selected).length);

	let list: HTMLUListElement | undefined = $state();
	let heading: HTMLHeadingElement | undefined = $state();

	/*
	 * The consumer's half of removal: drop the item, then move focus to the remove button now
	 * in its place, the one before it when it was last, or the heading when none are left.
	 */
	async function removeAt(index: number) {
		items.splice(index, 1);
		await tick();
		const buttons = list?.querySelectorAll<HTMLButtonElement>('.tag-chip__remove') ?? [];
		const next = buttons[Math.min(index, buttons.length - 1)];
		(next ?? heading)?.focus();
	}

	async function clearAll() {
		items.length = 0;
		await tick();
		heading?.focus();
	}

	const ICONS: Record<string, Snippet> = { tag };
</script>

{#snippet tag()}
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path
			d="M2.75 8.6V3.25a.5.5 0 0 1 .5-.5H8.6l4.65 4.65a1 1 0 0 1 0 1.4l-4.45 4.45a1 1 0 0 1-1.4 0L2.75 8.6Z"
		/>
		<circle cx="5.5" cy="5.5" r=".75" fill="currentColor" stroke="none" />
	</svg>
{/snippet}

<div class="band" data-fixture={fixture.id} {dir} {lang}>
	<div class="stage">
		{#if scene.scene === 'filters'}
			<section class="filters" aria-labelledby="{uid}-title">
				<div class="filters-head">
					<h2 class="title" id="{uid}-title">{scene.title}</h2>
					{#if scene.intro}<p class="text">{scene.intro}</p>{/if}
				</div>
				<div class="filters-bar" role="group" aria-labelledby="{uid}-legend">
					<p class="legend" id="{uid}-legend">{scene.legend}</p>
					<ul class="chips" role="list">
						{#each items as item (item.label)}
							<li>
								<Chip label={item.label} bind:selected={item.selected} onToggle={() => {}} />
							</li>
						{/each}
					</ul>
				</div>
				<p class="meta" aria-live="polite">
					{#if picked}
						Showing <span class="num">{shown}</span> of <span class="num">{all}</span>
						{scene.unit}
					{:else}
						Showing all <span class="num">{all}</span> {scene.unit}
					{/if}
				</p>
			</section>
		{:else if scene.scene === 'tags'}
			<article class="post">
				{#if scene.kicker}<p class="kicker">{scene.kicker}</p>{/if}
				<h2 class="title">{scene.title}</h2>
				{#if scene.intro}<p class="text">{scene.intro}</p>{/if}
				<div class="post-tags">
					<p class="legend" id="{uid}-legend">{scene.legend}</p>
					<ul class="chips" role="list" aria-labelledby="{uid}-legend">
						{#each items as item (item.label)}
							<li><Chip label={item.label} href={item.href} /></li>
						{/each}
					</ul>
				</div>
			</article>
		{:else if scene.scene === 'removable'}
			<section class="active" aria-labelledby="{uid}-title">
				<div class="active-head">
					<h2 class="legend legend--strong" id="{uid}-title" tabindex="-1" bind:this={heading}>
						{scene.title}
						{#if items.length}<span class="num count">{items.length}</span>{/if}
					</h2>
					{#if scene.clear && items.length && !scene.disabled}
						<button type="button" class="clear" onclick={clearAll}>{scene.clear}</button>
					{/if}
				</div>
				{#if items.length}
					<ul class="chips" role="list" bind:this={list}>
						{#each items as item, index (item.label)}
							<li>
								<Chip
									label={item.label}
									disabled={scene.disabled}
									removeLabel={scene.removeLabel}
									onRemove={() => removeAt(index)}
								/>
							</li>
						{/each}
					</ul>
				{:else}
					<p class="text empty">{scene.emptyNote}</p>
				{/if}
			</section>
		{:else if scene.scene === 'specimen'}
			<ul class="specimen" role="list">
				{#each rows as row (row.rail)}
					<li class="specimen-row">
						<p class="rail" lang="en">{row.rail}</p>
						<div class="specimen-chip">
							{#if row.toggle}
								<Chip
									label={row.label}
									size={row.size}
									bind:selected={row.selected}
									onToggle={() => {}}
								/>
							{:else}
								<Chip
									label={row.label}
									size={row.size}
									href={row.href}
									selected={row.selected}
									icon={row.icon ? ICONS[row.icon] : undefined}
									onRemove={row.removable ? () => {} : undefined}
								/>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.band {
		color: #09090b;
	}

	.stage {
		box-sizing: border-box;
		max-width: 72rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	.title {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.text {
		margin: 0.75rem 0 0;
		max-width: 30em;
		font-size: 1rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.kicker {
		margin: 0 0 0.5rem;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}

	.legend {
		margin: 0;
		font-size: 0.8125rem;
		font-weight: 500;
		line-height: 1.35;
		color: #52525b;
	}

	.legend--strong {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.875rem;
		font-weight: 600;
		color: #09090b;
		outline: none;
	}

	/* Focus lands here after the last chip goes, so it shows a ring when it came by keyboard. */
	.legend--strong:focus-visible {
		border-radius: 0.25rem;
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}

	.num {
		font-variant-numeric: tabular-nums;
	}

	.count {
		font-weight: 500;
		color: #71717a;
	}

	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chips > li {
		display: flex;
		min-width: 0;
		max-width: 100%;
	}

	/* A filter bar: the title block, then the legend and its chips, then the result line. */
	.filters {
		max-width: 44rem;
	}

	.filters-bar {
		display: grid;
		gap: 0.5rem;
		margin-top: 2rem;
	}

	.meta {
		margin: 1.5rem 0 0;
		font-size: 0.875rem;
		line-height: 1.5;
		color: #52525b;
	}

	/* An article footer with its tags. */
	.post {
		max-width: 40rem;
	}

	.post-tags {
		display: grid;
		gap: 0.5rem;
		margin-top: 2rem;
	}

	/* Active filters: a heading with a count and a clear action, the chips below. */
	.active {
		max-width: 40rem;
	}

	.active-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		min-height: 2rem;
		margin-bottom: 0.75rem;
	}

	.clear {
		padding: 0.25rem 0;
		border: 0;
		background: none;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		color: #52525b;
		cursor: pointer;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}

	@media (pointer: coarse) {
		.clear {
			min-width: 2.75rem;
			min-height: 2.75rem;
		}
	}

	@media (hover: hover) {
		.clear:hover {
			color: #09090b;
		}
	}

	.clear:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
		border-radius: 0.25rem;
	}

	.empty {
		margin-top: 0;
		font-size: 0.875rem;
		min-height: 2rem;
		display: flex;
		align-items: center;
	}

	/* Specimen rows: a rail naming the case, the chip beside it. */
	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.specimen-row {
		display: grid;
		grid-template-columns: 8rem minmax(0, 1fr);
		align-items: center;
		gap: 1.5rem;
		padding-block: 0.5rem;
	}

	.specimen-chip {
		display: flex;
		min-width: 0;
	}

	.rail {
		margin: 0;
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1.35;
		color: #52525b;
	}

	@media (max-width: 479px) {
		/* On phones the rail sits above its chip, so the chip gets the whole column. */
		.specimen-row {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.5rem;
		}
	}

	[dir='rtl'] .title {
		letter-spacing: 0;
	}
</style>
