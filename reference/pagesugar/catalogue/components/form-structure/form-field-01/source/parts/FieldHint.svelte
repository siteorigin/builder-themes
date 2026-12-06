<!--
	Guidance under the label: the format or a constraint, never a restatement of the label.
	Its id goes into the control's aria-describedby before the error's.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { FormFieldSize } from '../types';

	interface Props {
		id: string;
		/** Plain text, or a snippet when the hint holds a link. */
		hint: string | Snippet;
		size?: FormFieldSize;
	}

	let { id, hint, size = 'default' }: Props = $props();
</script>

<p
	{id}
	class={[
		'max-w-[34em] text-start text-pretty break-words text-(--_muted)',
		size === 'compact' ? 'text-xs/4' : 'text-[13px]/5'
	]}
>
	{#if typeof hint === 'function'}{@render hint()}{:else}{hint}{/if}
</p>
