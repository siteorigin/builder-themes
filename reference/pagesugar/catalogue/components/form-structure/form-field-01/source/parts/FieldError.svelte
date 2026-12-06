<!--
	One specific validation message, between the hint and the control (the GOV.UK order), so a
	phone keyboard or a magnified screen never hides it under the control. A visually hidden
	prefix ("Error:") and the mark carry the meaning without colour. It is not a live region: it is
	read with the control through aria-describedby, and an error summary announces it on submit.
-->
<script lang="ts">
	import type { FormFieldSize } from '../types';

	interface Props {
		id: string;
		/** The message. Empty or omitted, nothing renders. */
		message?: string;
		/** Read before the message by assistive technology. Translate it with the page. */
		prefix?: string;
		/** Show the warning mark beside the message. */
		showIcon?: boolean;
		size?: FormFieldSize;
	}

	let { id, message, prefix = 'Error:', showIcon = true, size = 'default' }: Props = $props();
</script>

{#if message}
	<p
		{id}
		class={[
			'flex max-w-[34em] items-start gap-2 text-start font-medium text-(--_error)',
			size === 'compact' ? 'text-xs/4' : 'text-[13px]/5'
		]}
	>
		{#if showIcon}
			<!-- One line tall, so the mark stays level with the first line of a wrapped message. -->
			<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
				<svg class={size === 'compact' ? 'size-3.5' : 'size-4'} viewBox="0 0 16 16" fill="none">
					<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.5" />
					<path d="M8 4.75v3.75" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" />
					<circle cx="8" cy="11.1" r="1" fill="currentColor" />
				</svg>
			</span>
		{/if}
		<span class="min-w-0 text-pretty break-words"
			><span class="sr-only">{`${prefix} `}</span>{message}</span
		>
	</p>
{/if}
