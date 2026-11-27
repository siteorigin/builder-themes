<script>
	/**
	 * Compact signup form (a block) that sends messages to an external form service: an HTTPS form endpoint (Formspree, Basin,
	 * Getform and similar), Web3Forms or Netlify Forms. Foundation theme code component.
	 *
	 * Without JavaScript it is an ordinary form post, checked by the browser. With JavaScript it checks the fields
	 * itself, shows what is wrong under each one and moves to the first, then sends in the background and reports
	 * the result in place. A hidden honeypot field catches most spam bots. Until the form is connected to a
	 * service it says so and cannot be sent: it never pretends to send. The same goes for two fields that share
	 * a name, whose answers the service could not tell apart, and for a single-choice question with nothing to
	 * choose from.
	 *
	 * A single-choice field is a group of radio buttons, each sent as the value its choice was given when it was
	 * first named. A checkbox is sent as "yes" when ticked and not at all otherwise; a required one must be ticked.
	 *
	 * data-keep-draft and data-draft-field let the site's layout keep a message the visitor has not sent with
	 * its place in the tab's history (src/lib/siteorigin/runtime/drafts.js), so Back brings it back.
	 */
	import { tick } from 'svelte';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = '',
		lead = '',
		provider = 'endpoint',
		endpoint = '',
		accessKey = '',
		formName = 'contact',
		fields = [],
		submitLabel = '',
		successMessage = '',
		errorMessage = '',
		variant = 'default',
		class: className = ''
	} = $props();

	const uid = $props.id();
	let status = $state('idle');
	// What is wrong with each field, by its position, from the last attempt to send.
	let problems = $state({});
	// The browser checks the fields until the page is live; from then on the form does, so it can say what is wrong.
	let live = $state(false);
	$effect(() => {
		live = true;
	});
	// What the form says of its own progress, in the language of the page.
	const text = visitorText();

	const HONEYPOT = { endpoint: '_gotcha', web3forms: 'botcheck', netlify: 'bot-field' };
	// Names the services or the form itself use; a visible field never takes one of them.
	const RESERVED = ['_gotcha', 'botcheck', 'bot-field', 'form-name', 'access_key', 'subject', 'from_name', 'redirect'];
	const AUTOCOMPLETE = { email: 'email', tel: 'tel' };
	const honeypot = $derived(HONEYPOT[provider] ?? '_gotcha');
	const key = $derived(String(accessKey ?? '').trim());
	const netlifyName = $derived(String(formName ?? '').trim());
	const action = $derived(provider === 'web3forms' ? 'https://api.web3forms.com/submit' : provider === 'endpoint' && isEndpoint(endpoint) ? endpoint.trim() : undefined);
	const connected = $derived(provider === 'netlify' ? !!netlifyName : provider === 'web3forms' ? !!key : !!action);
	// The key each answer is sent under. Two answers under one key reach the service as one field twice.
	const names = $derived((fields ?? []).map((field, i) => fieldName(field, i)));
	const ambiguous = $derived(new Set(names).size < names.length);
	// A required question with no choices could not be answered, and an optional one asks nothing.
	const unchoosable = $derived((fields ?? []).some((field) => field?.type === 'choice' && !choicesOf(field).length));
	const ready = $derived(connected && !ambiguous && !unchoosable);
	const intro = $derived(!!(eyebrow || heading || lead));

	// Short answers (a name, an email address, a phone number) pair up side by side on a wide form. In a run of an odd
	// number of them the first takes the whole row, so no field is left alone in half of one.
	const isShort = (field) => !['textarea', 'choice', 'checkbox'].includes(field?.type);
	const paired = $derived.by(() => {
		const out = [];
		let run = [];
		const close = () => {
			run.forEach((i, k) => (out[i] = !(run.length % 2 && k === 0)));
			run = [];
		};
		(fields ?? []).forEach((field, i) => (isShort(field) ? run.push(i) : close()));
		close();
		return out;
	});
	// One short field: it and the button are one control, side by side once the block is wide enough.
	const oneRow = $derived((fields ?? []).length === 1 && isShort(fields[0]));

	// The line under the form: why it cannot send yet, or how sending went.
	const notice = $derived(!connected ? text().formNotConnected : ambiguous ? text().formDuplicateNames : unchoosable ? text().formNoChoices : status === 'sending' ? text().formSendingStatus : status === 'sent' ? successMessage || text().formSent : '');
	const noticeKind = $derived(!ready ? 'setup' : status);

	function isEndpoint(value) {
		try {
			const url = new URL(String(value ?? '').trim());
			return url.protocol === 'https:' && !!url.hostname;
		} catch {
			return false;
		}
	}

	function fieldName(field, i) {
		const slug = String(field.name || field.label || '')
			.toLowerCase()
			.replace(/[^a-z0-9_]+/g, '-')
			.replace(/^-+|-+$/g, '');
		const name = slug || 'field-' + (i + 1);
		return RESERVED.includes(name) ? name + '-field' : name;
	}

	// The answers a single-choice field offers: each one's id, its label and the value it is sent as. The key keeps a
	// ticked radio button with its choice when the choices are reordered.
	function choicesOf(field) {
		const keys = new Set();
		return (Array.isArray(field?.options) ? field.options : [])
			.filter((choice) => choice && String(choice.label ?? '').trim())
			.map((choice, j) => {
				const id = String(choice.id ?? '');
				let key = id;
				for (let n = j; !key || keys.has(key); n++) key = '#' + n;
				keys.add(key);
				return { id, key, label: String(choice.label), value: String(choice.value || choice.label) };
			});
	}

	// The field's own control: its input, or the first radio button of its group, whose validity is the group's.
	const controlOf = (form, i) => form.querySelector('[data-field="' + i + '"]');
	// What the browser says is wrong with a field's answer, in the visitor's own language, or '' when nothing is.
	function problemOf(form, i) {
		const control = controlOf(form, i);
		return control && !control.validity.valid ? control.validationMessage : '';
	}

	// The sent or error message describes the last attempt; once the visitor edits again it no longer does. A field
	// that was wrong keeps saying what is wrong with it now, and loses its message as soon as its answer is right.
	function edited(i, event) {
		if (status === 'sent' || status === 'error') status = 'idle';
		if (!problems[i]) return;
		const problem = problemOf(event.currentTarget.form, i);
		if (problem) problems[i] = problem;
		else delete problems[i];
	}

	// An email address pasted with a space at either end would fail the browser's check, so the field drops it when
	// the visitor moves on. Only the ends: the address's own case and characters are left as typed.
	function trimmed(i, event) {
		const input = event.currentTarget;
		if (input.value === input.value.trim()) return;
		input.value = input.value.trim();
		edited(i, event);
	}

	async function submit(event) {
		event.preventDefault();
		if (!ready || status === 'sending') return;
		const form = event.currentTarget;
		// Every field's problem at once, then focus on the first, which reads its label and its problem.
		const found = {};
		(fields ?? []).forEach((_, i) => {
			const problem = problemOf(form, i);
			if (problem) found[i] = problem;
		});
		problems = found;
		const first = Object.keys(found)[0];
		if (first !== undefined) {
			if (status === 'sent' || status === 'error') status = 'idle';
			await tick();
			controlOf(form, first)?.focus();
			return;
		}
		// The message as sent. The fields stay read-only until the reply, so the reset after a successful
		// send can never discard something the visitor typed in the meantime.
		const data = new FormData(form);
		// Bots fill in every field; people never see this one. Drop the message quietly.
		if (data.get(honeypot)) {
			HTMLFormElement.prototype.reset.call(form);
			status = 'sent';
			return;
		}
		status = 'sending';
		try {
			const response =
				provider === 'netlify'
					? await fetch(location.pathname, {
							method: 'POST',
							headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
							body: new URLSearchParams(data).toString()
						})
					: await fetch(action, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
			if (!response.ok) throw new Error(String(response.status));
			// The prototype method, in case a field is named "reset".
			HTMLFormElement.prototype.reset.call(form);
			status = 'sent';
		} catch {
			status = 'error';
		}
	}
</script>

{#snippet mark(kind)}<svg class="so-form__mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{#if kind === 'sent'}<path d="M13.25 4.75 6.5 11.5 2.75 7.75" />{:else if kind === 'setup'}<circle cx="8" cy="8" r="6.25" /><path d="M8 7.5v3.75" /><circle cx="8" cy="4.9" r="0.9" fill="currentColor" stroke="none" />{:else}<circle cx="8" cy="8" r="6.25" /><path d="M8 4.75v3.75" /><circle cx="8" cy="11.1" r="0.9" fill="currentColor" stroke="none" />{/if}</svg>{/snippet}

{#snippet required(field)}{#if field.required}<span class="so-form__required" aria-hidden="true">*</span>{/if}{/snippet}

<!-- Under the control, and read with it: the visitor hears it when the form moves them back to the field. -->
{#snippet fieldError(i)}{#if problems[i]}<p class="so-form__error" id={uid + '-' + i + '-error'}>{@render mark('error')}<span>{problems[i]}</span></p>{/if}{/snippet}

{#snippet control(field, i)}
	{#if field.type === 'textarea'}
		<textarea
			class="so-form__control"
			id={uid + '-' + i}
			name={names[i]}
			data-field={i}
			data-draft-field={field.id ?? i}
			required={field.required}
			readonly={status === 'sending'}
			aria-invalid={problems[i] ? 'true' : undefined}
			aria-describedby={problems[i] ? uid + '-' + i + '-error' : undefined}
			rows="5"
			placeholder={field.placeholder || undefined}
			oninput={(event) => edited(i, event)}
		></textarea>
	{:else}
		<input
			class="so-form__control"
			id={uid + '-' + i}
			type={field.type === 'email' || field.type === 'tel' ? field.type : 'text'}
			name={names[i]}
			data-field={i}
			data-draft-field={field.id ?? i}
			required={field.required}
			readonly={status === 'sending'}
			aria-invalid={problems[i] ? 'true' : undefined}
			aria-describedby={problems[i] ? uid + '-' + i + '-error' : undefined}
			autocomplete={AUTOCOMPLETE[field.type] ?? (names[i] === 'name' ? 'name' : undefined)}
			spellcheck={field.type === 'email' ? 'false' : undefined}
			autocapitalize={field.type === 'email' ? 'none' : undefined}
			placeholder={field.placeholder || undefined}
			oninput={(event) => edited(i, event)}
			onblur={field.type === 'email' ? (event) => trimmed(i, event) : undefined}
		/>
	{/if}
{/snippet}

<!-- While a message sends the button keeps its place and its focus; both labels share one cell, so it keeps its width. -->
{#snippet send()}
	<button class="so-btn so-btn--primary so-form__send" type="submit" disabled={!ready} aria-disabled={status === 'sending' ? 'true' : undefined}>
		<span class={['so-form__send-label', status === 'sending' && 'so-form__send-label--off']} aria-hidden={status === 'sending' ? 'true' : undefined}>{submitLabel || text().formSubmit}</span>
		<span class={['so-form__send-label', status !== 'sending' && 'so-form__send-label--off']} aria-hidden={status !== 'sending' ? 'true' : undefined}>{text().formSending}</span>
	</button>
{/snippet}

<div class={['so-form', 'so-form--block', 'so-form--' + variant, className]}>
	<div class={['so-form__inner', intro && 'so-form__inner--split']}>
		{#if intro}
			<div class="so-form__intro">
				{#if eyebrow}<p class="so-form__eyebrow">{eyebrow}</p>{/if}
				{#if heading}<h3 class="so-form__heading" id={uid + '-heading'}>{heading}</h3>{/if}
				{#if lead}<p class="so-form__lead">{lead}</p>{/if}
			</div>
		{/if}
		<div class="so-form__body">
			<form
				class="so-form__form"
				method="POST"
				action={action}
				name={provider === 'netlify' ? netlifyName : undefined}
				data-netlify={provider === 'netlify' ? 'true' : undefined}
				netlify-honeypot={provider === 'netlify' ? honeypot : undefined}
				aria-labelledby={heading ? uid + '-heading' : undefined}
				aria-busy={status === 'sending'}
				novalidate={live || undefined}
				data-keep-draft
				onsubmit={submit}
			>
				{#if provider === 'netlify'}<input type="hidden" name="form-name" value={netlifyName} />{/if}
				{#if provider === 'web3forms'}<input type="hidden" name="access_key" value={key} />{/if}
				{#each fields as field, i (field.id)}
					{#if field.type === 'choice'}
						<!-- Disabled while a message sends, as the text fields are read-only: its answers were already taken. -->
						<!-- A radio group, so it can say its answer is missing; each button is read with the group's problem. -->
						<fieldset class="so-form__field so-form__choices" role="radiogroup" aria-invalid={problems[i] ? 'true' : undefined} disabled={status === 'sending'}>
							<legend class="so-form__label">{field.label}{@render required(field)}</legend>
							<div class="so-form__options">
								{#each choicesOf(field) as choice, j (choice.key)}
									<!-- The radio button covers its whole row, so the row is the target; the circle is drawn beside the words. -->
									<label class="so-form__option">
										<input
											class="so-form__toggle"
											type="radio"
											name={names[i]}
											value={choice.value}
											data-field={j === 0 ? i : undefined}
											data-draft-field={field.id ?? i}
											data-draft-choice={choice.id || undefined}
											required={field.required}
											aria-describedby={problems[i] ? uid + '-' + i + '-error' : undefined}
											oninput={(event) => edited(i, event)}
										/>
										<span class="so-form__box so-form__box--radio" aria-hidden="true"></span>
										<span class="so-form__option-text">{choice.label}</span>
									</label>
								{/each}
							</div>
							{@render fieldError(i)}
						</fieldset>
					{:else if field.type === 'checkbox'}
						<div class="so-form__field">
							<label class="so-form__option so-form__check">
								<input
									class="so-form__toggle"
									id={uid + '-' + i}
									type="checkbox"
									name={names[i]}
									value="yes"
									data-field={i}
									data-draft-field={field.id ?? i}
									required={field.required}
									disabled={status === 'sending'}
									aria-invalid={problems[i] ? 'true' : undefined}
									aria-describedby={problems[i] ? uid + '-' + i + '-error' : undefined}
									oninput={(event) => edited(i, event)}
								/>
								<span class="so-form__box" aria-hidden="true"
									><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 8.25 6.75 11.25 12.25 5" /></svg></span
								>
								<span class="so-form__option-text">{field.label}{@render required(field)}</span>
							</label>
							{@render fieldError(i)}
						</div>
					{:else}
						<div class={['so-form__field', paired[i] && 'so-form__field--paired']}>
							<label class="so-form__label" for={uid + '-' + i}>{field.label}{@render required(field)}</label>
							{#if oneRow}
								<div class="so-form__row">
									{@render control(field, i)}
									{@render send()}
								</div>
							{:else}
								{@render control(field, i)}
							{/if}
							{@render fieldError(i)}
						</div>
					{/if}
				{/each}
				<div class="so-form__trap" aria-hidden="true">
					{#if provider === 'web3forms'}
						<!-- Web3Forms' trap is a checkbox, which is only sent when ticked. -->
						<input type="checkbox" name={honeypot} tabindex="-1" autocomplete="off" />
					{:else}
						<label>Leave this field empty <input type="text" name={honeypot} tabindex="-1" autocomplete="off" /></label>
					{/if}
				</div>
				{#if !oneRow}
					<div class="so-form__actions">{@render send()}</div>
				{/if}
			</form>
			<!-- Live regions stay in the page, outside the busy form, so their changes are announced. Empty, they take no room. -->
			<div class="so-form__messages">
				<p class={['so-form__status', 'so-form__status--' + noticeKind]} role="status">{#if notice}{#if noticeKind === 'setup' || noticeKind === 'sent'}{@render mark(noticeKind)}{/if}<span>{notice}</span>{/if}</p>
				<p class="so-form__status so-form__status--error" role="alert">{#if status === 'error'}{@render mark('error')}<span>{errorMessage || text().formFailed}</span>{/if}</p>
			</div>
		</div>
	</div>
</div>

<style>
	/*
	 * The colours a form draws its controls in, each from the theme's tokens, so another theme (or a dark section)
	 * retones every field by setting these on .so-form.
	 */
	.so-form {
		--so-form-ink: var(--so-color-text);
		--so-form-muted: var(--so-color-muted);
		--so-form-field: var(--so-color-surface);
		/* A control's edge, not a hairline: 3:1 against the field and the section (WCAG 1.4.11). */
		--so-form-edge: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--so-form-edge-hover: color-mix(in srgb, var(--so-color-text) 80%, transparent);
		/* One step raised: a field that is read-only while its message sends. */
		--so-form-raised: color-mix(in srgb, var(--so-color-text) 5%, var(--so-color-surface));
		--so-form-tick: var(--so-color-brand);
		--so-form-on-tick: var(--so-color-on-brand);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-form-ink);
	}
	.so-form--muted {
		background: var(--so-color-surface-alt);
	}
	/* On a dark section the fields are a step above the ground rather than white holes in it, and the browser draws
	   its own parts of them (the caret, autofill) for a dark page. */
	.so-form--inverse {
		--so-form-ink: var(--so-color-on-inverse);
		--so-form-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-form-field: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--so-form-edge: color-mix(in srgb, var(--so-color-on-inverse) 45%, transparent);
		--so-form-edge-hover: color-mix(in srgb, var(--so-color-on-inverse) 75%, transparent);
		--so-form-raised: color-mix(in srgb, var(--so-color-on-inverse) 13%, var(--so-color-inverse));
		--so-form-tick: var(--so-color-on-inverse);
		--so-form-on-tick: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color-scheme: dark;
	}
	.so-form__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	/* The heading in a rail at the start and the form in the wide column beside it, as a contact page reads. */
	.so-form__inner--split {
		max-width: var(--so-container-content);
	}
	@media (min-width: 1024px) {
		.so-form__inner--split {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
	}
	/* The eyebrow sits on the heading; the lead takes a step of its own, larger from desktop. */
	.so-form__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.so-form__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		line-height: var(--so-text-eyebrow-line-height);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.so-form--inverse .so-form__eyebrow {
		color: var(--so-color-accent);
	}
	.so-form__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		line-height: var(--so-text-h2-line-height);
		text-transform: var(--so-text-h2-transform, none);
	}
	.so-form__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-form-muted);
	}
	@media (min-width: 1024px) {
		.so-form__lead {
			margin-block-start: var(--so-space-md);
		}
	}
	.so-form__body {
		min-width: 0;
	}
	.so-form__form {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: var(--so-space-lg);
	}
	/*
	 * Label to control 8px, the error 4px under the control, and fields 24px apart (the 8px gap before the error's
	 * line and 16px under it), so each control groups with its own label. Every field takes three rows of the form
	 * (label, control, error), shared with the field beside it, so two paired controls stay level when one label
	 * wraps to a second line.
	 */
	.so-form__field {
		display: grid;
		grid-template-rows: subgrid;
		grid-row: span 3;
		grid-column: 1 / -1;
		row-gap: var(--so-space-xs);
		min-width: 0;
		margin-block-end: var(--so-space-md);
	}
	.so-form__field > .so-form__label {
		align-self: end;
	}
	@media (min-width: 768px) {
		.so-form__field--paired {
			grid-column: span 1;
		}
	}
	.so-form__label {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: 550;
		color: var(--so-form-ink);
	}
	.so-form__required {
		margin-inline-start: 0.2em;
		font-weight: 400;
		color: var(--so-form-muted);
	}
	.so-form__control {
		display: block;
		width: 100%;
		min-width: 0;
		min-height: 46px;
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid var(--so-form-edge);
		border-radius: var(--so-radius-sm);
		background: var(--so-form-field);
		color: var(--so-form-ink);
		font: inherit;
		transition:
			border-color 150ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-form__control::placeholder {
		color: var(--so-form-muted);
		opacity: 0.85;
	}
	/* Opens five lines tall and is never dragged shorter than that (the lines, the padding and the edge); longer text
	   scrolls under a scrollbar in the muted tone rather than the browser's grey. */
	textarea.so-form__control {
		min-height: calc(5lh + 2 * var(--so-space-xs) + 2px);
		resize: vertical;
		scrollbar-color: color-mix(in srgb, var(--so-form-muted) 70%, transparent) transparent;
	}
	/* Hover only where typing is possible: the edge one step darker. */
	@media (hover: hover) {
		.so-form__field > .so-form__control:hover:not([readonly], [aria-invalid='true']) {
			border-color: var(--so-form-edge-hover);
		}
	}
	/* The theme's focus ring, following the field's corners. */
	.so-form__control:focus-visible {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* Read-only while its message sends: a raised fill, the words still at full strength. (The signup's one-row
	   field is clear inside its row, which takes these states itself.) */
	.so-form__field > .so-form__control[readonly] {
		background: var(--so-form-raised);
	}
	/* Wrong: a two-pixel edge in the ink (the second pixel inset, so nothing moves), with the words and a mark below.
	   The palette has no error colour yet (docs/builder-gaps.md), so the edge never relies on one. */
	.so-form__control[aria-invalid='true'] {
		border-color: var(--so-form-ink);
		box-shadow: inset 0 0 0 1px var(--so-form-ink);
	}
	/* The browser's autofill keeps the field's own fill and ink. */
	.so-form__control:autofill {
		-webkit-text-fill-color: var(--so-form-ink);
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, var(--so-form-tick) 6%, var(--so-form-field));
	}
	/* Email addresses and phone numbers are typed left to right, whichever way the page runs, and start at the side
	   the page's text does. */
	.so-form__control:is([type='email'], [type='tel']) {
		direction: ltr;
	}
	.so-form__field:dir(rtl) .so-form__control:is([type='email'], [type='tel']) {
		text-align: right;
	}
	.so-form__error {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		max-width: 34em;
		margin: calc(var(--so-space-2xs) - var(--so-space-xs)) 0 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: 550;
		color: var(--so-form-ink);
	}
	/* A mark one line tall, level with the first line of a message that wraps. */
	.so-form__mark {
		flex: none;
		width: 1.05em;
		height: 1.05em;
		margin-block-start: calc((1lh - 1.05em) / 2);
	}
	/* The options' own rows carry the space under the question, so the group adds none, and its last row's padding
	   stands in for half the space below it. */
	.so-form__choices {
		margin-block-end: var(--so-space-xs);
		row-gap: 0;
		min-inline-size: 0;
		margin-inline: 0;
		margin-block-start: 0;
		padding: 0;
		border: 0;
	}
	/* Floated, the legend lays out as an ordinary first line rather than breaking into the group's edge. */
	.so-form__choices legend {
		float: left;
		width: 100%;
		padding: 0;
	}
	.so-form__options {
		display: flex;
		flex-direction: column;
	}
	/* Each choice is a row at least 44px tall, all of it the target; the box sits on the first line of its words. */
	.so-form__option {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-height: 44px;
		padding-block: var(--so-space-xs);
		cursor: pointer;
	}
	.so-form__toggle {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	.so-form__box {
		position: relative;
		display: grid;
		place-items: center;
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		margin-block-start: calc((1lh - 1.125rem) / 2);
		border: 1px solid var(--so-form-edge);
		border-radius: min(var(--so-radius-sm), 4px);
		background: var(--so-form-field);
		color: var(--so-form-on-tick);
		transition:
			border-color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			box-shadow 150ms cubic-bezier(0.2, 0, 0, 1),
			scale 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-form__box--radio {
		border-radius: 50%;
	}
	/* The tick grows in from half size as it appears (it only fades under reduced motion). */
	.so-form__box svg {
		width: 0.8rem;
		height: 0.8rem;
		opacity: 0;
		scale: 0.5;
		transition:
			opacity 150ms cubic-bezier(0.2, 0, 0, 1),
			scale 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* Hover anywhere on the row: an empty box's edge a step darker and its fill raised, a ticked one's fill a step
	   lighter, so the pointer always shows what a click would change. In forced colours the system's colours stay. */
	@media (hover: hover) and (forced-colors: none) {
		.so-form__option:hover .so-form__toggle:not(:checked, :disabled, [aria-invalid='true']) + .so-form__box {
			border-color: var(--so-form-edge-hover);
			background: var(--so-form-raised);
		}
		.so-form__option:hover .so-form__toggle:checked:not(:disabled) + .so-form__box {
			background: color-mix(in srgb, var(--so-form-tick) 88%, var(--so-form-field));
			border-color: color-mix(in srgb, var(--so-form-tick) 88%, var(--so-form-field));
		}
	}
	/* Pressed: the box gives a little (in 80ms; the release takes the 150ms tone change), and an empty radio's edge
	   takes the tick colour it is about to fill with. Under reduced motion only the colour changes. */
	.so-form__option:active .so-form__toggle:not(:disabled) + .so-form__box {
		scale: 0.9;
		transition-duration: 80ms;
	}
	@media (forced-colors: none) {
		.so-form__option:active .so-form__toggle:not(:checked, :disabled) + .so-form__box--radio {
			border-color: var(--so-form-tick);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.so-form__option:active .so-form__toggle + .so-form__box,
		.so-form__box svg {
			scale: none;
		}
	}
	.so-form__toggle:checked + .so-form__box {
		border-color: var(--so-form-tick);
		background: var(--so-form-tick);
	}
	.so-form__toggle:checked + .so-form__box svg {
		opacity: 1;
		scale: 1;
	}
	/* The chosen radio button: a dot in the field's own fill ringing it. */
	.so-form__toggle:checked + .so-form__box--radio {
		box-shadow: inset 0 0 0 0.3rem var(--so-form-field);
	}
	.so-form__toggle:focus-visible {
		outline: none;
	}
	.so-form__toggle:focus-visible + .so-form__box {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	:is(.so-form__toggle[aria-invalid='true'], .so-form__choices[aria-invalid='true'] .so-form__toggle):not(:checked) + .so-form__box {
		border-color: var(--so-form-ink);
		box-shadow: inset 0 0 0 1px var(--so-form-ink);
	}
	.so-form__toggle:disabled,
	.so-form__choices:disabled .so-form__option {
		cursor: default;
	}
	.so-form__toggle:disabled:not(:checked) + .so-form__box {
		background: var(--so-form-raised);
	}
	.so-form__option-text {
		min-width: 0;
	}
	/* A checkbox's row carries its own padding too, so its field keeps the same 24px to what follows as a text field. */
	.so-form__field:has(> .so-form__check) {
		margin-block-end: var(--so-space-xs);
	}
	.so-form__trap {
		/* Off the start edge: off the end, a right-to-left page would scroll to it. */
		position: absolute;
		inset-inline-start: -10000px;
		width: 1px;
		height: 1px;
		overflow: hidden;
	}
	/* No size of its own either, so nothing measures it as a control on the page. */
	.so-form__trap input {
		width: 0;
		height: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	/* The action a step further from the last field than the fields are from each other. */
	.so-form__actions {
		grid-column: 1 / -1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md);
		margin-block-start: var(--so-space-xs);
	}
	.so-form__send {
		display: inline-grid;
		align-items: center;
		justify-items: center;
	}
	.so-form__send-label {
		grid-area: 1 / 1;
	}
	.so-form__send-label--off {
		visibility: hidden;
	}
	/* A phone's send button spans the form, under the thumb. */
	@media (max-width: 767.98px) {
		.so-form__actions .so-form__send {
			width: 100%;
		}
	}
	/* Not connected yet: a quiet neutral button rather than a faded brand one, so it never competes with the heading,
	   and it neither moves nor changes under the pointer. */
	.so-form__send:disabled {
		--so-btn-bg: color-mix(in srgb, var(--so-form-ink) 7%, transparent);
		--so-btn-fg: var(--so-form-muted);
		border-color: color-mix(in srgb, var(--so-form-ink) 14%, transparent);
		background: var(--so-btn-bg);
		color: var(--so-btn-fg);
		cursor: not-allowed;
		box-shadow: none;
		transform: none;
		translate: none;
	}
	/* Sending: the button keeps its colours and its focus, and does not answer the pointer. */
	.so-form__send[aria-disabled='true'] {
		cursor: progress;
		background: var(--so-btn-bg);
		transform: none;
		translate: none;
	}
	.so-form__status {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		max-width: 38em;
		margin: 0;
	}
	.so-form__status:not(:empty) {
		margin-block-start: var(--so-space-md);
	}
	/* Why it cannot send yet, and that it is sending: small and quiet. That it sent, or did not: the visitor's next step. */
	.so-form__status--setup,
	.so-form__status--sending {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-form-muted);
	}
	.so-form__status--sent,
	.so-form__status--error {
		font-weight: 550;
	}
	/* Forced colours drop fills and shadows: the drawn boxes take the system's colours, and a wrong field keeps a
	   thicker edge as an outline. */
	@media (forced-colors: active) {
		.so-form__box {
			forced-color-adjust: none;
			border-color: CanvasText;
			background: Canvas;
			color: Canvas;
		}
		.so-form__toggle:checked + .so-form__box {
			border-color: Highlight;
			background: Highlight;
			color: HighlightText;
		}
		.so-form__toggle:checked + .so-form__box--radio {
			box-shadow: inset 0 0 0 0.3rem Canvas;
		}
		/* Adjustment is off on the box, so its focus ring needs a system colour of its own, and so does the wrong
		   box's thicker edge. */
		.so-form__toggle:focus-visible + .so-form__box {
			outline-color: CanvasText;
		}
		:is(.so-form__toggle[aria-invalid='true'], .so-form__choices[aria-invalid='true'] .so-form__toggle):not(:checked) + .so-form__box {
			border-color: CanvasText;
			box-shadow: inset 0 0 0 1px CanvasText;
		}
		.so-form__control[aria-invalid='true']:not(:focus-visible) {
			outline: 1px solid CanvasText;
			outline-offset: -2px;
		}
	}
	.so-form--block {
		container: so-form / inline-size;
		width: 100%;
		min-width: 0;
		padding: 0;
		background: var(--so-color-surface);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
	}
	.so-form--block.so-form--muted {
		background: var(--so-color-surface-alt);
		border: 0;
	}
	/* A dark card on a light page: a lit top edge in place of a shadow, which would vanish on the dark ground. */
	.so-form--block.so-form--inverse {
		background: var(--so-color-inverse);
		border: 0;
		box-shadow: inset 0 1px 0 color-mix(in srgb, var(--so-color-on-inverse) 10%, transparent);
	}
	/* Measured by the card, not the screen: the section's desktop rail never applies to a block in a narrow column. */
	.so-form--block .so-form__inner,
	.so-form--block .so-form__inner--split {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: none;
		margin: 0;
		padding: var(--so-space-lg);
	}
	/* The one-row field ends the form, so the line under it sits close: 16px from the row, not a field's 24px and more. */
	.so-form--block .so-form__field:has(> .so-form__row) {
		margin-block-end: 0;
	}
	.so-form--block .so-form__status:not(:empty) {
		margin-block-start: var(--so-space-xs);
	}
	.so-form--block .so-form__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
		text-transform: var(--so-text-h3-transform, none);
	}
	.so-form--block .so-form__lead {
		margin-block-start: 0;
		font-family: inherit;
		font-size: inherit;
		line-height: inherit;
		letter-spacing: inherit;
	}
	/* An email field needs no more than this, however wide the card: past it the form keeps to the start edge. */
	.so-form--block .so-form__body {
		max-width: 34rem;
	}
	/* One column whatever the screen: a block is as narrow as the column it sits in. */
	.so-form--block .so-form__field--paired {
		grid-column: 1 / -1;
	}
	.so-form--block .so-form__actions .so-form__send {
		width: 100%;
	}
	/* Narrow, the field and its button stack, each full width; the button sits close under the field it sends. */
	.so-form__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.so-form__row .so-form__send {
		width: 100%;
	}
	@container so-form (min-width: 26rem) {
		.so-form--block .so-form__inner {
			padding: var(--so-space-xl);
		}
		.so-form--block .so-form__actions .so-form__send {
			width: fit-content;
		}
		/*
		 * Wide enough, the field and the button are one shape: the row carries the edge, the fill and the focus ring,
		 * the field inside it is clear, and the button is seated against the row's inner edge, its corners the row's
		 * less the inset so they share a centre.
		 */
		.so-form__row {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xs);
			padding: var(--so-space-2xs);
			border: 1px solid var(--so-form-edge);
			border-radius: var(--so-radius-pill);
			background: var(--so-form-field);
			transition:
				border-color 150ms cubic-bezier(0.2, 0, 0, 1),
				box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		/* The field keeps room to type in; a long button label wraps before the field gives that up. */
		.so-form__row .so-form__control {
			flex: 1 1 9rem;
			min-width: 9rem;
			min-height: 46px;
			padding-inline: var(--so-space-md) var(--so-space-xs);
			border-color: transparent;
			background: transparent;
		}
		.so-form__row .so-form__control:focus-visible {
			outline: none;
		}
		.so-form__row .so-form__control[aria-invalid='true'] {
			border-color: transparent;
			box-shadow: none;
		}
		/* Seated in the row, the button changes tone under the pointer but does not lift out of it. */
		.so-form__row .so-form__send,
		.so-form__row .so-form__send:hover {
			flex: 0 1 auto;
			min-width: 0;
			width: auto;
			border-radius: max(0px, calc(var(--so-radius-pill) - var(--so-space-2xs) - 1px));
			translate: none;
			box-shadow: none;
		}
		@media (hover: hover) {
			.so-form__row:has(.so-form__control:hover:not([readonly], [aria-invalid='true'])) {
				border-color: var(--so-form-edge-hover);
			}
		}
		.so-form__row:has(.so-form__control:focus-visible) {
			outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
			outline-offset: 2px;
		}
		.so-form__row:has(.so-form__control[readonly]) {
			background: var(--so-form-raised);
		}
		.so-form__row:has(.so-form__control[aria-invalid='true']) {
			border-color: var(--so-form-ink);
			box-shadow: inset 0 0 0 1px var(--so-form-ink);
		}
	}
	/* Wide, as in a full-width row of a page: the offer at the start and the form beside it, centred on each other. */
	@container so-form (min-width: 56rem) {
		.so-form--block .so-form__inner {
			padding: var(--so-space-2xl);
		}
		.so-form--block .so-form__inner--split {
			grid-template-columns: minmax(0, 1fr) minmax(0, 26rem);
			align-items: center;
			column-gap: var(--so-space-2xl);
		}
		/* A block this wide is a band across the page, so its heading takes a section title's size. */
		.so-form--block .so-form__heading {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			line-height: var(--so-text-h2-line-height);
			text-transform: var(--so-text-h2-transform, none);
		}
		.so-form--block .so-form__lead {
			max-width: 32em;
			margin-block-start: var(--so-space-xs);
		}
		/*
		 * The one-row form is centred on the offer, so the space under the row keeps two lines' room, and the row's
		 * own problem and the form's messages both appear in it: neither moves the row the visitor is typing in. (A
		 * problem and a message never show together: checking the fields clears the last attempt's message.)
		 */
		.so-form--block .so-form__inner--split .so-form__body:has(.so-form__row) .so-form__messages {
			display: flow-root;
			min-height: calc(var(--so-space-xs) + 2lh);
		}
		.so-form--block .so-form__inner--split .so-form__field:has(> .so-form__row) {
			position: relative;
		}
		.so-form--block .so-form__inner--split .so-form__field:has(> .so-form__row) > .so-form__error {
			position: absolute;
			inset-block-start: 100%;
			inset-inline: 0;
			margin-block-start: var(--so-space-xs);
		}
		/* With nothing beside it, the form keeps a width it needs, in the middle of the band, rather than an email
		   field a page wide. */
		.so-form--block .so-form__inner:not(.so-form__inner--split) .so-form__body {
			width: 100%;
			max-width: 34rem;
			margin-inline: auto;
		}
	}
</style>
