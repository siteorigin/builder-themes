<script lang="ts">
	import type { FeatureTab } from '../types';

	interface Props {
		feature: FeatureTab;
		headingLevel: 3 | 4 | 5 | 6;
	}

	let { feature, headingLevel }: Props = $props();

	const heading = $derived(`h${headingLevel}`);
	const hasPoints = $derived(Boolean(feature.points && feature.points.length > 0));
</script>

{#snippet pointList(extra: string)}
	<ul role="list" class={['border-t border-(--_hairline) text-sm leading-6 text-(--_ink)', extra]}>
		{#each feature.points ?? [] as point, index (index)}
			<li class="flex items-start gap-3 border-b border-(--_hairline) py-3">
				<!-- The mark sits in a box one line tall, so it centres on the first line without an offset. -->
				<span class="flex h-6 shrink-0 items-center" aria-hidden="true">
					<span
						class="grid size-4 place-items-center rounded-full bg-(--_accent) text-(--_on-accent)"
					>
						<svg class="size-3" viewBox="0 0 12 12" fill="none">
							<path
								d="M3 6.25l2 2 4-4.5"
								stroke="currentColor"
								stroke-width="1.5"
								stroke-linecap="round"
								stroke-linejoin="round"
							/>
						</svg>
					</span>
				</span>
				<span class="min-w-0 break-words">{point}</span>
			</li>
		{/each}
	</ul>
{/snippet}

<div class="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
	<div class={['min-w-0', feature.media ? 'lg:col-span-5 lg:pt-6' : 'lg:col-span-5']}>
		<svelte:element
			this={heading}
			class="text-xl leading-[1.3] font-semibold tracking-[-0.015em] text-balance break-words text-(--_ink) rtl:tracking-normal"
		>
			{feature.title}
		</svelte:element>
		<p class="mt-4 max-w-prose text-base leading-6 text-pretty break-words text-(--_muted)">
			{feature.description}
		</p>
		{#if feature.media && hasPoints}
			{@render pointList('mt-6')}
		{/if}
	</div>
	{#if feature.media}
		<!-- A framed area for the tab's media: a raised hairline frame whose inner radius shares its centre. -->
		<div
			class="feature-tabs__frame min-w-0 rounded-2xl border border-(--_hairline) bg-(--_frame) p-2 shadow-(--_shadow-frame) lg:col-span-7"
		>
			<div class="overflow-hidden rounded-lg">
				{@render feature.media()}
			</div>
		</div>
	{:else if hasPoints}
		{@render pointList('min-w-0 lg:col-span-6 lg:col-start-7')}
	{/if}
</div>
