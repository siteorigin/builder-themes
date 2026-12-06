<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: IconButton, fixture }: Props = $props();

	const p = $derived(fixture.props);
	const uid = $props.id();
	/* The consumer's page owns direction; the preview sets it only for the RTL fixture. */
	const rtl = $derived(fixture.id === 'rtl');

	let bookmarked = $state(true);
	let stage = $state<HTMLElement>();

	/* Fixtures that show the hint focus one button, as a keyboard user would reach it. */
	$effect(() => {
		const target = stage?.querySelector<HTMLButtonElement>('[data-focus] button');
		target?.focus({ focusVisible: true } as FocusOptions);
	});

	const sizes = [
		{ size: 'sm', caption: 'Small · 32 px' },
		{ size: 'md', caption: 'Medium · 40 px' },
		{ size: 'lg', caption: 'Large · 48 px' }
	] as const;
</script>

{#snippet pencil()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M4 20h4L18.5 9.5a2.83 2.83 0 0 0-4-4L4 16v4ZM13.5 6.5l4 4"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet bookmark()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M6.5 4.5h11v15L12 15.5l-5.5 4v-15Z"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet bookmarkFilled()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M6.5 4.5h11v15L12 15.5l-5.5 4v-15Z"
			fill="currentColor"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet more()}
	<svg viewBox="0 0 24 24" fill="currentColor"
		><circle cx="5.5" cy="12" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle
			cx="18.5"
			cy="12"
			r="1.6"
		/></svg
	>
{/snippet}
{#snippet close()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M6.5 6.5l11 11M17.5 6.5l-11 11"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet send()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M12 19V5M6 11l6-6 6 6"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet plus()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M12 5v14M5 12h14"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet download()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet copy()}
	<svg viewBox="0 0 24 24" fill="none"
		><rect
			x="8.5"
			y="8.5"
			width="11"
			height="11"
			rx="2"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
		/><path
			d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
		/></svg
	>
{/snippet}
{#snippet moveColumn()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M19.5 4.5v15M4 12h11M11 8l4 4-4 4"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}
{#snippet calendar()}
	<svg viewBox="0 0 24 24" fill="none"
		><rect
			x="4"
			y="5.5"
			width="16"
			height="14"
			rx="2.5"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
		/><path
			d="M4 10h16M8.5 3.5v4M15.5 3.5v4M12 12.75v4M10 14.75h4"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linecap="round"
		/></svg
	>
{/snippet}
{#snippet pin()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M12 20.5s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0c0 4.9 6.5 10.5 6.5 10.5Z"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linejoin="round"
		/><circle
			cx="12"
			cy="10"
			r="2.25"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
		/></svg
	>
{/snippet}
{#snippet phone()}
	<svg viewBox="0 0 24 24" fill="none"
		><path
			d="M8.6 4H6a1.75 1.75 0 0 0-1.75 1.9c.6 7.3 6.5 13.2 13.85 13.85A1.75 1.75 0 0 0 20 18v-2.6l-3.9-1.6-1.8 2.1a11 11 0 0 1-5.6-5.6l2.1-1.8L8.6 4Z"
			stroke="currentColor"
			stroke-width="1.5"
			vector-effect="non-scaling-stroke"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}

{#snippet toolbar(focusEdit: boolean)}
	<div class="tools">
		<span data-focus={focusEdit ? '' : undefined}>
			<IconButton label={rtl ? 'تعديل البطاقة' : 'Edit card'} icon={pencil} />
		</span>
		<IconButton
			label={rtl ? 'إضافة إشارة مرجعية' : 'Bookmark card'}
			icon={bookmarked ? bookmarkFilled : bookmark}
			pressed={bookmarked}
			onclick={() => (bookmarked = !bookmarked)}
		/>
		<IconButton label={rtl ? 'خيارات أخرى' : 'More options'} icon={more} {...p} />
		<span class="sep" aria-hidden="true"></span>
		<IconButton label={rtl ? 'إغلاق اللوحة' : 'Close panel'} icon={close} variant="secondary" />
	</div>
{/snippet}

{#snippet heading()}
	<div class="heading">
		<p class="crumb">{rtl ? 'خارطة الربع الرابع · الآن' : 'Q4 roadmap · Now'}</p>
		<h2 class="title" id="{uid}-title">
			{rtl ? 'وصول الضيوف إلى الجداول الزمنية' : 'Guest access for timelines'}
		</h2>
	</div>
{/snippet}

<div class="stage" bind:this={stage} dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'rtl'}
		<section class="panel" aria-labelledby="{uid}-title">
			<header class="head">
				{@render heading()}
				{@render toolbar(true)}
			</header>
			<div class="body">
				<p class="text">
					{rtl
						? 'يتيح للضيوف التعليق على جدول زمني دون رؤية بقية اللوحة. مخطط له ضمن خطة الأعمال في نوفمبر.'
						: 'Lets guests comment on a timeline without seeing the rest of the board. Planned for the Business plan in November.'}
				</p>
				<dl class="meta">
					<div>
						<dt>{rtl ? 'المسؤول' : 'Owner'}</dt>
						<dd>{rtl ? 'فريق المنصة' : 'Platform team'}</dd>
					</div>
					<div>
						<dt>{rtl ? 'الموعد' : 'Due'}</dt>
						<dd>{rtl ? '14 نوفمبر' : '14 Nov'}</dd>
					</div>
				</dl>
			</div>
			<form class="composer" onsubmit={(event) => event.preventDefault()}>
				<label class="visually-hidden" for="{uid}-comment">{rtl ? 'تعليق' : 'Comment'}</label>
				<input
					class="field"
					id="{uid}-comment"
					placeholder={rtl ? 'أضف تعليقًا للفريق' : 'Add a comment for the team'}
				/>
				<IconButton
					label={rtl ? 'إرسال التعليق' : 'Send comment'}
					icon={send}
					variant="primary"
					type="submit"
				/>
			</form>
		</section>
	{:else if fixture.id === 'hint-visible'}
		<section class="panel" aria-labelledby="{uid}-title">
			<header class="head head--alone">
				{@render heading()}
				{@render toolbar(true)}
			</header>
		</section>
	{:else if fixture.id === 'sizes'}
		<div class="sizes">
			{#each sizes as { size, caption } (size)}
				<div class="size-row">
					<p class="caption">{caption}</p>
					<div class="row row--groups" class:size-row--sm={size === 'sm'}>
						<div class="group">
							<IconButton {size} label="New card" icon={plus} variant="primary" {...p} />
							<IconButton {size} label="Export as CSV" icon={download} variant="secondary" {...p} />
							<IconButton {size} label="More options" icon={more} {...p} />
						</div>
						<div class="group">
							<IconButton
								{size}
								shape="round"
								label="New card"
								icon={plus}
								variant="primary"
								{...p}
							/>
							<IconButton
								{size}
								shape="round"
								label="Export as CSV"
								icon={download}
								variant="secondary"
								{...p}
							/>
							<IconButton {size} shape="round" label="More options" icon={more} {...p} />
						</div>
					</div>
				</div>
			{/each}
		</div>
	{:else if fixture.id === 'pressed'}
		<div class="pressed">
			<p class="caption"></p>
			<p class="caption">Off</p>
			<p class="caption">On</p>
			{#each ['ghost', 'secondary', 'primary'] as const as variant (variant)}
				<p class="caption caption--row">{variant}</p>
				<IconButton label="Bookmark card" icon={bookmark} {variant} pressed={false} {...p} />
				<IconButton label="Bookmark card" icon={bookmarkFilled} {variant} pressed {...p} />
			{/each}
		</div>
	{:else if fixture.id === 'disabled'}
		<div class="archived">
			<div class="row">
				<IconButton label="Edit card" icon={pencil} {...p} />
				<IconButton label="Duplicate card" icon={copy} variant="secondary" {...p} />
				<IconButton label="New card" icon={plus} variant="primary" {...p} />
			</div>
			<p class="hint">This board is archived. Restore it to add or edit cards.</p>
		</div>
	{:else if fixture.id === 'edge-placement'}
		<div class="edge">
			<span data-focus>
				<IconButton label="Close panel" icon={close} {...p} />
			</span>
		</div>
	{:else if fixture.id === 'long-label'}
		<div class="row row--spaced">
			<IconButton label="Edit card" icon={pencil} />
			<span data-focus>
				<IconButton label="Move card" icon={moveColumn} {...p} />
			</span>
			<IconButton label="More options" icon={more} />
		</div>
	{:else if fixture.id === 'clinic'}
		<section class="panel panel--clinic" aria-labelledby="{uid}-visit">
			<div class="body">
				<p class="crumb">Next appointment · Harbourside Dental</p>
				<h2 class="title" id="{uid}-visit">Check-up and clean</h2>
				<p class="text">Tuesday 18 November at 9:30 am, 45 minutes. 12 Quay Street, level 2.</p>
				<div class="row row--actions">
					<IconButton label="Add to calendar" icon={calendar} variant="secondary" {...p} />
					<IconButton label="Get directions" icon={pin} variant="secondary" {...p} />
					<IconButton label="Call the clinic" icon={phone} variant="primary" {...p} />
				</div>
			</div>
		</section>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		container-type: inline-size;
		width: 100%;
		max-width: 36rem;
		color: #18181b;
	}
	.panel {
		border-radius: 12px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	.head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 12px 16px;
		padding: 16px 16px 0 24px;
		padding-inline: 24px 16px;
	}
	.head--alone {
		padding-block-end: 16px;
	}
	.heading {
		flex: 1 1 14rem;
		min-width: 0;
	}
	.tools {
		display: flex;
		align-items: center;
		/* 8 px, so a two-pixel ring two pixels out never touches the neighbouring button. */
		gap: 8px;
		margin-inline-start: auto;
	}
	.sep {
		width: 1px;
		height: 20px;
		margin-inline: 4px;
		background: rgb(0 0 0 / 0.1);
	}
	.crumb,
	.caption,
	.hint {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.title {
		margin: 8px 0 0;
		font-size: 18px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.title:dir(rtl) {
		letter-spacing: 0;
	}
	.body {
		padding: 12px 24px 24px;
	}
	.panel--clinic .body {
		padding-block-start: 24px;
	}
	/* Arabic sets wider; a tighter measure keeps lines under 70 characters. */
	.text:dir(rtl) {
		max-width: 26em;
	}
	.text {
		margin: 0;
		max-width: 30em;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.panel--clinic .text {
		margin-block-start: 8px;
	}
	.meta {
		display: flex;
		gap: 24px;
		margin: 16px 0 0;
		font-size: 13px;
		line-height: 1.35;
	}
	.meta dt {
		color: #71717a;
	}
	.meta dd {
		margin: 4px 0 0;
		font-weight: 500;
	}
	.composer {
		display: flex;
		gap: 8px;
		padding: 16px 24px;
		border-top: 1px solid rgb(0 0 0 / 0.08);
		background: #fafafa;
		border-radius: 0 0 12px 12px;
	}
	.field {
		flex: 1 1 auto;
		min-width: 0;
		height: 40px;
		padding-inline: 12px;
		border: 1px solid #d4d4d8;
		border-radius: 8px;
		background: #fff;
		font: inherit;
		font-size: 14px;
		color: #18181b;
	}
	.field::placeholder {
		color: #71717a;
	}
	.field:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.sizes {
		display: flex;
		flex-direction: column;
		gap: 24px;
	}
	.size-row {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
	.row--spaced {
		gap: 4px;
		margin-block-start: 48px;
	}
	.row--actions {
		margin-block-start: 24px;
		gap: 12px;
	}
	.pressed {
		display: grid;
		grid-template-columns: auto auto auto;
		justify-content: start;
		align-items: center;
		gap: 12px 24px;
	}
	.caption--row {
		text-transform: capitalize;
	}
	.archived {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.edge {
		margin-block-start: -40px;
	}
	.row--groups {
		gap: 16px 32px;
	}
	.group {
		display: flex;
		/* One column for the square triplets, so the circles line up across sizes. */
		min-width: 160px;
		align-items: center;
		gap: 8px;
	}
	/* DESIGN §3.7: 1.75 px strokes at 16 px, 1.5 px at 20 and 24 px. */
	.size-row--sm :global(svg [stroke]) {
		stroke-width: 1.75;
	}
	@media (pointer: coarse) {
		.field {
			height: 44px;
		}
	}
	/* Before the heading and toolbar would wrap, the toolbar takes its own top row, so a hint
	   rises into the margin above the panel instead of covering the title. */
	@container (max-width: 34rem) {
		.tools {
			order: -1;
			flex-basis: 100%;
			justify-content: flex-end;
		}
	}
	@media (max-width: 480px) {
		.head {
			padding-inline: 16px 12px;
		}
		.body,
		.composer {
			padding-inline: 16px;
		}
	}
</style>
