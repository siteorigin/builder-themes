<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A divider only means something between two pieces of content, so each fixture gets a scene:
	 * the sections a shape joins, or the column a rule or label sits in. The fixture's props go to
	 * the divider the scene is about; the copy around it is fixed per scene.
	 */
	const uid = $props.id();
	const subject = $derived(fixture.props);
	const rtl = $derived(fixture.id === 'rtl');
</script>

{#snippet intro(eyebrow: string, title: string, lede: string, display = false)}
	<p class="eyebrow">{eyebrow}</p>
	<h2 class={['title', display && 'title--display']}>{title}</h2>
	<p class="lede">{lede}</p>
{/snippet}

{#snippet band(tone: string, eyebrow: string, title: string, lede: string, display = false)}
	<section class="band" data-tone={tone}>
		<div class="measure">{@render intro(eyebrow, title, lede, display)}</div>
	</section>
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default'}
		{@render band(
			'default',
			'Timelines',
			'See every launch on one line',
			'Drag a milestone and every task that depends on it moves too. Guests can follow a timeline without taking a seat.',
			true
		)}
		<Subject {...subject} />
		{@render band(
			'muted',
			'Plans',
			'Starter is free for up to three people',
			'Team is $12 per seat per month and Business is $24. Guests are free on every plan.'
		)}
	{:else if fixture.id === 'slant-inverse'}
		{@render band(
			'default',
			'Guest access',
			'Share a board without sharing the workspace',
			'Clients see the timeline you choose, comment on it and nothing else. Revoke a guest from the board in one click.'
		)}
		<Subject {...subject} />
		{@render band(
			'inverse',
			'Start planning',
			'Bring your next launch into Halcyon',
			'Starter is free for up to three people. Import a roadmap from a spreadsheet in about a minute.'
		)}
	{:else if fixture.id === 'rtl'}
		{@render band(
			'default',
			'وصول الضيوف',
			'شارك لوحة دون مشاركة مساحة العمل',
			'يرى العملاء الجدول الزمني الذي تختاره ويعلّقون عليه فقط. ألغِ وصول أي ضيف بنقرة واحدة.'
		)}
		<Subject {...subject} />
		{@render band(
			'inverse',
			'ابدأ التخطيط',
			'انقل إطلاقك القادم إلى Halcyon',
			'خطة Starter مجانية لما يصل إلى ثلاثة أشخاص. استورد خارطة طريق من جدول بيانات في دقيقة تقريبًا.'
		)}
	{:else if fixture.id === 'clinic'}
		{@render band(
			'muted',
			'Opening hours',
			'Open six days, with late surgery on Thursdays',
			'Monday to Friday 8 am to 6 pm, Thursday until 8 pm, Saturday 9 am to 1 pm. Closed on public holidays.'
		)}
		<Subject {...subject} />
		{@render band(
			'default',
			'Toothache today?',
			'We keep two same-day appointments each morning',
			'Call 03 9421 5530 from 8 am. If both are taken, we will tell you where the nearest open emergency clinic is.'
		)}
	{:else if fixture.id === 'tones'}
		{@render band(
			'default',
			'Page to muted',
			'Boards for the work in flight',
			'Columns for each stage, cards for each task.'
		)}
		<Subject {...subject} fromTone="default" toTone="muted" />
		{@render band(
			'muted',
			'Muted to inverse',
			'Timelines for the dates that matter',
			'Milestones and the tasks that depend on them.'
		)}
		<Subject {...subject} fromTone="muted" toTone="inverse" />
		{@render band(
			'inverse',
			'Inverse to page',
			'Guests for everyone outside the team',
			'Clients follow along without a seat.'
		)}
		<Subject {...subject} fromTone="inverse" toTone="default" />
		{@render band('default', 'Back on the page', 'Plans from $12 per seat', 'Starter is free.')}
	{:else if fixture.id === 'spacing'}
		<section class="band" data-tone="default">
			<div class="measure">
				{#each ['sm', 'md', 'lg'] as size (size)}
					<p class="body">
						The paragraph above a divider at {size}.
					</p>
					<Subject {...subject} label="spacing {size}" spacing={size} />
				{/each}
				<p class="body">The paragraph below the last one.</p>
			</div>
		</section>
		{#each ['sm', 'md', 'lg'] as size (size)}
			{@render band('default', `Slant at ${size}`, 'The page tone', 'Above the shape.')}
			<Subject variant="slant" fromTone="default" toTone="muted" spacing={size} />
			{@render band('muted', `Slant at ${size}`, 'The muted tone', 'Below the shape.')}
		{/each}
	{:else if fixture.id === 'label-or'}
		<section class="band" data-tone="muted">
			<div class="panel" aria-labelledby="{uid}-signin" role="group">
				<h2 class="panel-title" id="{uid}-signin">Sign in to Halcyon</h2>
				<p class="panel-lede">Use the account your workspace was set up with.</p>
				<button class="button button--outline" type="button">Continue with Google</button>
				<Subject {...subject} />
				<label class="field-label" for="{uid}-email">Work email</label>
				<input class="field" id="{uid}-email" type="email" placeholder="you@company.com" />
				<button class="button button--solid" type="button">Email me a sign-in link</button>
			</div>
		</section>
	{:else if fixture.id === 'course'}
		<section class="band" data-tone="default">
			<div class="measure measure--reading">
				<p class="eyebrow">Weekend bread course</p>
				<h2 class="title">From flour to a crusted loaf</h2>
				<p class="body">
					Week 1 · Mixing and the first rise. We weigh, autolyse and mix a 75% hydration dough by
					hand, then fold it every 30 minutes while it rises.
				</p>
				<Subject {...subject} />
				<p class="body">
					Shaping a batard and a boule, then a cold proof overnight. You take two loaves home to
					bake the next morning, with a printed timetable for your own oven.
				</p>
			</div>
		</section>
	{:else}
		<section class="band" data-tone="default">
			<div class="measure measure--reading">
				<p class="eyebrow">Changelog</p>
				<h2 class="title">Release 4.2 · 12 September 2026</h2>
				<p class="body">
					Timelines now show weekends as shaded columns, and a milestone dragged onto a weekend
					snaps to the Friday before it. Guests can export a timeline as a PDF.
				</p>
				<Subject {...subject} />
				<h2 class="title">Release 4.1 · 29 August 2026</h2>
				<p class="body">
					Boards can be archived instead of deleted. An archived board keeps its history and its
					guest links stop working until you restore it.
				</p>
			</div>
		</section>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	/* Content spacing uses five values: 8, 16, 24, 32 and 64 px, plus section padding. */
	.scene {
		color: #18181b;
	}

	/* The tones match the divider's default surface tokens, so a shape joins them exactly. */
	.band {
		padding: 64px 16px;
	}
	@media (min-width: 640px) {
		.band {
			padding: 96px 24px;
		}
	}
	@media (min-width: 1024px) {
		.band {
			padding-inline: 32px;
		}
	}
	.band[data-tone='muted'] {
		background: #f4f4f5;
	}
	.band[data-tone='inverse'] {
		background: #09090b;
		color: #fafafa;
		/* The divider's label and rule follow the band it sits on. */
		--section-divider-muted: #a1a1aa;
		--section-divider-hairline: rgb(255 255 255 / 0.12);
	}
	.measure {
		max-width: 72rem;
		margin-inline: auto;
	}
	/* An article's divider spans its reading column, not the page. */
	.measure--reading {
		max-width: 30rem;
	}

	.eyebrow {
		margin: 0;
		font-size: 12px;
		line-height: 1.35;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	.title {
		max-width: 40rem;
		margin: 8px 0 0;
		font-size: 30px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede,
	.body {
		max-width: 30em;
		margin: 16px 0 0;
		font-size: 18px;
		line-height: 1.55;
		text-wrap: pretty;
		color: #52525b;
	}
	.body {
		font-size: 16px;
	}
	/* The scene's lead section: the one heading the thumbnail lands on. */
	.title--display {
		max-width: 44rem;
		font-size: 36px;
		line-height: 1.1;
		letter-spacing: -0.022em;
	}
	@media (min-width: 640px) {
		.title--display {
			font-size: 48px;
		}
	}
	.band[data-tone='inverse'] .eyebrow,
	.band[data-tone='inverse'] .lede {
		color: #a1a1aa;
	}
	.scene:dir(rtl) .eyebrow,
	.scene:dir(rtl) .title,
	.scene:dir(rtl) .title--display {
		letter-spacing: 0;
		text-transform: none;
	}

	/* Sign-in panel: the one floating surface, so it carries the featured shadow. */
	.panel {
		display: flex;
		flex-direction: column;
		max-width: 24rem;
		margin-inline: auto;
		padding: 32px;
		border-radius: 16px;
		background: #ffffff;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.08);
	}
	.panel-title {
		margin: 0;
		font-size: 20px;
		line-height: 1.3;
		font-weight: 600;
		letter-spacing: -0.015em;
	}
	.panel-lede {
		margin: 8px 0 24px;
		font-size: 14px;
		line-height: 1.5;
		color: #52525b;
	}
	.button {
		min-height: 44px;
		padding-inline: 16px;
		border-radius: 8px;
		font: inherit;
		font-size: 15px;
		font-weight: 500;
		cursor: pointer;
		transition: background-color 120ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* Control boundaries clear 3:1 on white (DESIGN §7 contrast check). */
	.button--outline {
		border: 1px solid rgb(24 24 27 / 0.48);
		background: #ffffff;
		color: #18181b;
	}
	.button--solid {
		margin-top: 16px;
		border: 0;
		background: #18181b;
		color: #ffffff;
	}
	@media (hover: hover) {
		.button--outline:hover {
			background: #f4f4f5;
		}
		.button--solid:hover {
			background: #3f3f46;
		}
	}
	.button:focus-visible,
	.field:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
	.field-label {
		font-size: 14px;
		font-weight: 500;
	}
	.field {
		min-height: 44px;
		margin-top: 8px;
		padding-inline: 12px;
		border: 1px solid rgb(24 24 27 / 0.48);
		border-radius: 8px;
		font: inherit;
		font-size: 15px;
	}
	.field::placeholder {
		color: #71717a;
	}
</style>
