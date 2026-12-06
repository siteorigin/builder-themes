<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	// The fixture decides whether the scene starts open; the scene then owns it.
	// svelte-ignore state_referenced_locally
	let open = $state(Boolean(fixture.props.open));

	const id = $derived(fixture.id);
	const rtl = $derived(id === 'rtl');
	const clinic = $derived(id === 'no-description');
	const pending = $derived(id === 'pending');
	const invite = $derived(['default', 'closed', 'pending', 'rtl'].includes(id));

	/*
	 * The dialog renders at the end of <body>, outside this scene, so it takes its direction
	 * from the document the way it would in a real right-to-left site.
	 */
	$effect(() => {
		if (!rtl) return;
		const html = document.documentElement;
		const saved = { dir: html.dir, lang: html.lang };
		html.dir = 'rtl';
		html.lang = 'ar';
		return () => {
			html.dir = saved.dir;
			html.lang = saved.lang;
		};
	});

	const triggerLabel = $derived(
		rtl
			? 'دعوة'
			: id === 'long-content'
				? 'Notifications'
				: id === 'size-sm'
					? 'Rename'
					: id === 'size-lg'
						? 'Shortcuts'
						: id === 'full-mobile'
							? 'Import'
							: clinic
								? 'Book a visit'
								: 'Invite'
	);

	const columns = $derived(
		rtl
			? [
					{
						name: 'قائمة الانتظار',
						cards: ['تسعير المقاعد السنوي', 'تصدير الجدول الزمني إلى PDF']
					},
					{ name: 'قيد التنفيذ', cards: ['دعوات الضيوف', 'تذكير بمواعيد الاستحقاق'] },
					{ name: 'مراجعة', cards: ['عرض التقويم الربعي'] }
				]
			: [
					{ name: 'Backlog', cards: ['Yearly billing for seats', 'Export a timeline to PDF'] },
					{ name: 'Doing', cards: ['Guest invites by link', 'Due date reminders'] },
					{ name: 'Review', cards: ['Quarter view on timelines'] }
				]
	);

	const notifications = [
		{
			group: 'Cards',
			rows: [
				['Assigned to me', 'When someone gives you a card or adds you to one.', true],
				['Mentioned in a comment', 'When someone writes @ and your name.', true],
				['Due date changes', 'When a card you own moves to a new date.', true],
				['Moved to Done', 'When a card you own is finished.', false],
				['New comments', 'On cards you own or follow.', false]
			]
		},
		{
			group: 'Board',
			rows: [
				['Someone joins', 'When a member or guest accepts an invite.', true],
				['Guest comments', 'When a guest comments anywhere on the board.', true],
				['Columns change', 'When a column is added, renamed or removed.', false],
				['Board archived', 'When an owner archives Roadmap 2027.', true]
			]
		},
		{
			group: 'Summaries',
			rows: [
				['Daily summary', 'Cards due today, sent at 9:00 in your time zone.', false],
				['Friday recap', 'What moved this week, sent at 16:00 on Fridays.', true]
			]
		}
	] as const;

	const shortcuts = [
		{
			group: 'Boards',
			rows: [
				['New card', ['C']],
				['Edit the open card', ['E']],
				['Move card to the next column', ['⇧', '→']],
				['Assign to me', ['I']],
				['Search this board', ['/']]
			]
		},
		{
			group: 'Timelines',
			rows: [
				['Switch to timeline', ['G', 'T']],
				['Change the zoom', ['1', '2', '3']],
				['Jump to today', ['.']],
				['Move a bar by one day', ['⌥', '←']],
				['Show this list', ['?']]
			]
		}
	] as const;

	const mapping = [
		['Title', 'Guest invites by link', 'Title'],
		['Notes', 'Share a board with one link and no sign-up', 'Description'],
		['Owner', 'Design', 'Assignee'],
		['Status', 'Doing', 'Column'],
		['Start', '2027-01-18', 'Start date'],
		['Due', '2027-02-12', 'Due date'],
		['Tags', 'growth, guests', 'Labels'],
		['Priority', 'High', 'Priority'],
		['Quarter', 'Q1 2027', 'Timeline lane'],
		['Estimate', '3', 'Skip column'],
		['Link', 'docs.halcyon.example/guests', 'Skip column']
	] as const;
	const fields = [
		'Title',
		'Description',
		'Assignee',
		'Column',
		'Start date',
		'Due date',
		'Labels',
		'Priority',
		'Timeline lane',
		'Skip column'
	];
</script>

{#snippet trigger({ props }: { props: Record<string, unknown> })}
	<button {...props} type="button" class="btn btn-primary">{triggerLabel}</button>
{/snippet}

{#snippet inviteBody()}
	{#if rtl}
		<div class="stack">
			<div class="field">
				<label for="invite-emails-ar">عناوين البريد الإلكتروني</label>
				<input
					id="invite-emails-ar"
					type="email"
					multiple
					dir="ltr"
					placeholder="name@company.com"
					aria-describedby="invite-emails-ar-help"
				/>
				<p class="help" id="invite-emails-ar-help">افصل بين العناوين بفاصلة.</p>
			</div>
			<fieldset class="field">
				<legend>الدور</legend>
				<div class="rows">
					<label class="row">
						<input type="radio" name="role-ar" value="member" checked />
						<span>
							<span class="row-title">عضو</span>
							<span class="row-note"
								>تعديل البطاقات واللوحات والجداول الزمنية. 12&nbsp;دولارًا&nbsp;شهريًا.</span
							>
						</span>
					</label>
					<label class="row">
						<input type="radio" name="role-ar" value="guest" />
						<span>
							<span class="row-title">ضيف</span>
							<span class="row-note">التعليق على هذه اللوحة فقط. مجانًا.</span>
						</span>
					</label>
				</div>
			</fieldset>
		</div>
	{:else}
		<div class="stack">
			<div class="field">
				<label for="invite-emails-{id}">Email addresses</label>
				<input
					id="invite-emails-{id}"
					type="email"
					multiple
					placeholder="name@company.com"
					aria-describedby="invite-emails-{id}-help"
					disabled={pending}
					value={pending ? 'design@northwind.example' : undefined}
				/>
				<p class="help" id="invite-emails-{id}-help">Separate addresses with commas.</p>
			</div>
			<fieldset class="field" disabled={pending}>
				<legend>Role</legend>
				<div class="rows">
					<label class="row">
						<input type="radio" name="role-{id}" value="member" checked />
						<span>
							<span class="row-title">Member</span>
							<span class="row-note">Edits cards, boards and timelines. $12&nbsp;a&nbsp;month.</span
							>
						</span>
					</label>
					<label class="row">
						<input type="radio" name="role-{id}" value="guest" />
						<span>
							<span class="row-title">Guest</span>
							<span class="row-note">Comments on Roadmap 2027 only. Free.</span>
						</span>
					</label>
				</div>
			</fieldset>
		</div>
	{/if}
{/snippet}

{#snippet notificationsBody()}
	<div class="groups">
		{#each notifications as section (section.group)}
			<fieldset class="field">
				<legend>{section.group}</legend>
				<div class="rows">
					{#each section.rows as [label, note, checked] (label)}
						<label class="row">
							<input type="checkbox" {checked} />
							<span>
								<span class="row-title">{label}</span>
								<span class="row-note">{note}</span>
							</span>
						</label>
					{/each}
				</div>
			</fieldset>
		{/each}
	</div>
{/snippet}

{#snippet renameBody()}
	<div class="field">
		<label for="board-name">Board name</label>
		<input id="board-name" type="text" value="Roadmap 2027" />
	</div>
{/snippet}

{#snippet shortcutsBody()}
	<div class="shortcuts">
		{#each shortcuts as section (section.group)}
			<section>
				<h3 class="legend">{section.group}</h3>
				<dl class="rows">
					{#each section.rows as [label, keys] (label)}
						<div class="shortcut">
							<dt>{label}</dt>
							<dd>
								{#each keys as key (key)}<kbd class:symbol={!/\w/.test(key)}>{key}</kbd>{/each}
							</dd>
						</div>
					{/each}
				</dl>
			</section>
		{/each}
	</div>
{/snippet}

{#snippet importBody()}
	<div class="table-frame">
		<table>
			<thead>
				<tr>
					<th scope="col">Column in file</th>
					<th scope="col" class="sample">First row</th>
					<th scope="col">Card field</th>
				</tr>
			</thead>
			<tbody>
				{#each mapping as [column, sample, field] (column)}
					<tr>
						<th scope="row">
							{column}
							<span class="sample-inline">{sample}</span>
						</th>
						<td class="sample">{sample}</td>
						<td>
							<select aria-label="Card field for {column}" value={field}>
								{#each fields as option (option)}
									<option value={option}>{option}</option>
								{/each}
							</select>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/snippet}

{#snippet clinicBody()}
	<div class="stack">
		<div class="field">
			<label for="visit-reason">Reason for the visit</label>
			<select id="visit-reason">
				<option>Check-up and clean</option>
				<option>Tooth pain or sensitivity</option>
				<option>Chipped or broken tooth</option>
				<option>Whitening consultation</option>
			</select>
		</div>
		<fieldset class="field">
			<legend>Best time for you</legend>
			<div class="rows">
				<label class="row">
					<input type="radio" name="visit-time" value="morning" checked />
					<span>
						<span class="row-title">Morning</span>
						<span class="row-note">8:00 to 12:00, Monday to Saturday.</span>
					</span>
				</label>
				<label class="row">
					<input type="radio" name="visit-time" value="afternoon" />
					<span>
						<span class="row-title">Afternoon</span>
						<span class="row-note">13:00 to 18:30, Monday to Friday.</span>
					</span>
				</label>
			</div>
		</fieldset>
		<div class="field">
			<label for="visit-phone">Phone number</label>
			<input id="visit-phone" type="tel" autocomplete="tel" aria-describedby="visit-phone-help" />
			<p class="help" id="visit-phone-help">We call within one working day to agree a time.</p>
		</div>
	</div>
{/snippet}

{#snippet body()}
	{#if invite}
		{@render inviteBody()}
	{:else if id === 'long-content'}
		{@render notificationsBody()}
	{:else if id === 'size-sm'}
		{@render renameBody()}
	{:else if id === 'size-lg'}
		{@render shortcutsBody()}
	{:else if id === 'full-mobile'}
		{@render importBody()}
	{:else if clinic}
		{@render clinicBody()}
	{/if}
{/snippet}

{#snippet footer({ close }: { close: () => void })}
	{#if id === 'full-mobile'}
		<p class="footnote">48 rows, 9 of 11 columns matched</p>
		<button type="button" class="btn btn-secondary" onclick={close}>Cancel</button>
		<button type="button" class="btn btn-primary" onclick={close}>Import 48 cards</button>
	{:else if rtl}
		<button type="button" class="btn btn-secondary" onclick={close}>إلغاء</button>
		<button type="button" class="btn btn-primary" onclick={close}>إرسال الدعوات</button>
	{:else if pending}
		<button type="button" class="btn btn-secondary" aria-disabled="true">Cancel</button>
		<button type="button" class="btn btn-primary" aria-disabled="true">
			<!-- Both labels share one cell, so the button holds its width while it reads Sending. -->
			<span class="hold">
				<span class="ghost" aria-hidden="true">Send invites</span>
				<span class="pending-label">
					<svg class="spinner" viewBox="0 0 16 16" fill="none" aria-hidden="true">
						<circle
							cx="8"
							cy="8"
							r="6"
							stroke="currentColor"
							stroke-opacity=".3"
							stroke-width="1.75"
						/>
						<path
							d="M14 8a6 6 0 0 0-6-6"
							stroke="currentColor"
							stroke-width="1.75"
							stroke-linecap="round"
						/>
					</svg>
					Sending
				</span>
			</span>
		</button>
	{:else}
		<button type="button" class="btn btn-secondary" onclick={close}>Cancel</button>
		<button type="button" class="btn btn-primary" onclick={close}>
			{id === 'long-content'
				? 'Save'
				: id === 'size-sm'
					? 'Rename'
					: clinic
						? 'Send request'
						: 'Send invites'}
		</button>
	{/if}
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	<header class="bar">
		<div class="brand">
			{#if clinic}
				<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
					<rect x="2" y="2" width="20" height="20" rx="6" fill="currentColor" />
					<path
						d="M8.5 7.5c1.2-.8 2.3-.5 3.5.2 1.2-.7 2.3-1 3.5-.2 1.3 1 1 3.3.3 5.3l-.8 4.2h-1.3l-1-3.6h-1.4L10.3 17H9l-.8-4.2c-.7-2-1-4.3.3-5.3z"
						fill="#fff"
					/>
				</svg>
				<span>Riverside Dental</span>
			{:else}
				<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
					<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z" fill="currentColor" />
					<path d="M12 7l4.5 2.6v4.8L12 17l-4.5-2.6V9.6z" fill="#fff" />
				</svg>
				<span class="crumb">{rtl ? 'خارطة طريق 2027' : 'Roadmap 2027'}</span>
			{/if}
		</div>
		<Subject
			{...fixture.props}
			bind:open
			{trigger}
			children={body}
			footer={id === 'size-lg' ? undefined : footer}
		/>
	</header>

	{#if clinic}
		<main class="page">
			<p class="eyebrow">Check-ups and hygiene</p>
			<h1>A check-up and clean in one 45-minute visit</h1>
			<p class="lede">
				Our hygienists see new and returning patients six days a week. Request a time and we call
				you back to confirm it.
			</p>
		</main>
	{:else}
		<main class="board">
			{#each columns as column (column.name)}
				<section class="column">
					<h2>{column.name}</h2>
					{#each column.cards as card (card)}
						<p class="card">{card}</p>
					{/each}
				</section>
			{/each}
		</main>
	{/if}
</div>

<style>
	/* The scene is one viewport of the site the dialog opens over. */
	.scene {
		display: flex;
		flex-direction: column;
		height: 100dvh;
		min-height: 720px;
		overflow: hidden;
		background: #fff;
		color: #18181b;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 4rem;
		padding-inline: 1rem;
		border-block-end: 1px solid rgb(0 0 0 / 0.08);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-width: 0;
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: -0.011em;
	}
	.brand span {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.mark {
		flex-shrink: 0;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: 1rem;
		width: 100%;
		max-width: 72rem;
		margin-inline: auto;
		padding: 1.5rem 1rem;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.75rem;
		border-radius: 0.75rem;
		background: #fafafa;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.06);
	}
	.column h2 {
		padding: 0.25rem;
		font-size: 0.8125rem;
		font-weight: 500;
		color: #52525b;
	}
	.card {
		padding: 0.75rem;
		border-radius: 0.5rem;
		background: #fff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.06),
			0 1px 2px rgb(0 0 0 / 0.04);
		font-size: 0.875rem;
		line-height: 1.25rem;
	}
	.page {
		width: 100%;
		max-width: 72rem;
		margin-inline: auto;
		padding: 4rem 1rem;
	}
	.eyebrow {
		font-size: 0.75rem;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	h1 {
		margin-top: 0.5rem;
		max-width: 40rem;
		font-size: 2.25rem;
		line-height: 1.15;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.lede {
		margin-top: 1rem;
		max-width: 36rem;
		font-size: 1.125rem;
		line-height: 1.6;
		color: #52525b;
		text-wrap: pretty;
	}
	.scene:dir(rtl) :is(.brand, .eyebrow, h1) {
		letter-spacing: 0;
	}
	@media (min-width: 640px) {
		.bar,
		.page,
		.board {
			padding-inline: 1.5rem;
		}
		.page {
			padding-block: 6rem;
		}
	}

	/*
	 * What the consumer puts inside the dialog: app-density fields and buttons that take the
	 * dialog's tokens, so they follow its palette. 36 px under a mouse, 44 px for a finger.
	 */
	.stack,
	.groups {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.field > label,
	legend,
	.legend {
		padding: 0;
		font-size: 0.875rem;
		line-height: 1.25rem;
		font-weight: 500;
		color: var(--_ink);
	}
	legend {
		margin-block-end: 0.5rem;
	}
	.legend {
		margin-block-end: 0.5rem;
	}
	input[type='email'],
	input[type='text'],
	input[type='tel'],
	select {
		width: 100%;
		min-height: 2.25rem;
		padding: 0.5rem 0.75rem;
		/* 3:1 against the surface in either palette, the floor for a control's boundary. */
		border: 1px solid color-mix(in srgb, var(--_ink) 48%, transparent);
		border-radius: 0.5rem;
		background: var(--_surface);
		color: var(--_ink);
		font: inherit;
		font-size: 0.875rem;
		line-height: 1.25rem;
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* Drawn, not native, so the arrow and field follow the dialog's surface in either palette. */
	select {
		appearance: none;
		padding-inline-end: 2.25rem;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none'%3E%3Cpath d='M4 6l4 4 4-4' stroke='%2371717a' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
		background-repeat: no-repeat;
		background-position: right 0.75rem center;
		background-size: 1rem;
	}
	select:dir(rtl) {
		background-position: left 0.75rem center;
	}
	/* Autofill paints its own fill in Blink and WebKit; pin it to the field's tokens in either palette. */
	input:-webkit-autofill {
		-webkit-text-fill-color: var(--_ink);
		caret-color: var(--_ink);
		box-shadow: inset 0 0 0 2rem var(--_surface);
	}
	input::placeholder {
		color: var(--_muted);
	}
	input:focus-visible,
	select:focus-visible {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
	}
	/* A held value stays readable: muted ink on the raised fill, never fainter than a placeholder. */
	input:disabled {
		color: var(--_muted);
		background: var(--_raised);
		border-color: color-mix(in srgb, var(--_ink) 24%, transparent);
	}
	:global(html[dir='rtl']) input[dir='ltr'] {
		text-align: right;
	}
	.help {
		font-size: 0.8125rem;
		line-height: 1.125rem;
		color: var(--_muted);
		text-wrap: pretty;
	}
	.rows {
		display: flex;
		flex-direction: column;
		margin: 0;
		border-radius: 0.5rem;
		box-shadow: inset 0 0 0 1px var(--_hairline);
	}
	.row {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		padding: 0.75rem;
		cursor: pointer;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.row + .row,
	.shortcut + .shortcut {
		border-block-start: 1px solid var(--_hairline);
	}
	.row:hover {
		background: var(--_fill);
	}
	fieldset:disabled .row {
		cursor: not-allowed;
	}
	fieldset:disabled .row:hover {
		background: none;
	}
	.row > span {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.row-title {
		font-size: 0.875rem;
		line-height: 1.25rem;
		font-weight: 500;
		color: var(--_ink);
	}
	.row-note {
		font-size: 0.8125rem;
		line-height: 1.125rem;
		color: var(--_muted);
		text-wrap: pretty;
	}
	/* Radios and checkboxes drawn from the tokens, level with the first line of their label. */
	.row input {
		appearance: none;
		flex-shrink: 0;
		display: grid;
		place-content: center;
		width: 1rem;
		height: 1rem;
		margin: 0.125rem 0 0;
		border: 1px solid color-mix(in srgb, var(--_ink) 48%, transparent);
		background: var(--_surface);
		cursor: inherit;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.row input[type='radio'] {
		border-radius: 9999px;
	}
	.row input[type='checkbox'] {
		border-radius: 0.25rem;
	}
	.row input:checked {
		border-color: var(--_accent);
		background: var(--_accent);
	}
	.row input[type='radio']:checked::after {
		content: '';
		width: 0.375rem;
		height: 0.375rem;
		border-radius: 9999px;
		background: var(--_on-accent);
	}
	.row input[type='checkbox']:checked::after {
		content: '';
		width: 0.3125rem;
		height: 0.5625rem;
		margin-block-start: -0.125rem;
		border: solid var(--_on-accent);
		border-width: 0 1.5px 1.5px 0;
		rotate: 45deg;
	}
	.row input:focus-visible {
		outline: 2px solid var(--_accent);
		outline-offset: 2px;
	}
	.row input:disabled {
		opacity: 0.6;
	}

	.shortcuts {
		display: grid;
		gap: 1.5rem;
	}
	@media (min-width: 640px) {
		.shortcuts {
			grid-template-columns: 1fr 1fr;
		}
	}
	dl.rows {
		padding: 0;
	}
	/* Keys sit level with the label's first line, however the label wraps. */
	.shortcut {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.75rem;
		min-height: 2.75rem;
		padding: 0.5rem 0.75rem;
	}
	.shortcut dt {
		font-size: 0.875rem;
		line-height: 1.25rem;
		color: var(--_ink);
	}
	.shortcut dd {
		display: flex;
		flex-shrink: 0;
		gap: 0.25rem;
		margin: -0.125rem 0;
	}
	kbd {
		display: inline-grid;
		place-content: center;
		min-width: 1.5rem;
		height: 1.5rem;
		padding-inline: 0.375rem;
		border-radius: 0.25rem;
		background: var(--_raised);
		box-shadow: inset 0 0 0 1px var(--_hairline);
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--_ink);
	}
	/* Modifier and arrow glyphs are drawn small in most monospace faces; set them in the text face. */
	kbd.symbol {
		font-family: inherit;
		font-size: 0.8125rem;
	}

	.table-frame {
		overflow-x: auto;
		border-radius: 0.5rem;
		box-shadow: inset 0 0 0 1px var(--_hairline);
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
		line-height: 1.25rem;
	}
	thead th {
		padding: 0.5rem 0.75rem;
		font-size: 0.75rem;
		font-weight: 500;
		text-align: start;
		color: var(--_muted);
		background: var(--_raised);
	}
	tbody th,
	tbody td {
		padding: 0.5rem 0.75rem;
		border-block-start: 1px solid var(--_hairline);
		text-align: start;
		vertical-align: middle;
	}
	tbody th {
		font-weight: 500;
		color: var(--_ink);
		white-space: nowrap;
	}
	.sample,
	.sample-inline {
		color: var(--_muted);
		font-variant-numeric: tabular-nums;
	}
	.sample-inline {
		display: none;
		font-weight: 400;
		font-size: 0.8125rem;
		line-height: 1.125rem;
		white-space: normal;
		overflow-wrap: anywhere;
	}
	tbody td:last-child {
		width: 14rem;
	}
	/* On phones the first-row value moves under its column name, so the mapping can still be checked. */
	@media (max-width: 639px) {
		.sample {
			display: none;
		}
		.sample-inline {
			display: block;
		}
		tbody th {
			white-space: normal;
		}
		tbody td:last-child {
			width: 55%;
		}
	}

	.footnote {
		font-size: 0.8125rem;
		line-height: 1.125rem;
		color: var(--_muted);
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 640px) {
		.footnote {
			margin-inline-end: auto;
		}
	}
	@media (max-width: 639px) {
		.footnote {
			order: 3;
		}
	}

	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 2.25rem;
		padding: 0.5rem 0.875rem;
		border: 0;
		border-radius: 0.5rem;
		font: inherit;
		font-size: 0.875rem;
		line-height: 1.25rem;
		font-weight: 500;
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			scale 80ms cubic-bezier(0.2, 0, 0, 1);
	}
	.btn:focus-visible {
		outline: 2px solid var(--_accent, #18181b);
		outline-offset: 2px;
	}
	.btn:active:not([aria-disabled='true']) {
		scale: 0.98;
	}
	.btn-primary {
		background: var(--_accent, #18181b);
		color: var(--_on-accent, #fff);
	}
	.btn-primary:hover:not([aria-disabled='true']) {
		background: color-mix(in srgb, var(--_accent, #18181b) 86%, var(--_on-accent, #fff));
	}
	.btn-secondary {
		background: var(--_surface);
		color: var(--_ink);
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--_ink) 16%, transparent);
	}
	.btn-secondary:hover:not([aria-disabled='true']) {
		background: color-mix(in srgb, var(--_ink) 5%, var(--_surface));
	}
	.btn[aria-disabled='true'] {
		cursor: not-allowed;
	}
	.btn-secondary[aria-disabled='true'] {
		opacity: 0.5;
	}
	.hold {
		display: inline-grid;
	}
	.hold > * {
		grid-area: 1 / 1;
	}
	.ghost {
		visibility: hidden;
	}
	.pending-label {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
	}
	.spinner {
		width: 1rem;
		height: 1rem;
		animation: spin 800ms linear infinite;
	}
	@keyframes spin {
		to {
			rotate: 360deg;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.btn:active:not([aria-disabled='true']) {
			scale: 1;
		}
		.spinner {
			animation: none;
		}
	}
	@media (pointer: coarse) {
		input[type='email'],
		input[type='text'],
		input[type='tel'],
		select,
		.btn {
			min-height: 2.75rem;
		}
		.row {
			min-height: 2.75rem;
		}
	}
</style>
