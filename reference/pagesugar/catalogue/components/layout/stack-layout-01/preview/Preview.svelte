<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Stack, fixture }: Props = $props();

	type Gap = '0' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

	/**
	 * What each preset renders at, for the legend and the gaps scene. The two large steps open up
	 * at 640 px, so the scene leads with whichever value is on screen and notes the other.
	 */
	const SCALE: { gap: Gap; value: string; wide?: string }[] = [
		{ gap: '0', value: '0' },
		{ gap: 'xs', value: '4 px' },
		{ gap: 'sm', value: '8 px' },
		{ gap: 'md', value: '16 px' },
		{ gap: 'lg', value: '24 px', wide: '32 px' },
		{ gap: 'xl', value: '48 px', wide: '64 px' }
	];

	const INVITE = {
		en: {
			legend: 'Gap scale',
			from: 'from',
			below: 'below',
			legendNote: 'The outer stack uses lg. Its gaps are drawn in.',
			title: 'Invite guests to Q4 roadmap',
			body: 'Guests can open the timeline and leave comments. They can’t move work or see your other boards.',
			emailLabel: 'Email addresses',
			emailValue: 'ops@northwind.example, studio@ashgrove.example',
			emailHelp: 'Separate addresses with commas.',
			accessLabel: 'Access',
			access: ['Can comment', 'Can view'],
			action: 'Send 2 invites',
			note: 'Invite links expire after 14 days.'
		},
		ar: {
			legend: 'سلّم المسافات',
			from: 'من عرض',
			below: 'دون عرض',
			legendNote: 'المكدّس الخارجي يستخدم lg، ومسافاته مظلّلة.',
			title: 'ادعُ ضيوفًا إلى خارطة الربع الرابع',
			body: 'يمكن للضيوف فتح المخطط الزمني وترك تعليقات، لكن لا يمكنهم نقل المهام أو رؤية لوحاتك الأخرى.',
			emailLabel: 'عناوين البريد الإلكتروني',
			emailValue: 'ops@northwind.example, studio@ashgrove.example',
			emailHelp: 'افصل بين العناوين بفواصل.',
			accessLabel: 'الصلاحية',
			access: ['يمكنه التعليق', 'يمكنه العرض'],
			action: 'أرسل دعوتين',
			note: 'تنتهي صلاحية روابط الدعوة بعد ١٤ يومًا.'
		}
	};

	const POOL = [
		{
			title: 'Shower before you swim',
			body: 'Showers are by the changing rooms. It keeps the water clear and the chlorine low.'
		},
		{
			title: 'Keep to your lane’s pace',
			body: 'Slow, medium and fast lanes are marked at the shallow end. Swim on the left and pass on the right.'
		},
		{
			title: 'Under-8s with an adult in the water',
			body: 'One adult for every two children, within arm’s reach, at all times.'
		}
	];

	const STEPS = [
		{
			title: 'Open Share on the board',
			body: 'It sits at the end of the board’s toolbar, beside the view switcher.'
		},
		{
			title: 'Add guest email addresses',
			body: 'Guests need no Halcyon account. They sign in with a link sent to that address.'
		},
		{
			title: 'Choose comment or view only',
			body: 'You can change a guest’s access, or remove it, from the same menu at any time.'
		}
	];

	const ar = $derived(fixture.id === 'rtl');
	const copy = $derived(ar ? INVITE.ar : INVITE.en);
	const current = $derived((fixture.props.gap as Gap | undefined) ?? 'md');
	const uid = $props.id();
</script>

{#snippet measure(value: string, word: string)}
	<bdi dir="ltr">{value}</bdi> {word} <bdi dir="ltr">640 px</bdi>
{/snippet}

{#snippet value(step: (typeof SCALE)[number], note = true)}
	{#if step.wide}
		<span class="scale-value scale-value--narrow"><bdi dir="ltr">{step.value}</bdi></span>
		<span class="scale-value scale-value--wide"><bdi dir="ltr">{step.wide}</bdi></span>
		{#if note}
			<span class="scale-note scale-value--narrow">{@render measure(step.wide, copy.from)}</span>
			<span class="scale-note scale-value--wide">{@render measure(step.value, copy.below)}</span>
		{/if}
	{:else}
		<span class="scale-value"><bdi dir="ltr">{step.value}</bdi></span>
	{/if}
{/snippet}

{#snippet invite()}
	<!-- The fixture's stack parts the groups; each group is its own small-gap stack. -->
	<div class="panel panel--measured">
		<Stack {...fixture.props}>
			<Stack gap="sm" class="invite-group">
				<h2 class="panel-title" id="{uid}-title">{copy.title}</h2>
				<p class="panel-body">{copy.body}</p>
			</Stack>
			<Stack gap="sm" class="invite-group">
				<label class="label" for="{uid}-emails">{copy.emailLabel}</label>
				<input
					class="control"
					id="{uid}-emails"
					type="text"
					dir="ltr"
					value={copy.emailValue}
					aria-describedby="{uid}-emails-help"
				/>
				<p class="help" id="{uid}-emails-help">{copy.emailHelp}</p>
			</Stack>
			<Stack gap="sm" class="invite-group">
				<label class="label" for="{uid}-access">{copy.accessLabel}</label>
				<select class="control" id="{uid}-access">
					{#each copy.access as option (option)}<option>{option}</option>{/each}
				</select>
			</Stack>
			<div class="invite-group actions">
				<button class="button" type="button">{copy.action}</button>
				<p class="help">{copy.note}</p>
			</div>
		</Stack>
	</div>
{/snippet}

<div class="scene" dir={ar ? 'rtl' : undefined} lang={ar ? 'ar' : undefined}>
	{#if fixture.id === 'default' || fixture.id === 'rtl'}
		<div class="split">
			{@render invite()}
			<aside class="legend" aria-labelledby="{uid}-legend">
				<h2 class="legend-title" id="{uid}-legend">{copy.legend}</h2>
				<ul class="scale" role="list">
					{#each SCALE as step (step.gap)}
						<li class={['scale-row', step.gap === current && 'scale-row--current']}>
							<code class="scale-name">{step.gap}</code>
							{@render value(step)}
						</li>
					{/each}
				</ul>
				<p class="legend-note">{copy.legendNote}</p>
			</aside>
		</div>
	{:else if fixture.id === 'gaps'}
		<div class="head">
			<h2 class="heading">Six gaps, one scale</h2>
			<p class="lede">
				Each step is at least three times the step two below it, so a stack inside a stack reads as
				a group.
			</p>
		</div>
		<ul class="ladder" role="list">
			{#each SCALE as step (step.gap)}
				<li class="rung">
					<p class="rung-label">
						<code class="scale-name">{step.gap}</code>
						{@render value(step, false)}
					</p>
					<div class="measured">
						<Stack {...fixture.props} gap={step.gap}>
							<span class="bar"></span>
							<span class="bar"></span>
							<span class="bar"></span>
						</Stack>
					</div>
					{#if step.wide}
						<p class="rung-wide">
							<span class="scale-value--narrow">{@render measure(step.wide, copy.from)}</span>
							<span class="scale-value--wide">{@render measure(step.value, copy.below)}</span>
						</p>
					{/if}
				</li>
			{/each}
		</ul>
	{:else if fixture.id === 'align-start' || fixture.id === 'single'}
		<div class="panel panel--narrow">
			<Stack {...fixture.props}>
				<h2 class="panel-title">Check-up and clean</h2>
				{#if fixture.id === 'align-start'}
					<p class="panel-body">
						Tuesday 14 October at 9:30 am, Harbour Street Dental. Bring your insurance card if your
						details have changed.
					</p>
					<span class="badge">45 minutes</span>
					<button class="button button--secondary" type="button">Change time</button>
				{/if}
			</Stack>
		</div>
	{:else if fixture.id === 'align-center'}
		<div class="empty-frame">
			<Stack {...fixture.props}>
				<svg class="mark" viewBox="0 0 24 24" aria-hidden="true">
					<circle cx="9" cy="8" r="3.25" />
					<path d="M3.75 19c.6-3 2.7-4.75 5.25-4.75S13.65 16 14.25 19" />
					<path d="M18 8.5v5M15.5 11h5" />
				</svg>
				<p class="empty-text">
					No guests on this board yet. Invite someone to review the timeline without editing it.
				</p>
				<button class="button" type="button">Invite guests</button>
			</Stack>
		</div>
	{:else if fixture.id === 'align-end'}
		<div class="panel panel--narrow">
			<h2 class="panel-title">Your order</h2>
			<ul class="order" role="list">
				<li><span>Country sourdough × 2</span><span class="num">$19.00</span></li>
				<li><span>Seeded rye</span><span class="num">$8.00</span></li>
				<li><span>Cinnamon knot</span><span class="num">$4.00</span></li>
			</ul>
			<Stack {...fixture.props}>
				<p class="total">Total <span class="num">$31.00</span></p>
				<p class="help">Pick up Saturday from 8 am, Mill Lane Bakery</p>
				<button class="button button--spaced" type="button">Place order</button>
			</Stack>
		</div>
	{:else if fixture.id === 'as-list'}
		<div class="rail-split">
			<div class="head head--rail">
				<h2 class="heading" id="{uid}-pool">Before you swim</h2>
				<p class="lede">
					Northside Community Pool. Lifeguards are on deck whenever the pool is open.
				</p>
			</div>
			<Stack {...fixture.props} aria-labelledby="{uid}-pool">
				{#each POOL as rule (rule.title)}
					<li class="item">
						<h3 class="item-title">{rule.title}</h3>
						<p class="panel-body">{rule.body}</p>
					</li>
				{/each}
			</Stack>
		</div>
	{:else if fixture.id === 'ordered'}
		<div class="rail-split">
			<div class="head head--rail">
				<h2 class="heading" id="{uid}-steps">Share a board with guests</h2>
				<p class="lede">Three steps, all from the board you want to share.</p>
			</div>
			<Stack {...fixture.props} aria-labelledby="{uid}-steps">
				{#each STEPS as step, i (step.title)}
					<li class="step">
						<span class="step-number" aria-hidden="true">{i + 1}</span>
						<div>
							<h3 class="item-title">{step.title}</h3>
							<p class="panel-body">{step.body}</p>
						</div>
					</li>
				{/each}
			</Stack>
		</div>
	{:else if fixture.id === 'section'}
		<div class="rail-split">
			<div class="head head--rail">
				<h2 class="heading" id="{uid}-volunteer">Volunteer at Riverside Food Bank</h2>
				<p class="lede">
					Shifts run every day but Sunday. Come once or every week; there is no minimum.
				</p>
			</div>
			<Stack {...fixture.props} aria-labelledby="{uid}-volunteer">
				<div class="item">
					<h3 class="item-title">Saturday sort</h3>
					<p class="panel-body">
						Check dates and sort donations into family parcels. 9 am to noon, in the warehouse on
						Quay Road.
					</p>
				</div>
				<div class="item">
					<h3 class="item-title">Weekday deliveries</h3>
					<p class="panel-body">
						Drive parcels to people who can’t reach us. You need a full licence and two hours, any
						weekday from 10 am.
					</p>
				</div>
				<div class="item">
					<h3 class="item-title">Winter coat drive</h3>
					<p class="panel-body">
						Through November, sizing and hanging donated coats for the Saturday handout. No
						experience needed.
					</p>
				</div>
			</Stack>
		</div>
	{:else if fixture.id === 'long-content'}
		<div class="panel panel--narrow">
			<Stack {...fixture.props}>
				<h2 class="panel-title">Recent attachments</h2>
				<p class="token">halcyon-roadmap-export-2026-09-12-final-v4-approved-by-planning.csv</p>
				<a
					class="token link"
					href="https://status.halcyon.example/incidents/2026-09-03-timeline-sync-delay"
					>https://status.halcyon.example/incidents/2026-09-03-timeline-sync-delay</a
				>
				<p class="help">Attached to Q4 roadmap · 12 Sep 2026</p>
			</Stack>
		</div>
	{:else if fixture.id === 'empty'}
		<div class="empty-frame">
			<Stack {...fixture.props}></Stack>
			<p class="empty-text">Nothing is attached yet. Files added to a board appear here.</p>
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.scene {
		box-sizing: border-box;
		width: 100%;
		max-width: 72rem;
		margin: 0 auto;
		padding: 48px 16px 64px;
		color: #18181b;
	}
	@media (min-width: 640px) {
		.scene {
			padding: 64px 24px 80px;
		}
	}
	@media (min-width: 1024px) {
		.scene {
			padding-inline: 32px;
		}
	}
	.scene[dir='rtl'] * {
		letter-spacing: 0 !important;
	}

	.split {
		display: grid;
		gap: 32px;
	}
	@media (min-width: 768px) {
		.split {
			grid-template-columns: minmax(0, 32rem) 16rem;
			justify-content: center;
			align-items: start;
			gap: 48px;
		}
	}

	.legend-title {
		margin: 0 0 12px;
		font-size: 12px;
		line-height: 1.35;
		font-weight: 500;
		color: #71717a;
	}
	.scale {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid rgb(0 0 0 / 0.08);
	}
	/* Token, value and note on a grid, so the note sits in the value column with no nudging. */
	.scale-row {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		align-items: baseline;
		column-gap: 12px;
		padding-block: 8px;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
	}
	.scale-row--current {
		color: #18181b;
		font-weight: 500;
	}
	.scale-name {
		min-inline-size: 2.5rem;
		font-family: ui-monospace, 'JetBrains Mono', monospace;
		font-size: 13px;
		font-weight: inherit;
	}
	.scale-value {
		font-variant-numeric: tabular-nums;
	}
	/* The large steps change at 640 px; the scene shows the value on screen and notes the other. */
	.scale-note {
		grid-column: 2;
		font-size: 12px;
		line-height: 1.35;
		font-weight: 400;
		color: #71717a;
	}
	.scale-value--wide {
		display: none;
	}
	@media (min-width: 640px) {
		.scale-value--narrow {
			display: none;
		}
		.scale-value--wide {
			display: inline;
		}
	}
	.legend-note {
		text-wrap: pretty;
		margin: 12px 0 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}

	.panel {
		box-sizing: border-box;
		padding: 24px;
		border-radius: 16px;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.06),
			0 1px 2px rgb(0 0 0 / 0.04);
	}
	@media (min-width: 640px) {
		.panel {
			padding: 32px;
		}
	}
	.panel--narrow {
		max-width: 28rem;
		margin-inline: auto;
	}
	/* The outer stack's gaps, drawn as a quiet hatch behind its children. */
	.panel--measured > :global(.stack-layout),
	.measured > :global(.stack-layout) {
		background: repeating-linear-gradient(-45deg, rgb(0 0 0 / 0.07) 0 1px, transparent 1px 6px);
	}
	.panel--measured :global(.invite-group) {
		background: #fff;
	}
	.panel-title {
		margin: 0;
		font-size: 18px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}
	.panel-body {
		margin: 0;
		max-inline-size: 30em;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	.label {
		font-size: 14px;
		line-height: 1.35;
		font-weight: 500;
	}
	.control {
		box-sizing: border-box;
		inline-size: 100%;
		block-size: 44px;
		padding-inline: 12px;
		border: 1px solid rgb(0 0 0 / 0.44);
		border-radius: 8px;
		background: #fff;
		font: inherit;
		font-size: 14px;
		color: #18181b;
	}
	.control:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.help {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 16px;
	}
	.button {
		block-size: 44px;
		padding-inline: 16px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #fff;
		font: inherit;
		font-size: 14px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.button:active {
		transform: scale(0.98);
	}
	@media (prefers-reduced-motion: reduce) {
		.button {
			transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.button:active {
			transform: none;
		}
	}
	/* Every target in the scene clears 44 px, the touch floor, inside the 40 to 48 px marketing range. */
	.link {
		display: block;
		min-block-size: 44px;
	}
	@media (hover: hover) {
		.button:hover {
			background: #3f3f46;
		}
		.button--secondary:hover {
			background: #f4f4f5;
		}
	}
	.button:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.button--secondary {
		background: #fff;
		color: #18181b;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.44);
	}
	.button--spaced {
		margin-block-start: 12px;
	}
	.badge {
		padding: 4px 8px;
		border-radius: 6px;
		background: #f4f4f5;
		font-size: 12px;
		line-height: 1.35;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}

	.head {
		margin-block-end: 32px;
		max-width: 42rem;
	}
	.heading {
		margin: 0;
		font-size: 24px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
		margin: 12px 0 0;
		max-inline-size: 32rem;
		font-size: 16px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}
	/* Lists and sections: the introduction as a rail beside the stack, never a stranded column. */
	.rail-split {
		display: grid;
		gap: 32px;
	}
	@media (min-width: 1024px) {
		.rail-split {
			grid-template-columns: 18rem minmax(0, 36rem);
			gap: 64px;
			align-items: start;
		}
		.head--rail {
			margin: 0;
		}
	}
	.item,
	.step {
		margin: 0;
	}
	.item-title {
		margin: 0 0 4px;
		font-size: 16px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.step {
		display: flex;
		gap: 16px;
	}
	.step-number {
		display: grid;
		flex: none;
		place-items: center;
		inline-size: 24px;
		block-size: 24px;
		border-radius: 9999px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
		font-size: 12px;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
	}

	.ladder {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 32px 16px;
		margin: 0;
		padding: 0;
		list-style: none;
		align-items: start;
	}
	@media (min-width: 768px) {
		.ladder {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.ladder {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}
	.rung-label {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin: 0 0 12px;
		font-size: 14px;
		line-height: 1.5;
	}
	.rung-label .scale-name {
		min-inline-size: 0;
		font-weight: 500;
	}
	.rung-label .scale-value {
		color: #52525b;
	}
	.rung-wide {
		margin: 8px 0 0;
		font-size: 12px;
		line-height: 1.35;
		color: #71717a;
	}
	.bar {
		display: block;
		block-size: 24px;
		border-radius: 6px;
		background: #fff;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
	}

	.empty-frame {
		box-sizing: border-box;
		max-width: 32rem;
		margin-inline: auto;
		padding: 48px 24px;
		border: 1px dashed rgb(0 0 0 / 0.12);
		border-radius: 16px;
		text-align: center;
	}
	.mark {
		inline-size: 24px;
		block-size: 24px;
		fill: none;
		stroke: #52525b;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.empty-text {
		margin: 0 auto;
		max-inline-size: 24rem;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
		text-wrap: pretty;
	}

	.order {
		margin: 16px 0;
		padding: 0 0 16px;
		list-style: none;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}
	.order li {
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding-block: 4px;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
	}
	.num {
		font-variant-numeric: tabular-nums;
		color: #18181b;
	}
	.total {
		margin: 0;
		font-size: 16px;
		line-height: 1.5;
		font-weight: 600;
	}
	.total .num {
		margin-inline-start: 12px;
	}

	.token {
		margin: 0;
		font-size: 14px;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}
	/* No resting underline outside prose; it appears on hover and focus. */
	.link {
		color: #18181b;
		text-decoration: none;
		text-underline-offset: 3px;
		text-decoration-color: rgb(0 0 0 / 0.32);
		border-radius: 4px;
	}
	@media (hover: hover) {
		.link:hover {
			text-decoration-line: underline;
		}
	}
	.link:focus-visible {
		text-decoration-line: underline;
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
</style>
