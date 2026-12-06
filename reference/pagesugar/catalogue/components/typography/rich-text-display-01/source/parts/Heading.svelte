<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, headingElementLevel, headingRank, type RichTextSettings } from '../prepare';
	import type { RichDensity, RichHeadingNode } from '../types';
	import Inlines from './Inlines.svelte';

	interface Props {
		node: RichHeadingNode;
	}

	let { node }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.heading);

	/*
	 * The element comes from the rank plus headingOffset; the size comes from the rank alone, so
	 * moving the content under a deeper page heading changes the outline, not the look.
	 */
	const level = $derived(headingElementLevel(node.level, settings.headingOffset));
	const rank = $derived(headingRank(node.level));

	const SIZES: Record<RichDensity, Record<2 | 3 | 4, string>> = {
		spacious: {
			2: 'text-2xl leading-[1.25] tracking-[-0.019em]',
			3: 'text-xl leading-[1.3] tracking-[-0.016em]',
			4: 'text-base leading-[1.4] tracking-[-0.011em]'
		},
		compact: {
			2: 'text-lg leading-[1.3] tracking-[-0.014em]',
			3: 'text-base leading-[1.35] tracking-[-0.011em]',
			4: 'text-sm leading-[1.4] tracking-normal'
		}
	};
</script>

{#snippet children()}<Inlines nodes={node.children} />{/snippet}

{#if override}
	{@render override(node, { children, level })}
{:else}
	<svelte:element
		this={`h${level}`}
		id={node.id}
		class={[
			'rich-text-display__heading font-semibold text-balance text-(--_ink) rtl:tracking-normal',
			SIZES[settings.density][rank]
		]}>{@render children()}</svelte:element
	>
{/if}
