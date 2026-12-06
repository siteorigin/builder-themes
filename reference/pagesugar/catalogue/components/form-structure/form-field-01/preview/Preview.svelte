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
	const max = $derived((p.count as { max: number } | undefined)?.max ?? 280);

	/* Live text for the textareas, so the counts follow typing in the preview. */
	let message = $state(
		'Hi Sam, this is the Q4 roadmap we talked about on Tuesday. Comments welcome, especially on the November dates.'
	);
	let messageAr = $state(
		'مرحبًا سامي، هذه خارطة الربع الرابع التي تحدثنا عنها. نرحب بتعليقاتك على مواعيد نوفمبر.'
	);
	let note = $state(
		'Moved the payments migration to week 46 so it lands after the billing freeze. The mobile beta still ships on 12\u00a0November.'
	);
	let summary = $state(
		'Payments migration moves to week 46, after the billing freeze. The mobile beta still ships 12\u00a0November; Android follows a week later.'
	);

	/* The hint follows the option, so it never promises a date the choice does not set. */
	let access = $state('archived');
	const accessHint = $derived(
		access === 'archived'
			? rtl
				? 'يحتفظ الضيوف بالوصول حتى أرشفة اللوحة.'
				: 'Guests keep access until the board is archived.'
			: rtl
				? 'تُحتسب المدة من قبول الدعوة، وينتهي الوصول عند منتصف الليل بالتوقيت العالمي.'
				: 'Counted from when the guest accepts. Access ends at midnight UTC.'
	);

	const arabicCount = {
		limit: (n: number) => `يمكنك إدخال ما يصل إلى ${n} حرفًا`,
		remaining: (n: number) => `تبقّى لديك ${n} حرفًا`,
		over: (n: number) => `لديك ${n} حرفًا زائدًا`
	};
</script>

<!-- Control snippets: each spreads the field's attributes, then adds its own. -->
{#snippet guestEmail(a: Record<string, unknown>)}
	<input {...a} type="email" name="email" autocomplete="off" value="jordan.studio.com" />
{/snippet}
{#snippet accessEnds(a: Record<string, unknown>)}
	<select {...a} name="access" bind:value={access}>
		<option value="archived">When the board is archived</option>
		<option value="30">After 30 days</option>
		<option value="90">After 90 days</option>
	</select>
{/snippet}
{#snippet messageBox(a: Record<string, unknown>)}
	<textarea {...a} name="message" rows="4" bind:value={message}></textarea>
{/snippet}
{#snippet boardName(a: Record<string, unknown>)}
	<input {...a} type="text" name="board" value="Q4 roadmap" />
{/snippet}
{#snippet emptyText(a: Record<string, unknown>)}
	<input {...a} type="text" name="team" />
{/snippet}
{#snippet workEmail(a: Record<string, unknown>)}
	<input {...a} type="email" name="email" autocomplete="email" />
{/snippet}
{#snippet dueDate(a: Record<string, unknown>)}
	<input
		{...a}
		class="{a.class} width-date"
		type="text"
		name="due"
		inputmode="numeric"
		value="28 10 2026"
	/>
{/snippet}
{#snippet noteBox(a: Record<string, unknown>)}
	<textarea {...a} name="note" rows="4" bind:value={note}></textarea>
{/snippet}
{#snippet summaryBox(a: Record<string, unknown>)}
	<textarea {...a} name="summary" rows="4" bind:value={summary}></textarea>
{/snippet}
{#snippet defaultView(a: Record<string, unknown>)}
	<select {...a} name="view">
		<option>Board</option>
		<option selected>Timeline</option>
		<option>Table</option>
	</select>
{/snippet}
{#snippet boardUrl(a: Record<string, unknown>)}
	<input {...a} type="text" name="slug" value="q4-roadmap" spellcheck="false" />
{/snippet}
{#snippet search(a: Record<string, unknown>)}
	<input {...a} type="search" name="q" placeholder="Search boards" />
{/snippet}
{#snippet planSelect(a: Record<string, unknown>)}
	<select {...a} name="plan" disabled>
		<option>Team, $12 per seat per month</option>
	</select>
{/snippet}
{#snippet workspaces(a: Record<string, unknown>)}
	<textarea {...a} name="teams" rows="3" value="studio.halcyon"></textarea>
{/snippet}
{#snippet milestone(a: Record<string, unknown>)}
	<input {...a} type="text" name="milestone" />
{/snippet}
{#snippet birthDate(a: Record<string, unknown>)}
	<input
		{...a}
		class="{a.class} width-date"
		type="text"
		name="dob"
		inputmode="numeric"
		autocomplete="bday"
	/>
{/snippet}
{#snippet phone(a: Record<string, unknown>)}
	<input
		{...a}
		class="{a.class} width-phone"
		type="tel"
		name="phone"
		autocomplete="tel"
		value="01632 96"
	/>
{/snippet}
{#snippet reason(a: Record<string, unknown>)}
	<textarea {...a} name="reason" rows="3"></textarea>
{/snippet}
{#snippet guestEmailAr(a: Record<string, unknown>)}
	<input {...a} type="email" name="email" autocomplete="off" dir="ltr" value="jordan.studio.com" />
{/snippet}
{#snippet accessEndsAr(a: Record<string, unknown>)}
	<select {...a} name="access" bind:value={access}>
		<option value="archived">عند أرشفة اللوحة</option>
		<option value="30">بعد 30 يومًا</option>
		<option value="90">بعد 90 يومًا</option>
	</select>
{/snippet}
{#snippet messageBoxAr(a: Record<string, unknown>)}
	<textarea {...a} name="message" rows="4" bind:value={messageAr}></textarea>
{/snippet}

<div class="stage" dir={rtl ? 'rtl' : undefined} lang={rtl ? 'ar' : undefined}>
	{#if fixture.id === 'default' || rtl}
		<form
			class="panel"
			aria-labelledby="{uid}-title"
			novalidate
			onsubmit={(e) => e.preventDefault()}
		>
			<div class="intro">
				<h2 class="title" id="{uid}-title">
					{rtl ? 'دعوة ضيف إلى خارطة الربع الرابع' : 'Invite a guest to Q4 roadmap'}
				</h2>
				<p class="text">
					{rtl
						? 'لا يشغل الضيوف مقعدًا مدفوعًا، ويمكنك إزالتهم في أي وقت.'
						: "Guests don't take a paid seat, and you can remove them at any time."}
				</p>
			</div>
			<div class="fields">
				<Field {...p} control={rtl ? guestEmailAr : guestEmail} />
				<Field
					label={rtl ? 'ينتهي الوصول' : 'Access ends'}
					hint={accessHint}
					control={rtl ? accessEndsAr : accessEnds}
				/>
				<Field
					label={rtl ? 'رسالة' : 'Message'}
					optionalLabel={rtl ? '(اختياري)' : '(optional)'}
					count={{ value: (rtl ? messageAr : message).length, max: 280 }}
					countMessages={rtl ? arabicCount : undefined}
					control={rtl ? messageBoxAr : messageBox}
				/>
			</div>
			<div class="actions">
				<button class="button" type="submit">{rtl ? 'إرسال الدعوة' : 'Send invite'}</button>
			</div>
		</form>
	{:else if fixture.id === 'clinic'}
		<form
			class="panel"
			aria-labelledby="{uid}-title"
			novalidate
			onsubmit={(e) => e.preventDefault()}
		>
			<div class="intro">
				<h2 class="title" id="{uid}-title">Book a check-up</h2>
				<p class="text">
					Harbour Street Dental. 45 minutes with a dentist and a hygienist, from £65.
				</p>
			</div>
			<div class="fields">
				<Field {...p} control={birthDate} />
				<Field
					label="Phone number"
					hint="We text you the day before your appointment."
					error="Enter a phone number with 11 digits, like 01632 960 001"
					control={phone}
				/>
				<Field label="Reason for your visit" optionalLabel="(optional)" control={reason} />
			</div>
			<div class="actions">
				<button class="button" type="submit">Continue</button>
			</div>
		</form>
	{:else if fixture.id === 'compact'}
		<section class="panel compact" aria-labelledby="{uid}-title">
			<h2 class="small-title" id="{uid}-title">Board settings</h2>
			<div class="fields tight">
				<Field label="Board name" size="compact" control={boardName} />
				<Field {...p} control={boardUrl} />
			</div>
		</section>
	{:else if fixture.id === 'label-hidden'}
		<form class="search" role="search" onsubmit={(e) => e.preventDefault()}>
			<Field {...p} class="grow" control={search} />
			<button class="button" type="submit">Search</button>
		</form>
	{:else if fixture.id === 'heading'}
		<form class="question" novalidate onsubmit={(e) => e.preventDefault()}>
			<Field {...p} control={emptyText} />
			<div class="actions">
				<button class="button" type="submit">Continue</button>
			</div>
		</form>
	{:else if fixture.id === 'two-instances'}
		<div class="fields column">
			<Field {...p} control={milestone} />
			<Field {...p} control={milestone} />
		</div>
	{:else if fixture.id === 'long-content'}
		<div class="column narrow">
			<Field {...p} control={workspaces} />
		</div>
	{:else}
		<div class="column">
			{#if fixture.id === 'text-input' || fixture.id === 'hint'}
				<Field {...p} control={boardName} />
			{:else if fixture.id === 'required'}
				<Field {...p} control={workEmail} />
			{:else if fixture.id === 'optional'}
				<Field {...p} control={emptyText} />
			{:else if fixture.id === 'error'}
				<Field {...p} control={dueDate} />
			{:else if fixture.id === 'textarea'}
				<Field {...p} count={{ value: note.length, max }} control={noteBox} />
			{:else if fixture.id === 'count-over'}
				<Field {...p} count={{ value: summary.length, max }} control={summaryBox} />
			{:else if fixture.id === 'select'}
				<Field {...p} control={defaultView} />
			{:else if fixture.id === 'disabled'}
				<Field {...p} control={planSelect} />
			{:else}
				<Field {...p} control={boardName} />
			{/if}
		</div>
	{/if}
</div>

<style>
	/* Scoped CSS: the preview stylesheet scans only the exported source, not this wrapper. */
	.stage {
		width: 100%;
		max-width: 30rem;
		margin-inline: auto;
		text-align: start;
	}

	.panel {
		display: grid;
		gap: 24px;
		padding: 32px;
		border-radius: 16px;
		background: #ffffff;
		box-shadow:
			0 0 0 1px rgb(0 0 0 / 0.08),
			0 1px 2px rgb(0 0 0 / 0.04);
	}

	.intro {
		display: grid;
		gap: 8px;
	}

	.title {
		margin: 0;
		font-size: 18px;
		line-height: 24px;
		font-weight: 600;
		letter-spacing: -0.015em;
		color: #18181b;
		text-wrap: balance;
	}

	.text {
		margin: 0;
		font-size: 14px;
		line-height: 20px;
		color: #52525b;
		text-wrap: pretty;
	}

	.small-title {
		margin: 0;
		font-size: 14px;
		line-height: 20px;
		font-weight: 600;
		color: #18181b;
	}

	.fields {
		display: grid;
		gap: 24px;
	}

	.fields.tight {
		gap: 16px;
	}

	.compact {
		gap: 16px;
		padding: 24px;
	}

	.column {
		display: grid;
		gap: 24px;
		max-width: 24rem;
	}

	.narrow {
		max-width: 20rem;
	}

	.actions {
		display: flex;
	}

	.button {
		min-height: 40px;
		padding: 0 16px;
		border: 0;
		border-radius: 8px;
		background: #18181b;
		color: #ffffff;
		font: inherit;
		font-size: 14px;
		line-height: 20px;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}

	.button:active {
		background: #09090b;
		transform: translateY(1px);
	}

	@media (prefers-reduced-motion: reduce) {
		.button:active {
			transform: none;
		}
	}

	.button:hover:not(:active) {
		background: #27272a;
	}

	.button:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}

	.search {
		display: flex;
		align-items: flex-end;
		gap: 8px;
		max-width: 28rem;
	}

	.search :global(.grow) {
		flex: 1;
	}

	.question {
		display: grid;
		gap: 24px;
		max-width: 28rem;
	}

	.width-date {
		max-width: 10rem;
	}

	.width-phone {
		max-width: 14rem;
	}

	[dir='rtl'] .title {
		letter-spacing: 0;
	}

	@media (pointer: coarse) {
		.button {
			min-height: 44px;
		}
	}

	@media (max-width: 480px) {
		.panel {
			padding: 24px 20px;
		}
	}
</style>
