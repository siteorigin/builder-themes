import type { ComponentDefinition } from '@shared/types';
import { SCHEMA_VERSION, isBinding } from '@shared/types';
import { P } from '@catalogue/dsl';
import { FOUNDATION } from './pack';

/**
 * The theme's forms: the Contact form, a page section, and the Signup form, a block. They share one source, the same
 * service settings and the same checks, so every rule about a form reads them through this.
 */
export const FORM_CONTRACTS: readonly string[] = ['contact.form', 'block.signup'];

/** Whether a contract (a component ID, or the one a copy's provenance names) is one of the theme's forms. */
export const isFormContract = (componentId: unknown): boolean => typeof componentId === 'string' && FORM_CONTRACTS.includes(componentId);

/** What a form is called in a finding: the signup form, else the contact form. A copy goes by the form it came from. */
export const formNoun = (def: Pick<ComponentDefinition, 'componentId' | 'provenance'> | undefined): string =>
  def?.componentId === 'block.signup' || def?.provenance?.componentId === 'block.signup' ? 'signup form' : 'contact form';

/** Hidden "honeypot" field names each service recognises as spam traps. */
export const FORM_PROVIDERS: Array<[string, string]> = [
  ['endpoint', 'Form endpoint (Formspree, Basin, Getform…)'],
  ['web3forms', 'Web3Forms'],
  ['netlify', 'Netlify Forms']
];

/**
 * How the contact form names each answer it sends: the reserved names, then the key for one field (its name, else
 * its label, else its position). Every version of the theme's form so far carries these two snippets exactly, so the
 * editor can tell a form that names its fields this way from custom code that may name them differently.
 * `formFieldKey` below is the same rule for the editor; tests/unit/form-keys.test.ts runs both on the same fields.
 */
const RESERVED_SOURCE = `	// Names the services or the form itself use; a visible field never takes one of them.
	const RESERVED = ['_gotcha', 'botcheck', 'bot-field', 'form-name', 'access_key', 'subject', 'from_name', 'redirect'];`;
const FIELD_NAME_SOURCE = `	function fieldName(field, i) {
		const slug = String(field.name || field.label || '')
			.toLowerCase()
			.replace(/[^a-z0-9_]+/g, '-')
			.replace(/^-+|-+$/g, '');
		const name = slug || 'field-' + (i + 1);
		return RESERVED.includes(name) ? name + '-field' : name;
	}`;
/** The form refuses to send while two of its fields share a key; forms from before this check send both. */
const AMBIGUOUS_SOURCE = `	const ambiguous = $derived(new Set(names).size < names.length);`;
/** The form refuses to send while a single-choice question offers nothing to choose; older forms ask none. */
const UNCHOOSABLE_SOURCE = `	const unchoosable = $derived((fields ?? []).some((field) => field?.type === 'choice' && !choicesOf(field).length));`;

/**
 * How the form reads its service settings, and when they connect it. Every version of the theme's form so far has
 * both exactly, so the inspector can tell a form that uses the settings this way from code that may not.
 */
const SERVICE_SOURCE = `	const key = $derived(String(accessKey ?? '').trim());
	const netlifyName = $derived(String(formName ?? '').trim());
	const action = $derived(provider === 'web3forms' ? 'https://api.web3forms.com/submit' : provider === 'endpoint' && isEndpoint(endpoint) ? endpoint.trim() : undefined);`;
const CONNECTED_SOURCE = `provider === 'netlify' ? !!netlifyName : provider === 'web3forms' ? !!key : !!action`;

/**
 * The form's Svelte source. The Contact form is a page section; the Signup form a compact block, with the same
 * fields, services and checks in a card that fills the width it is given (no section padding, no page-width
 * container, one column of fields, a smaller heading).
 *
 * The craft is PageSugar's form-field-01, text-field-01 and newsletter-signup-01: a label always above its control,
 * an edge strong enough to mark an empty field (3:1), hover one step darker where typing is possible, the theme's
 * focus ring, a read-only fill while a message sends, and an error under the control that says what to do with a
 * mark and a two-pixel edge, so it never rests on colour alone. The signup's single field and its button are one
 * shape on one baseline once the block is wide enough.
 */
function formSource(kind: 'section' | 'block'): string {
  const block = kind === 'block';
  const root = block ? 'div' : 'section';
  const heading = block ? 'h3' : 'h2';
  return `<script>
	/**
	 * ${block ? 'Compact signup form (a block) that sends' : 'Contact form that sends'} messages to an external form service: an HTTPS form endpoint (Formspree, Basin,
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
${RESERVED_SOURCE}
	const AUTOCOMPLETE = { email: 'email', tel: 'tel' };
	const honeypot = $derived(HONEYPOT[provider] ?? '_gotcha');
${SERVICE_SOURCE}
	const connected = $derived(${CONNECTED_SOURCE});
	// The key each answer is sent under. Two answers under one key reach the service as one field twice.
	const names = $derived((fields ?? []).map((field, i) => fieldName(field, i)));
${AMBIGUOUS_SOURCE}
	// A required question with no choices could not be answered, and an optional one asks nothing.
${UNCHOOSABLE_SOURCE}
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
${
  block
    ? `	// One short field: it and the button are one control, side by side once the block is wide enough.
	const oneRow = $derived((fields ?? []).length === 1 && isShort(fields[0]));`
    : '	const oneRow = false;'
}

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

${FIELD_NAME_SOURCE}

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

<${root} class={['so-form',${block ? " 'so-form--block'," : ''} 'so-form--' + variant, className]}>
	<div class={['so-form__inner', intro && 'so-form__inner--split']}>
		{#if intro}
			<div class="so-form__intro">
				{#if eyebrow}<p class="so-form__eyebrow">{eyebrow}</p>{/if}
				{#if heading}<${heading} class="so-form__heading" id={uid + '-heading'}>{heading}</${heading}>{/if}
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
</${root}>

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
	}${block ? BLOCK_CSS : ''}
</style>
`;
}

/**
 * The Signup form's card: the section's padding and width give way to a card that fills its column, measured by its
 * own width rather than the screen's, since a block can sit in a narrow column of a wide page.
 */
const BLOCK_CSS = `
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
	}`;

const FORM_SOURCE = formSource('section');

/** A form's service settings, sent under `formName` to Netlify Forms. */
const sendingProps = (formName: string) =>
  P.group('Sending', {
    provider: P.choice('Form service', 'endpoint', FORM_PROVIDERS),
    endpoint: P.str('Form endpoint URL', '', { description: 'The HTTPS address your form service gives you, such as https://formspree.io/f/abc123.' }),
    accessKey: P.str('Web3Forms access key', '', { description: 'Only used with Web3Forms.' }),
    formName: P.str('Netlify form name', formName, { description: 'Only used with Netlify Forms.' })
  });

/** A form's fields, starting as `items`. */
const fieldsProp = (items: Array<Record<string, unknown>>) =>
  P.list(
    'Fields',
    'Field',
    {
      label: P.str('Label', 'Field'),
      name: P.str('Field name', '', { description: 'The name this answer is sent under. Changing the label keeps it; clear it to make a new one from the label.' }),
      type: P.choice('Type', 'text', [
        ['text', 'Short text'],
        ['email', 'Email address'],
        ['tel', 'Telephone'],
        ['textarea', 'Long text'],
        ['choice', 'Single choice'],
        ['checkbox', 'Checkbox']
      ]),
      options: P.choices('Choices', {
        description: 'The answers a visitor picks one of. Each is sent as the label it was first given, so renaming it keeps its answers together.'
      }),
      required: P.bool('Required', false),
      placeholder: P.str('Placeholder', '')
    },
    items,
    { titleField: 'label', max: 12 }
  );

// Empty, these use the site's visitor text for the page's language (Site styles > Visitor text). The button shows
// on the page, so it starts with words of its own, as the fields do; the messages only show once a message is sent.
const messageProps = (submitLabel: string) =>
  P.group('Messages', {
    submitLabel: { ...P.str('Button label', submitLabel), description: 'Empty: the send button of the site’s visitor text, in the page’s language.' },
    successMessage: { ...P.text('Sent message', ''), description: 'Empty: the sent message of the site’s visitor text, in the page’s language.' },
    errorMessage: { ...P.text('Error message', ''), description: 'Empty: the not-sent message of the site’s visitor text, in the page’s language.' }
  });

export const contactForm: ComponentDefinition = {
  schemaVersion: SCHEMA_VERSION,
  id: FOUNDATION.definitionId('contact.form'),
  componentId: 'contact.form',
  contractVersion: 1,
  kind: 'code',
  owner: 'theme',
  name: 'Contact form',
  description:
    'A real contact form that sends messages to an external form service (a Formspree-style HTTPS endpoint, Web3Forms or Netlify Forms), with spam protection and clear sent and error messages. It cannot send until it is connected to a service.',
  category: 'conversion',
  tags: ['contact', 'form', 'enquiry', 'inquiry', 'message', 'email', 'get in touch', 'formspree', 'netlify', 'web3forms'],
  icon: 'mail',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', 'Contact'),
      heading: P.str('Heading', 'Send us a message'),
      lead: P.text('Supporting text', 'Tell us which rooms you are planning and roughly when, and we will reply within two working days.')
    }),
    ...sendingProps('contact'),
    fields: fieldsProp([
      { label: 'Name', name: 'name', type: 'text', required: true, placeholder: '' },
      { label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' },
      { label: 'Phone', name: 'phone', type: 'tel', required: false, placeholder: '' },
      { label: 'Message', name: 'message', type: 'textarea', required: true, placeholder: '' }
    ]),
    ...messageProps('Send message')
  },
  parts: { root: { nodeId: 'root', label: 'Form section' } },
  variantAxes: {
    tone: { label: 'Tone', default: 'default', options: { default: { label: 'Default' }, muted: { label: 'Soft background' }, inverse: { label: 'Dark' } } }
  },
  source: FORM_SOURCE,
  provenance: FOUNDATION.provenance('contact.form'),
  license: FOUNDATION.meta.license
};

/**
 * Signup form: the contact form as a compact block, for a newsletter or a waiting list beside other content. It asks
 * for an email address to start with, and sends to the same form services the contact form does.
 */
export const signupForm: ComponentDefinition = {
  schemaVersion: SCHEMA_VERSION,
  id: FOUNDATION.definitionId('block.signup'),
  componentId: 'block.signup',
  contractVersion: 1,
  kind: 'code',
  owner: 'theme',
  name: 'Signup form',
  description:
    'A compact signup card with a heading, a sentence and an email field, for a newsletter or a waiting list. It sends to an external form service (a Formspree-style HTTPS endpoint, Web3Forms or Netlify Forms) and cannot send until it is connected to one. A block: it goes inside a column, a grid cell or a component’s slot.',
  category: 'conversion',
  tags: ['signup', 'sign up', 'newsletter', 'subscribe', 'email', 'waiting list', 'form', 'compact', 'block'],
  icon: 'mail-plus',
  insertAs: 'element',
  properties: {
    ...P.group('Text', {
      eyebrow: P.str('Eyebrow', ''),
      heading: P.str('Heading', 'Get our newsletter'),
      lead: P.text('Supporting text', 'A short note when there is something new. No spam, and you can leave at any time.')
    }),
    ...sendingProps('newsletter'),
    fields: fieldsProp([{ label: 'Email', name: 'email', type: 'email', required: true, placeholder: '' }]),
    ...messageProps('Sign up')
  },
  parts: { root: { nodeId: 'root', label: 'Form card' } },
  variantAxes: {
    tone: { label: 'Tone', default: 'default', options: { default: { label: 'Card' }, muted: { label: 'Soft background' }, inverse: { label: 'Dark' } } }
  },
  source: formSource('block'),
  provenance: FOUNDATION.provenance('block.signup'),
  license: FOUNDATION.meta.license
};

/** Whether a contact form instance is connected to a form service. Mirrors the component's own `connected`. */
export function formConnected(props: Record<string, unknown>): boolean {
  const provider = String(props.provider ?? 'endpoint');
  if (provider === 'netlify') return !!String(props.formName ?? '').trim();
  if (provider === 'web3forms') return !!String(props.accessKey ?? '').trim();
  if (provider !== 'endpoint') return false;
  return isHttpsEndpoint(props.endpoint);
}

/** The component's `isEndpoint`: a full HTTPS address. */
function isHttpsEndpoint(value: unknown): boolean {
  try {
    const url = new URL(String(value ?? '').trim());
    return url.protocol === 'https:' && !!url.hostname;
  } catch {
    return false;
  }
}

/**
 * The one setting each form service needs, how to get it, and what the editor says until it is filled in.
 * `invalid` is for text that is there but cannot work (an endpoint that is not a full HTTPS address).
 */
export const FORM_SERVICES: Record<string, { prop: string; setup: string; missing: string; invalid?: string }> = {
  endpoint: {
    prop: 'endpoint',
    setup: 'Create a form with Formspree, Basin, Getform or a similar service and paste the HTTPS endpoint it gives you, such as https://formspree.io/f/abc123.',
    missing: 'Add the HTTPS endpoint your form service gives you.',
    invalid: 'Use the full HTTPS endpoint your form service gives you, starting with https://.'
  },
  web3forms: {
    prop: 'accessKey',
    setup: 'Enter the email address messages should go to at web3forms.com, and Web3Forms emails you an access key. The key is public by design: it can only send messages to that address.',
    missing: 'Add your Web3Forms access key.'
  },
  netlify: {
    prop: 'formName',
    setup: 'Works when the site is hosted on Netlify: turn on form detection under Forms in the site’s Netlify settings, then deploy. Messages are listed there under this name, so give each form on the site its own.',
    missing: 'Add a form name for Netlify Forms.'
  }
};

const SERVICE_SETTINGS = Object.values(FORM_SERVICES).map((s) => s.prop);
/**
 * The settings that send a form's messages to someone's own account: an HTTPS endpoint, or a Web3Forms key (whose
 * owner gets the mail). A Netlify form's name sends to whichever site it is published on, so it is not among them.
 */
export const FORM_DESTINATIONS = ['endpoint', 'accessKey'] as const;

/**
 * Whether a definition reads its form service settings the way the theme's contact form does: any version of it, or
 * a project copy of it whose code still does. Code that reads them some other way keeps the ordinary inspector.
 */
export function readsFormServices(def: ComponentDefinition | undefined): def is ComponentDefinition {
  if (!def || def.kind !== 'code' || def.properties.provider?.type !== 'enum') return false;
  // A copy made unique takes a project component ID; its provenance still names the form it came from.
  if (!isFormContract(def.componentId) && !isFormContract(def.provenance?.componentId)) return false;
  if (SERVICE_SETTINGS.some((p) => def.properties[p]?.type !== 'string')) return false;
  return !!def.source?.includes(SERVICE_SOURCE) && def.source.includes(CONNECTED_SOURCE);
}

/**
 * The value a placed form is exported with: its own, else the schema default (a stored null included). A value the
 * schema does not declare is not exported at all.
 */
function exported(def: ComponentDefinition, props: Record<string, unknown>, key: string): unknown {
  const schema = Object.hasOwn(def.properties, key) ? def.properties[key] : undefined;
  return schema ? (props[key] ?? schema.default) : undefined;
}

/**
 * Why a contact form cannot send, in the words of its selected service's setting, or of the service itself when it
 * is one the form does not know. Undefined once it can send, or when the service or its setting is bound from
 * outside and only known where the form is placed. `props` are the instance's own values.
 */
export function formConnectionProblem(def: ComponentDefinition, props: Record<string, unknown>): string | undefined {
  const provider = exported(def, props, 'provider');
  if (isBinding(provider)) return undefined;
  if (typeof provider !== 'string' || !Object.hasOwn(FORM_SERVICES, provider)) return 'Choose a form service and add the setting it needs.';
  const service = FORM_SERVICES[provider];
  const value = exported(def, props, service.prop);
  if (isBinding(value)) return undefined;
  if (formConnected({ provider, [service.prop]: value })) return undefined;
  return service.invalid && text(value ?? '').trim() ? service.invalid : service.missing;
}

/**
 * The Netlify form name a placed contact form submits under, trimmed as the component trims it, or undefined when it
 * does not send to Netlify Forms (or has no name yet). `props` are the placement's effective values.
 */
export function netlifyFormName(def: ComponentDefinition, props: Record<string, unknown>): string | undefined {
  // The theme's contact form or a copy of it, whatever its code now looks like: its settings are what it is sent with.
  if (def.kind !== 'code' || (!isFormContract(def.componentId) && !isFormContract(def.provenance?.componentId))) return undefined;
  if (def.properties.provider?.type !== 'enum' || def.properties.formName?.type !== 'string') return undefined;
  if (exported(def, props, 'provider') !== 'netlify') return undefined;
  const name = exported(def, props, 'formName');
  return typeof name === 'string' && name.trim() ? name.trim() : undefined;
}

/** What the inspector shows for a contact form's service: the selected service's setting, and the others to hide. */
export interface FormServiceSetup {
  /** The property the selected service needs. */
  prop: string;
  /** The other services' settings. Hidden, not cleared: switching back shows what was entered. */
  hidden: string[];
  /** How to get the setting from the service. */
  setup: string;
  /** Why the form cannot send yet, while the setting is missing or unusable. */
  problem?: string;
}

/**
 * The selected service's setting for the inspector, or undefined when the settings cannot be sorted by service: a
 * definition that does not read them the way the theme's form does, a service bound from outside (two placements
 * can choose differently) or one the form does not know. Every setting shows then, as before.
 * `props` are the instance's own values.
 */
export function formServiceSetup(def: ComponentDefinition | undefined, props: Record<string, unknown>): FormServiceSetup | undefined {
  if (!readsFormServices(def)) return undefined;
  const provider = exported(def, props, 'provider');
  if (typeof provider !== 'string' || !Object.hasOwn(FORM_SERVICES, provider)) return undefined;
  const service = FORM_SERVICES[provider];
  return { prop: service.prop, hidden: SERVICE_SETTINGS.filter((p) => p !== service.prop), setup: service.setup, problem: formConnectionProblem(def, props) };
}

/** Names a field may not be sent under: the component's `RESERVED`. */
const RESERVED_KEYS = ['_gotcha', 'botcheck', 'bot-field', 'form-name', 'access_key', 'subject', 'from_name', 'redirect'];

/** A contact form field as the component reads it. */
export interface FormField {
  id?: unknown;
  name?: unknown;
  label?: unknown;
  type?: unknown;
  options?: unknown;
}

/** `String(value)`, or '' for a stored value that has no text form (a hand-edited document can hold anything). */
function text(value: unknown): string {
  try {
    return String(value);
  } catch {
    return '';
  }
}

function slug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** The key the component sends one field's answer under: its `fieldName`, exactly. */
export function formFieldKey(field: FormField, index: number): string {
  const name = slug(text(field.name || field.label || '')) || `field-${index + 1}`;
  return RESERVED_KEYS.includes(name) ? `${name}-field` : name;
}

/** The key typed text makes on its own, or '' when nothing of it survives and the field's position would decide. */
export function formKeyFrom(text: string): string {
  const name = slug(text);
  return !name ? '' : RESERVED_KEYS.includes(name) ? `${name}-field` : name;
}

/** Whether a field's own name decides its key, rather than its label or its position in the form. */
export function formNameDecides(field: FormField): boolean {
  return !!field.name && !!formKeyFrom(String(field.name));
}

/** Keys shared by more than one field of a form, each with the positions of the fields that share it, in order. */
export function formKeyClashes(fields: readonly FormField[]): Array<{ key: string; indexes: number[] }> {
  const by = new Map<string, number[]>();
  fields.forEach((f, i) => {
    const key = formFieldKey(f ?? {}, i);
    by.set(key, [...(by.get(key) ?? []), i]);
  });
  return [...by].filter(([, indexes]) => indexes.length > 1).map(([key, indexes]) => ({ key, indexes }));
}

/**
 * “Email” and “Phone”: the fields at `indexes`, by label, and by position too where a label is empty or another
 * field in `among` has the same one.
 */
export function formFieldTitles(fields: readonly FormField[], indexes: readonly number[], among: readonly number[] = indexes): string {
  const label = (i: number) => text(fields[i]?.label ?? '').trim();
  const names = indexes.map((i) => {
    const l = label(i);
    if (!l) return `field ${i + 1}`;
    return among.some((j) => j !== i && label(j).toLowerCase() === l.toLowerCase()) ? `“${l}” (field ${i + 1})` : `“${l}”`;
  });
  return names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/** What the field editor says under a field's name: the key it is sent under, and any other field sent under it too. */
export function formKeyNote(fields: readonly FormField[], index: number): { hint: string; error?: string } {
  const key = formFieldKey(fields[index] ?? {}, index);
  const clash = formKeyClashes(fields).find((c) => c.indexes.includes(index));
  const others = clash?.indexes.filter((j) => j !== index) ?? [];
  return {
    hint: `Sent as “${key}”. Changing the label keeps it; clear it to make a new one from the label.`,
    error: others.length ? `${formFieldTitles(fields, others, fields.map((_, j) => j))} ${others.length === 1 ? 'is' : 'are'} also sent as “${key}”. Give each field its own name.` : undefined
  };
}

/**
 * A form's fields as the export hands them to the component: a missing list is the definition's, and a missing
 * name or label is the field's default, exactly as the generator's `resolveValue` fills them in.
 */
export function formFieldsAsSent(def: ComponentDefinition, value: unknown): FormField[] {
  const schema = def.properties.fields;
  if (schema?.type !== 'list') return [];
  const items = (Array.isArray(value) ? value : schema.default) as Array<Record<string, unknown> | null | undefined>;
  const f = schema.fields;
  return items.map((it) => ({ id: it?.id, name: it?.name ?? f.name?.default, label: it?.label ?? f.label?.default, type: it?.type ?? f.type?.default, options: it?.options ?? f.options?.default }));
}

/**
 * Whether a definition names its form fields the way the theme's contact form does, in any version so far. Custom
 * code may name them differently, so the editor shows and keeps keys only for a definition this says yes to.
 */
export function namesFormFields(def: ComponentDefinition | undefined): boolean {
  return !!def && def.kind === 'code' && isFormContract(def.componentId) && def.properties.fields?.type === 'list' && !!def.source?.includes(RESERVED_SOURCE) && def.source.includes(FIELD_NAME_SOURCE);
}

/** Whether the form refuses to send while two fields share a key. Older versions send both answers. */
export function formRefusesClashes(def: ComponentDefinition): boolean {
  return !!def.source?.includes(AMBIGUOUS_SOURCE);
}

/**
 * Whether a definition's fields can be single-choice questions and checkboxes, with a question's answers in its
 * `options`. Older versions of the form have neither, and their editor offers neither.
 */
export function offersFormChoices(def: ComponentDefinition | undefined): boolean {
  const fields = def?.properties.fields;
  if (!namesFormFields(def) || fields?.type !== 'list') return false;
  const type = fields.fields.type;
  return fields.fields.options?.type === 'choices' && type?.type === 'enum' && type.options.some((o) => o.value === 'choice');
}

/** A field's settings that do nothing for its type. The editor hides them and keeps what they hold for a switch back. */
export function formFieldSettingsHidden(field: FormField): string[] {
  const type = text(field.type ?? 'text');
  return type === 'choice' ? ['placeholder'] : type === 'checkbox' ? ['placeholder', 'options'] : ['options'];
}

/** The positions of a form's single-choice questions that offer nothing to choose: the component's `unchoosable`. */
export function formUnchoosable(fields: readonly FormField[]): number[] {
  const offered = (options: unknown) => Array.isArray(options) && options.some((o) => !!o && !!text((o as { label?: unknown }).label ?? '').trim());
  return fields.flatMap((f, i) => (f?.type === 'choice' && !offered(f.options) ? [i] : []));
}

/** Whether the form refuses to send while a single-choice question has no choices. */
export function formRefusesUnchoosable(def: ComponentDefinition): boolean {
  return !!def.source?.includes(UNCHOOSABLE_SOURCE);
}
