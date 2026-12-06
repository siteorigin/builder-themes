<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, isExternal, safeHref, type RichTextSettings } from '../prepare';
	import type { RichLinkNode } from '../types';
	import Inlines from './Inlines.svelte';

	interface Props {
		node: RichLinkNode;
	}

	let { node }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.link);
	// A refused href (javascript:, data:) renders the link's text with no link at all.
	const href = $derived(safeHref(node.href));
	const rel = $derived(
		href && (node.newTab || isExternal(href)) ? settings.linkRel || undefined : undefined
	);
</script>

{#snippet children()}<Inlines nodes={node.children} />{/snippet}

{#if override}{@render override(node, { children, href })}{:else if href}<a
		{href}
		{rel}
		target={node.newTab ? '_blank' : undefined}
		class="rounded-xs text-(--_accent) underline decoration-(--_link-line) decoration-1 underline-offset-[0.22em] hover:decoration-(--_accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)"
		>{@render children()}{#if node.newTab}<span class="sr-only"> (opens in new tab)</span>{/if}</a
	>{:else}{@render children()}{/if}
