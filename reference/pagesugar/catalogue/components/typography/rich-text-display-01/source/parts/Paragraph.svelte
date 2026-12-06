<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, type RichTextSettings } from '../prepare';
	import type { RichParagraphNode } from '../types';
	import Inlines from './Inlines.svelte';

	interface Props {
		node: RichParagraphNode;
	}

	let { node }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.paragraph);
</script>

{#snippet children()}<Inlines nodes={node.children} />{/snippet}

{#if override}
	{@render override(node, { children })}
{:else}
	<p class="text-pretty">{@render children()}</p>
{/if}
