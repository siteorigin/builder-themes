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
</script>

<!-- A soft-limit counter, as a consumer would pass it: over the limit it turns to the danger tone.
     dir="ltr" keeps "59 / 200" in that order on a right-to-left page. -->
{#snippet counter({ length }: { length: number }, max: number)}
	<span class={['count', length > max && 'count--over']} dir="ltr"
		>{length.toLocaleString('en-US')} / {max.toLocaleString('en-US')}</span
	>
{/snippet}
{#snippet salesCounter(ctx: { length: number })}{@render counter(ctx, 2000)}{/snippet}
{#snippet guestCounter(ctx: { length: number })}{@render counter(ctx, 280)}{/snippet}
{#snippet hebrewCounter(ctx: { length: number })}{@render counter(ctx, 200)}{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'he' : undefined}>
	{#if fixture.id === 'default'}
		<form class="panel" aria-labelledby="{uid}-title" onsubmit={(e) => e.preventDefault()}>
			<p class="eyebrow">Contact sales</p>
			<h2 class="title" id="{uid}-title">Plan a walkthrough of Halcyon</h2>
			<p class="text">Tell us how your team plans today. We reply within one working day.</p>
			<div class="fields">
				<Field {...p} footer={salesCounter} />
			</div>
			<div class="actions">
				<button class="primary" type="submit">Send message</button>
			</div>
		</form>
	{:else if fixture.id === 'error'}
		<form class="panel" aria-labelledby="{uid}-clinic" onsubmit={(e) => e.preventDefault()}>
			<h2 class="title" id="{uid}-clinic">Book an appointment</h2>
			<p class="text">Riverside Dental, 42 Mill Lane. New patients welcome Monday to Saturday.</p>
			<div class="fields">
				<Field {...p} />
			</div>
		</form>
	{:else if fixture.id === 'with-footer'}
		<div class="fields">
			<Field {...p} footer={guestCounter} reserveError={2} />
			<Field
				label="Update for guests"
				name="guest-update-long"
				rows={3}
				hint="Shown at the top of the shared board."
				value="Pricing page copy is in review with legal until Thursday. Leave comments on the card, not in the channel, so we can find them. The billing migration moves to the week after, and the help centre articles for guest access follow once both are live and checked. Thanks for bearing with us."
				error="Keep it to 280 characters. Guests see the first lines only."
				footer={guestCounter}
				reserveError={2}
			/>
		</div>
	{:else if fixture.id === 'resize'}
		<div class="fields">
			<Field {...p} />
			<Field
				label="None, for a fixed panel"
				name="notes-none"
				rows={3}
				resize="none"
				value="The field keeps its height; long notes scroll."
			/>
			<Field
				label="Both, for a free-standing notes box"
				name="notes-both"
				rows={3}
				resize="both"
				value="The corner drags in both directions, never wider than its column."
			/>
		</div>
	{:else if fixture.id === 'sizes'}
		<div class="fields">
			<Field {...p} size="sm" label="Small" />
			<Field {...p} size="md" label="Medium" />
		</div>
	{:else if fixture.id === 'rtl'}
		<div class="fields">
			<Field {...p} footer={hebrewCounter} />
			<Field
				label="כתובת למשלוח"
				name="address"
				rows={3}
				required
				requiredLabel="חובה"
				errorPrefix="שגיאה:"
				value=""
				error="יש להזין כתובת כדי שנוכל לתאם את המשלוח."
				footer={hebrewCounter}
			/>
		</div>
	{:else}
		<div class="fields">
			<Field {...p} />
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 28rem;
		color: #18181b;
	}
	.panel {
		display: flex;
		flex-direction: column;
		padding: 24px;
		border-radius: 12px;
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
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.text {
		margin: 12px 0 0;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.fields {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.panel .fields {
		margin-top: 24px;
	}
	.actions {
		display: flex;
		margin-top: 24px;
	}
	.primary {
		min-height: 40px;
		padding: 0 16px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font: inherit;
		font-size: 15px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.primary:hover {
			background: #3f3f46;
		}
	}
	.primary:active {
		transform: scale(0.98);
	}
	@media (prefers-reduced-motion: reduce) {
		.primary:active {
			transform: none;
		}
	}
	.primary:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	@media (pointer: coarse) {
		.primary {
			min-height: 44px;
		}
	}
	@media (max-width: 480px) {
		.primary {
			flex: 1;
		}
	}
	.count--over {
		color: #b91c1c;
		font-weight: 500;
	}
	.title:dir(rtl),
	.eyebrow:dir(rtl) {
		letter-spacing: 0;
	}
</style>
