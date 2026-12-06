<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, type RichTextSettings } from '../prepare';
	import type { RichInline, RichMark } from '../types';
	import Link from './Link.svelte';

	interface Props {
		/** Inline nodes in reading order. */
		nodes: RichInline[];
	}

	let { nodes }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.text);

	/* Marks nest in a fixed order, strong outside em outside code, whatever order they arrive in. */
	const ORDER: RichMark[] = ['strong', 'em', 'code'];
	const ordered = (marks: RichMark[] = []) => ORDER.filter((mark) => marks.includes(mark));
</script>

<!-- No whitespace between tags here: inside a line of text it would render as a space. -->
{#snippet marked(text: string, marks: RichMark[])}{#if marks[0] === 'strong'}<strong
			class="font-semibold">{@render marked(text, marks.slice(1))}</strong
		>{:else if marks[0] === 'em'}<em>{@render marked(text, marks.slice(1))}</em
		>{:else if marks[0] === 'code'}<code
			class="rounded-sm bg-(--_surface) [box-decoration-break:clone] px-1 font-mono text-[0.875em]"
			>{text}</code
		>{:else}{text}{/if}{/snippet}

{#each nodes as node, i (i)}{#if node.type === 'link'}<Link
			{node}
		/>{:else if override}{#snippet children()}{@render marked(
				node.text,
				ordered(node.marks)
			)}{/snippet}{@render override(node, {
			children
		})}{:else}{@render marked(node.text, ordered(node.marks))}{/if}{/each}
