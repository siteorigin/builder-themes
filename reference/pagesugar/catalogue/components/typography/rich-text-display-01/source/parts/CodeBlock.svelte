<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, type RichTextSettings } from '../prepare';
	import type { RichCodeNode } from '../types';

	interface Props {
		node: RichCodeNode;
	}

	let { node }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.code);
	const label = $derived([node.caption, node.language].filter(Boolean).join(', ') || 'Code sample');
</script>

{#snippet children()}{/snippet}

{#if override}
	{@render override(node, { children })}
{:else}
	<figure
		class="rich-text-display__code col-span-full overflow-hidden rounded-xl bg-(--_surface) ring-1 ring-(--_hairline) ring-inset"
	>
		{#if node.caption || node.language}
			<figcaption
				class="flex items-baseline justify-between gap-3 border-b border-(--_hairline) px-5 py-2 text-xs leading-[1.35] text-(--_muted)"
			>
				<span class="min-w-0">{node.caption ?? ''}</span>
				{#if node.language}<span class="shrink-0 font-mono" dir="ltr">{node.language}</span>{/if}
			</figcaption>
		{/if}
		<!-- Focusable and named so a keyboard can scroll a long line into view (axe: scrollable-region-focusable). -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<pre
			tabindex="0"
			role="region"
			aria-label={label}
			dir="ltr"
			class="overflow-x-auto p-5 font-mono text-[0.8125rem] leading-[1.7] tracking-normal [tab-size:2] text-(--_ink) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--_accent)"><code
				data-language={node.language}>{node.text}</code
			></pre>
	</figure>
{/if}
