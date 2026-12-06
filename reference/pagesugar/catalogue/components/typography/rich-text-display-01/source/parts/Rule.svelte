<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, type RichTextSettings } from '../prepare';
	import type { RichRuleNode } from '../types';

	interface Props {
		node: RichRuleNode;
	}

	let { node }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.rule);
</script>

{#snippet children()}{/snippet}

{#if override}
	{@render override(node, { children })}
{:else}
	<hr class="h-px border-0 bg-(--_hairline)" />
{/if}
