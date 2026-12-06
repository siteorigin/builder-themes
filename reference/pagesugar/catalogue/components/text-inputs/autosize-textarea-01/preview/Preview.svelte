<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Field, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	/* Bound, so the preview grows as you type and the footer count follows. */
	let text = $derived((fixture.props.value as string | undefined) ?? '');

	/* The prefilled fixture restores a saved draft after mount, as a page loading one would. */
	const draft =
		'Client-facing reviews for the Northwind account. Guests can open the board, comment on cards and see the timeline, but cannot move cards or change dates.\n\nOwner: Mira. Ships 14 November.';
	$effect(() => {
		if (fixture.id !== 'prefilled') return;
		const timer = setTimeout(() => (text = draft), 0);
		return () => clearTimeout(timer);
	});

	const count = $derived(new Intl.NumberFormat('en').format(text.length));
</script>

{#snippet commentFooter()}
	<span class="note">Visible to Northwind and 2 guests</span>
	<button class="action" type="submit">Comment</button>
{/snippet}

{#snippet countFooter()}
	<span class="note note--count">{count} / 2,000</span>
{/snippet}

{#snippet composerFooter()}
	<button class="icon-button" type="button" aria-label="Attach a file">
		<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path
				d="M13.25 7.5 8.1 12.65a3.18 3.18 0 0 1-4.5-4.5l5.3-5.3a2.12 2.12 0 0 1 3 3l-5.3 5.3a1.06 1.06 0 0 1-1.5-1.5l4.95-4.95"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	</button>
	<button class="icon-button icon-button--send" type="submit" aria-label="Send reply">
		<svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
			<path
				d="M8 13V3.5M3.75 7.5 8 3.25l4.25 4.25"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	</button>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'empty'}
		<form class="panel" aria-labelledby="{uid}-card" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Northwind · Q4 roadmap</p>
			<h2 class="title" id="{uid}-card">Guest access for client reviews</h2>
			<p class="text">Due 14 November · Timeline · Assigned&nbsp;to&nbsp;Mira</p>
			<div class="slot">
				<Field {...p} bind:value={text} footer={commentFooter} />
			</div>
		</form>
	{:else if fixture.id === 'growing'}
		<Field {...p} bind:value={text} footer={countFooter} />
	{:else if fixture.id === 'prefilled'}
		<div class="restored-stack">
			<Field {...p} bind:value={text} />
			<!-- The status line holds its height empty, so restoring the draft moves nothing. -->
			<p class="restored" role="status">{text ? 'Draft restored from 21 October' : ''}</p>
		</div>
	{:else if fixture.id === 'composer'}
		<section class="thread" aria-labelledby="{uid}-thread">
			<h2 class="title title--small" id="{uid}-thread">Comments</h2>
			<ol class="comments">
				<li>
					<p class="byline">Mira <span class="time">09:42</span></p>
					<p class="body">Timeline clears design review on the 7th. Billing still lands first.</p>
				</li>
				<li>
					<p class="byline">Ade <span class="time">10:15</span></p>
					<p class="body">Good. I'll tell Northwind the preview opens on the 14th.</p>
				</li>
			</ol>
			<form onsubmit={(e) => e.preventDefault()}>
				<Field {...p} bind:value={text} footer={composerFooter} />
			</form>
		</section>
	{:else if fixture.id === 'clinic'}
		<form class="panel" aria-labelledby="{uid}-clinic" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title" id="{uid}-clinic">Your check-up</h2>
			<p class="text">Harbourside Dental · Thursday 6 November, 3:30 pm with Dr Okafor</p>
			<div class="slot">
				<Field {...p} bind:value={text} />
			</div>
		</form>
	{:else if fixture.id === 'disabled'}
		<div class="fields">
			<Field {...p} bind:value={text} />
			<Field
				label="Add a comment"
				name="comment"
				minRows={2}
				disabled
				placeholder="This board is locked"
				hint="Comments are closed on archived boards."
			/>
		</div>
	{:else}
		<Field {...p} bind:value={text} />
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 32rem;
		color: #18181b;
	}
	.panel {
		display: flex;
		flex-direction: column;
		padding: 24px;
		border-radius: 16px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.eyebrow {
		margin: 0 0 8px;
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}
	.title {
		margin: 0;
		font-size: 20px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.title--small {
		font-size: 16px;
	}
	.text {
		margin: 4px 0 0;
		font-size: 13px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.slot {
		margin-top: 24px;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.restored-stack {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.restored {
		margin: 0;
		min-height: 20px;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
	}
	/* Footer text starts on the textarea's text edge: 4 px footer inset plus 8 px here. */
	.note {
		padding-inline-start: 8px;
		min-width: 0;
		font-size: 13px;
		line-height: 20px;
		color: #52525b;
	}
	.note--count {
		margin-inline-start: auto;
		padding-inline: 0 8px;
		padding-block: 4px;
		font-variant-numeric: tabular-nums;
		color: #71717a;
	}
	/* Footer actions are consumer markup inside the field, so they read its accent tokens. */
	.action {
		margin-inline-start: auto;
		min-height: 32px;
		padding: 0 12px;
		border: 0;
		border-radius: 8px;
		background: var(--_accent);
		color: var(--_on-accent);
		font: inherit;
		font-size: 13px;
		font-weight: 500;
		cursor: pointer;
	}
	.icon-button {
		display: grid;
		place-items: center;
		width: 32px;
		height: 32px;
		border: 0;
		border-radius: 8px;
		background: transparent;
		color: #52525b;
		cursor: pointer;
	}
	.icon-button svg {
		width: 16px;
		height: 16px;
	}
	.icon-button--send {
		background: var(--_accent);
		color: var(--_on-accent);
	}
	@media (pointer: coarse) {
		.action,
		.icon-button {
			min-height: 44px;
			min-width: 44px;
		}
	}
	.action,
	.icon-button {
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.action:active,
	.icon-button:active {
		transform: scale(0.96);
	}
	@media (prefers-reduced-motion: reduce) {
		.action,
		.icon-button {
			transition: none;
		}
		.action:active,
		.icon-button:active {
			transform: none;
		}
	}
	@media (hover: hover) {
		.action:hover,
		.icon-button--send:hover {
			background: color-mix(in oklab, var(--_accent), white 18%);
		}
		.icon-button:not(.icon-button--send):hover {
			background: #f4f4f5;
			color: #18181b;
		}
	}
	.action:focus-visible,
	.icon-button:focus-visible {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
	}
	.thread {
		display: flex;
		flex-direction: column;
	}
	.comments {
		margin: 16px 0 24px;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.byline {
		margin: 0;
		font-size: 13px;
		line-height: 20px;
		font-weight: 500;
	}
	.time {
		margin-inline-start: 4px;
		font-weight: 400;
		font-variant-numeric: tabular-nums;
		color: #71717a;
	}
	.body {
		margin: 4px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
		text-transform: none;
	}
</style>
