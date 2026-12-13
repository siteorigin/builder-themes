<script>
	/**
	 * Signup form: a block for a column, a grid cell or a slot, a card with an eyebrow, a heading and supporting copy,
	 * then the form's fields (an email address to start with), an optional privacy notice and the send button, with the
	 * form's own messages under it. With one short field the field and the button are one control row; a wide card
	 * puts the copy beside the form. It is the contact form's code in a block, and its tone options are modifier
	 * classes for the card's ground.
	 *
	 * Its behaviour is the contract's, and the Builder reads parts of this source as written (the service settings, how
	 * fields are named, the refusals, the WebMCP pieces): keep them as they are when restyling. The form sends to a form
	 * service's HTTPS endpoint (or one of the site's own /api/ endpoints), to Web3Forms or to Netlify Forms, and cannot
	 * send until it is connected, while two fields share a name, or while a question has nothing to choose. Without
	 * JavaScript it is an ordinary post the browser checks; with it, the form checks each field, says what is wrong under
	 * it and moves to the first, then sends in the background and says how it went. A honeypot catches most bots, and a
	 * Turnstile site key adds Cloudflare's check for a service that verifies it. Once sent it can take the visitor to a
	 * page of the site or a web address, and it tells the site's analytics (siteorigin:form-submitted, by form name) and
	 * the site's draft keeper (data-keep-draft, draftsendstart, draftsendfailed, draftsendstate).
	 */
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import { siteAddress } from '../runtime/site-address.js';
	import SoRichText from '../runtime/RichText.svelte';
	import SoTurnstile from '../runtime/Turnstile.svelte';

	let {
		eyebrow = 'Release notes',
		heading = 'Get release notes by email',
		headingLevel = 'h3',
		lead = 'One email when a Taskline release ships, with what changed and what to try first.',
		provider = 'endpoint',
		endpoint = '',
		accessKey = '',
		turnstileSiteKey = '',
		formName = 'newsletter',
		fields,
		submitLabel = 'Subscribe',
		successMessage = '',
		errorMessage = '',
		privacyNotice = [],
		redirect = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// Each arrival on a page, the form's first included: a form in the header or footer stays as the visitor moves on.
	let visits = 0;
	// Set while the page after sending waits for the analytics' reports (count).
	let leaving = null;
	// The visitor moved on: a send's wait for the page after sending no longer holds this form back.
	afterNavigate(() => (visits++, (leaving = null)));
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
	const RESERVED = ['_gotcha', 'botcheck', 'bot-field', 'form-name', 'access_key', 'subject', 'from_name', 'redirect', 'cf-turnstile-response'];
	const AUTOCOMPLETE = { email: 'email', tel: 'tel', url: 'url' };
	// The short answers an input of their own type takes; any other is text.
	const INPUT_TYPES = ['email', 'tel', 'url', 'number', 'date', 'time'];
	// Answers typed exactly as they are written: never corrected, capitalised, or left with a space at either end.
	const VERBATIM = ['email', 'url'];
	const honeypot = $derived(HONEYPOT[provider] ?? '_gotcha');
	const key = $derived(String(accessKey ?? '').trim());
	const netlifyName = $derived(String(formName ?? '').trim());
	const action = $derived(provider === 'web3forms' ? 'https://api.web3forms.com/submit' : provider === 'endpoint' ? endpointAction(endpoint) : undefined);
	const connected = $derived(provider === 'netlify' ? !!netlifyName : provider === 'web3forms' ? !!key : !!action);
	// Turnstile's site key, while the form sends to a service that can verify its token. The check itself, once it is there.
	const siteKey = $derived(connected && /^https:\/\//i.test(action ?? '') ? String(turnstileSiteKey ?? '').trim() : '');
	let check = $state();
	// Until the page is live a form with the check cannot send: the browser would post it without a token.
	const unchecked = $derived(!!siteKey && !live);
	// The key each answer is sent under. Two answers under one key reach the service as one field twice.
	// Netlify Forms keeps every answer to a group of checkboxes only under a list's name, which ends in [].
	const names = $derived((fields ?? []).map((field, i) => fieldName(field, i) + (provider === 'netlify' && field?.type === 'checkboxes' ? '[]' : '')));
	const ambiguous = $derived(new Set(names.map((name) => name.replace(/\[\]$/, ''))).size < names.length);
	// A required question with no choices could not be answered, and an optional one asks nothing.
	const unchoosable = $derived((fields ?? []).some((field) => ['choice', 'select', 'checkboxes'].includes(field?.type) && !choicesOf(field).length));
	const ready = $derived(connected && !ambiguous && !unchoosable);
	// A hidden field is sent with the answers and never shown.
	const isHidden = (field) => field?.type === 'hidden';
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// One short field and nothing else to fill in: the field and the button sit in one row.
	const SHORT = ['text', 'email', 'tel', 'url', 'number'];
	const joined = $derived((() => {
		const shown = (fields ?? []).filter((field) => !isHidden(field));
		return shown.length === 1 && SHORT.includes(shown[0]?.type);
	})());

	// The line under the form: why it cannot send yet, or how sending went.
	const notice = $derived(!connected ? text().formNotConnected : ambiguous ? text().formDuplicateNames : unchoosable ? text().formNoChoices : status === 'sending' ? text().formSendingStatus : status === 'sent' ? successMessage || text().formSent : '');
	const noticeKind = $derived(!ready ? 'setup' : status);

	// A file travels as one of the form's parts, which a form without one has no need of.
	const sendsFiles = $derived((fields ?? []).some((field) => field?.type === 'file'));
	// Where the visitor goes once their message is sent, or undefined to stay and read the sent message.
	const destination = $derived(destinationOf(redirect));
	// Without JavaScript the service answers the post itself. Netlify Forms shows the page of the site the form's action
	// names, and Web3Forms goes to a full HTTPS address it is given; the form never posts the answers anywhere else.
	const nativeAction = $derived(provider === 'netlify' && destination && !/^https?:/i.test(destination) ? sitePath(destination) : action);
	const nativeRedirect = $derived(provider === 'web3forms' ? fullAddress(redirect) : undefined);

	// A page of the site (through resolve(), so the site also works under a sub-path) or a web address. An email address,
	// a phone number or a place on this page is nowhere to go after sending.
	function destinationOf(link) {
		const address = typeof link?.href === 'string' ? link.href.trim() : '';
		if (address.startsWith('/') && !address.startsWith('//')) return resolve(address);
		try {
			const url = new URL(address);
			return (url.protocol === 'https:' || url.protocol === 'http:') && !!url.hostname ? url.href : undefined;
		} catch {
			return undefined;
		}
	}

	// The page after sending as a full HTTPS address, for Web3Forms: a web address as it is, or a page of the site at the
	// site's address (its Public URL, with any sub-path), which a site without one has none of. The link's own path, not
	// resolve()'s, so the sub-path comes from the address alone, in the editor's preview too.
	function fullAddress(link) {
		const address = typeof link?.href === 'string' ? link.href.trim() : '';
		const ofSite = address.startsWith('/') && !address.startsWith('//');
		try {
			const url = new URL(ofSite ? (siteAddress ? siteAddress.replace(/\/+$/, '') + address : '') : address);
			return url.protocol === 'https:' && !!url.hostname ? url.href : undefined;
		} catch {
			return undefined;
		}
	}

	// A page of the site as a path from its root, which resolve() may give relative to the page being rendered.
	function sitePath(address) {
		const url = new URL(address, page.url);
		return url.pathname + url.search + url.hash;
	}

	/**
	 * Tells the site's analytics that a message went (the published website's integrations listen on the document), by
	 * the form's name, never by an answer. A service may hand over its report as a promise: the page after sending waits
	 * for those a moment, so leaving does not cut a report off, and never longer.
	 */
	function count() {
		const reports = [];
		const detail = { form: netlifyName || 'newsletter', waitUntil: (report) => void reports.push(report) };
		// The prototype method, in case a form on the page is named "dispatchEvent" (the document's named forms outweigh it).
		EventTarget.prototype.dispatchEvent.call(document, new CustomEvent('siteorigin:form-submitted', { detail }));
		return reports.length ? Promise.race([Promise.allSettled(reports), new Promise((done) => setTimeout(done, 1000))]) : null;
	}

	// Takes the visitor to the page after sending, unless they have since moved on: to another page, or away and back to
	// this one.
	function leave(form, from) {
		if (destination && form.isConnected && location.href === from.href && visits === from.visits) location.assign(destination);
	}

	// Where an endpoint form sends: a form service's full HTTPS address, or one of the site's own API endpoints
	// (/api/contact), which a Node.js server runs, resolved against where the site is published.
	function endpointAction(value) {
		const address = String(value ?? '').trim();
		if (/^\/api(?:\/[A-Za-z0-9._~-]+)+\/?$/.test(address) && !address.split('/').some((part) => part === '.' || part === '..')) return resolve(address);
		try {
			const url = new URL(address);
			return url.protocol === 'https:' && !!url.hostname ? address : undefined;
		} catch {
			return undefined;
		}
	}

	function fieldName(field, i) {
		const slug = (
			String(field.name || field.label || '')
				.toLowerCase()
				.normalize('NFC')
				.match(/(?:[\p{L}\p{N}]\p{M}*|_)+/gu) ?? []
		).join('-');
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
	// What the browser says is wrong with a field's answer, or '' when nothing is. Its words are in the browser's
	// language, which the page cannot read, so where they show they claim none and take their own direction.
	function problemOf(form, i) {
		const control = controlOf(form, i);
		// A group of checkboxes is answered by any one of them. The browser would require every box, so none is marked
		// required and the form checks the group, in the page's own words.
		if (fields?.[i]?.type === 'checkboxes') return fields[i].required && control && !control.closest('fieldset').querySelector(':checked') ? text().formChooseSome : '';
		return control && !control.validity.valid ? control.validationMessage : '';
	}
	// The ids of what describes a field's control: its hint, then what is wrong with it.
	const describedBy = (field, i) => [field?.type === 'file' && String(field.hint ?? '').trim() && uid + '-' + i + '-hint', problems[i] && uid + '-' + i + '-error'].filter(Boolean).join(' ') || undefined;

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
		if (!ready || status === 'sending' || leaving) return;
		const form = event.currentTarget;
		// The visit the message is sent from: a reply that comes once the visitor has moved on never takes them elsewhere.
		const from = { href: location.href, visits };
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
		// With Turnstile's check, nothing goes without a token of its own: the check says what is missing, and has focus.
		const token = siteKey ? check?.take() : '';
		if (siteKey && !token) {
			if (status === 'sent' || status === 'error') status = 'idle';
			await tick();
			check?.focus();
			return;
		}
		// The site's layout keeps the message as on its way from here until the reset, or draftsendfailed, says how it went.
		EventTarget.prototype.dispatchEvent.call(form, new Event('draftsendstart', { bubbles: true }));
		// The message as sent. The fields stay read-only until the reply, so the reset after a successful
		// send can never discard something the visitor typed in the meantime.
		const data = new FormData(form);
		// Bots fill in every field; people never see this one. Drop the message quietly.
		if (data.get(honeypot)) {
			HTMLFormElement.prototype.reset.call(form);
			status = 'sent';
			check?.renew();
			return;
		}
		if (provider === 'web3forms') {
			// Where Web3Forms sends a visitor without JavaScript; here the form goes there itself once it hears back.
			data.delete('redirect');
			// Web3Forms takes a question once: a group of checkboxes goes as its ticked answers on one line.
			(fields ?? []).forEach((field, i) => field?.type === 'checkboxes' && data.has(names[i]) && data.set(names[i], data.getAll(names[i]).join(', ')));
		}
		// A chooser nobody used still adds an unnamed, empty file. Leave it out, so a service whose plan takes no files
		// still takes the message; a chosen file keeps its name and goes, empty or not.
		const sent = new FormData();
		for (const [key, value] of data) if (typeof value === 'string' || value.name || value.size) sent.append(key, value);
		if (token) sent.set('cf-turnstile-response', token);
		const attached = [...sent.values()].some((value) => typeof value !== 'string');
		status = 'sending';
		try {
			const response =
				provider === 'netlify'
					? await fetch(
							location.pathname,
							// A file goes as one of the form's parts, with the boundary the browser gives them.
							attached ? { method: 'POST', body: sent } : { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(sent).toString() }
						)
					: await fetch(action, { method: 'POST', headers: { Accept: 'application/json' }, body: sent });
			if (!response.ok) throw new Error(String(response.status));
			// The prototype method, in case a field is named "reset".
			HTMLFormElement.prototype.reset.call(form);
			status = 'sent';
		} catch {
			status = 'error';
			// Heard by the site's layout even after the form has left the page. The prototype method, in case a field
			// is named "dispatchEvent".
			EventTarget.prototype.dispatchEvent.call(form, new Event('draftsendfailed'));
			return;
		} finally {
			// The service has used the token, however it answered.
			check?.renew();
		}
		// Only a message the service took: never a failed send, a refused one, or the honeypot's quiet drop above.
		const reported = count();
		if (reported && destination) {
			// The visitor is on their way to the page after sending: nothing else is sent meanwhile.
			const wait = (leaving = {});
			await reported;
			if (leaving === wait) leaving = null;
		}
		leave(form, from);
	}
</script>

{#snippet required(field)}{#if field.required}<span class="so-form__required" aria-hidden="true">*</span>{/if}{/snippet}

<!-- Read with its control. The browser's words claim no language; a group of checkboxes says what is missing in the
     page's own. -->
{#snippet fieldError(i)}{#if problems[i]}<p class="so-form__error" id={uid + '-' + i + '-error'}>{#if fields?.[i]?.type === 'checkboxes'}{problems[i]}{:else}<bdi lang="" dir="auto">{problems[i]}</bdi>{/if}</p>{/if}{/snippet}

<!-- A text field's own control. While a message sends, a text field is read-only; a dropdown or a file chooser, which
     cannot be, is disabled. A chosen file cannot be given back to a page, so it is no part of a kept draft. -->
{#snippet control(field, i)}
	{#if field.type === 'textarea'}
		<textarea
			class={['so-form__control', so_o?.field]}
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
	{:else if field.type === 'select'}
		<span class="so-form__select">
		<select
			class={['so-form__control', so_o?.field]}
			id={uid + '-' + i}
			name={names[i]}
			data-field={i}
			data-draft-field={field.id ?? i}
			required={field.required}
			disabled={status === 'sending'}
			aria-invalid={problems[i] ? 'true' : undefined}
			aria-describedby={problems[i] ? uid + '-' + i + '-error' : undefined}
			oninput={(event) => edited(i, event)}
		>
			<!-- Empty, so a required question is not answered until a choice is picked; picked again, an optional one is cleared. -->
			<option value="">{field.placeholder || text().formChoose}</option>
			{#each choicesOf(field) as choice (choice.key)}
				<option value={choice.value} data-draft-choice={choice.id || undefined}>{choice.label}</option>
			{/each}
		</select>
		</span>
	{:else if field.type === 'file'}
		<input
			class={['so-form__control', so_o?.field]}
			id={uid + '-' + i}
			type="file"
			name={names[i]}
			data-field={i}
			accept={String(field.accept ?? '').trim() || undefined}
			required={field.required}
			disabled={status === 'sending'}
			aria-invalid={problems[i] ? 'true' : undefined}
			aria-describedby={describedBy(field, i)}
			oninput={(event) => edited(i, event)}
		/>
		{#if String(field.hint ?? '').trim()}<p class="so-form__hint" id={uid + '-' + i + '-hint'}>{field.hint}</p>{/if}
	{:else}
		<input
			class={['so-form__control', so_o?.field]}
			id={uid + '-' + i}
			type={INPUT_TYPES.includes(field.type) ? field.type : 'text'}
			name={names[i]}
			data-field={i}
			data-draft-field={field.id ?? i}
			required={field.required}
			readonly={status === 'sending'}
			aria-invalid={problems[i] ? 'true' : undefined}
			aria-describedby={problems[i] ? uid + '-' + i + '-error' : undefined}
			autocomplete={AUTOCOMPLETE[field.type] ?? (names[i] === 'name' ? 'name' : undefined)}
			inputmode={field.type === 'number' ? 'decimal' : undefined}
			step={field.type === 'number' ? 'any' : undefined}
			spellcheck={VERBATIM.includes(field.type) ? 'false' : undefined}
			autocapitalize={VERBATIM.includes(field.type) ? 'none' : undefined}
			placeholder={field.placeholder || undefined}
			oninput={(event) => edited(i, event)}
			onblur={VERBATIM.includes(field.type) ? (event) => trimmed(i, event) : undefined}
		/>
	{/if}
{/snippet}

<div class={['so-form', `so-form--tone-${variant_tone}`, joined && 'so-form--row', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['so-form__inner', !hasIntro && 'so-form__inner--bare', so_o?.inner]}>
		{#if hasIntro}
			<div class={['so-form__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['so-form__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				<!-- A literal tag for each heading level, as the assistant's code check requires of a copy of the form; it names the form. -->
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h1>
					{:else if headingLevel === 'h2'}<h2 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h2>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h6>
					{:else}<h3 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h3>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['so-form__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<form
			class={['so-form__form', so_o?.form]}
			method="POST"
			action={nativeAction}
			enctype={sendsFiles ? 'multipart/form-data' : undefined}
			data-project-endpoint={provider === 'endpoint' && action && !/^https:/i.test(action) ? '' : undefined}
			name={provider === 'netlify' ? netlifyName : undefined}
			data-netlify={provider === 'netlify' ? 'true' : undefined}
			netlify-honeypot={provider === 'netlify' ? honeypot : undefined}
			aria-labelledby={has(heading) ? uid + '-heading' : undefined}
			aria-busy={status === 'sending'}
			novalidate={live || undefined}
			data-keep-draft
			ondraftsendstate={(event) => (status = event.detail === 'sending' ? 'sending' : 'idle')}
			onsubmit={submit}
		>
			{#if provider === 'netlify'}<input type="hidden" name="form-name" value={netlifyName} />{/if}
			{#if provider === 'web3forms'}<input type="hidden" name="access_key" value={key} />{/if}
			{#if nativeRedirect}<input type="hidden" name="redirect" value={nativeRedirect} />{/if}
			{#each fields as field, i (field.id)}
				{#if field.type === 'choice' || field.type === 'checkboxes'}
					<!-- Radio buttons are a radio group, so it can say its answer is missing; a group of checkboxes is a group by
					     its legend. Disabled while a message sends: its answers were already taken. Only a radio button says the
					     group is required: a required checkbox would have to be ticked itself. -->
					<fieldset class="so-form__field so-form__choices" role={field.type === 'choice' ? 'radiogroup' : undefined} aria-invalid={problems[i] ? 'true' : undefined} disabled={status === 'sending'}>
						<legend class={['so-form__label', so_o?.label]}>{field.label}{@render required(field)}</legend>
						{#each choicesOf(field) as choice, j (choice.key)}
							<label class="so-form__option">
								<input
									class="so-form__toggle"
									type={field.type === 'choice' ? 'radio' : 'checkbox'}
									name={names[i]}
									value={choice.value}
									data-field={j === 0 ? i : undefined}
									data-draft-field={field.id ?? i}
									data-draft-choice={choice.id || undefined}
									required={field.type === 'choice' && field.required}
									aria-describedby={problems[i] ? uid + '-' + i + '-error' : undefined}
									oninput={(event) => edited(i, event)}
								/>
								<span class={['so-form__option-text', so_o?.label]}>{choice.label}</span>
							</label>
						{/each}
						{@render fieldError(i)}
					</fieldset>
				{:else if isHidden(field)}
					<!-- Never shown: its value, else the page it is sent from, as the router has it now. -->
					<input type="hidden" name={names[i]} value={String(field.value ?? '').trim() || page.url.pathname} />
				{:else if field.type === 'checkbox'}
					<div class="so-form__field">
						<label class="so-form__option">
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
							<span class={['so-form__option-text', so_o?.label]}>{field.label}{@render required(field)}</span>
						</label>
						{@render fieldError(i)}
					</div>
				{:else}
					<div class="so-form__field">
						<label class={['so-form__label', so_o?.label]} for={uid + '-' + i}>{field.label}{@render required(field)}</label>
						{@render control(field, i)}
						{@render fieldError(i)}
					</div>
				{/if}
			{/each}
			<!-- The spam trap: hidden from people and their screen readers, filled in by bots. Web3Forms' is a checkbox, which
			     is only sent when ticked. -->
			<div class="so-form__trap so-visually-hidden" aria-hidden="true">
				{#if provider === 'web3forms'}
					<input type="checkbox" name={honeypot} tabindex="-1" autocomplete="off" />
				{:else}
					<label>{text().formHoneypot} <input type="text" name={honeypot} tabindex="-1" autocomplete="off" /></label>
				{/if}
			</div>
			{#if has(privacyNotice)}<SoRichText data-so-text={so_text?.('privacyNotice')} value={privacyNotice} class="so-form__privacy" />{/if}
			{#if siteKey}<SoTurnstile bind:this={check} {siteKey} />{/if}
			<!-- While a message sends the button keeps its focus and says so; it cannot send again until the reply. -->
			<div class="so-form__actions">
				<button class={['so-btn', 'so-btn--primary', 'so-form__send', so_o?.submit]} type="submit" disabled={!ready || unchecked} aria-disabled={status === 'sending' ? 'true' : undefined}>
					{status === 'sending' ? text().formSending : submitLabel || text().formSubmit}
				</button>
			</div>
		</form>
		<!-- Live regions stay in the page, outside the busy form, so their changes are announced: why the form cannot send
		     yet or how sending goes, and an error. Empty, they show nothing. -->
		<div class="so-form__messages">
			<p class={['so-form__status', `so-form__status--${noticeKind}`]} role="status">{notice}</p>
			<p class="so-form__status so-form__status--error" role="alert">{#if status === 'error'}{errorMessage || text().formFailed}{/if}</p>
		</div>
	</div>
</div>

<style>
	/*
	 * The block is the card. Each tone sets the card's ground and the four values the fields read, so a field, its
	 * edge, the muted text and the error colour are right on a light card and on a dark one.
	 */
	:where(.so-form) {
		--form-field: var(--so-color-surface);
		--form-edge: color-mix(in srgb, var(--so-color-muted) 70%, var(--so-color-border));
		--form-muted: var(--so-color-muted);
		--form-error: var(--so-color-error);
		--form-ink: var(--so-color-text);
		--form-tick: var(--so-color-brand);
		--form-on-tick: var(--so-color-on-brand);
	}
	:where(.so-form--tone-default) {
		--form-ground: var(--so-color-surface);
		background-color: var(--form-ground);
		color: var(--so-color-text);
		border: var(--so-border-default);
	}
	:where(.so-form--tone-muted) {
		--form-ground: var(--so-color-surface-alt);
		background-color: var(--form-ground);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 8%, var(--so-color-surface-alt));
	}
	:where(.so-form--tone-inverse) {
		--form-ground: var(--so-color-inverse);
		--form-field: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
		--form-edge: color-mix(in srgb, var(--so-color-on-inverse) 48%, var(--so-color-inverse));
		--form-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--form-error: var(--so-color-error-on-inverse);
		--form-ink: var(--so-color-on-inverse);
		--form-tick: var(--so-color-on-inverse);
		--form-on-tick: var(--so-color-inverse);
		background-color: var(--form-ground);
		color: var(--so-color-on-inverse);
		border: 1px solid color-mix(in srgb, var(--so-color-on-inverse) 14%, var(--so-color-inverse));
	}
	.so-form {
		container-type: inline-size;
		border-radius: var(--so-radius-lg);
	}
	.so-form__inner {
		--signup-intro-split: 5;
		display: grid;
		gap: var(--so-space-lg);
		padding: var(--so-space-lg);
	}

	.so-form__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-xs);
	}
	.so-form__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.so-form--tone-inverse) .so-form__eyebrow {
		color: var(--so-color-accent);
	}
	/* A card title: one step under a section's heading, from the same family, weight and tracking. */
	.so-form__heading {
		font-family: var(--so-text-h2-family);
		font-size: max(var(--so-text-h3-size) * 1.4, var(--so-text-h2-size) * 0.65);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 20em;
	}
	.so-form__lead {
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--form-muted);
		max-width: 30em;
	}

	.so-form__form {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		min-width: 0;
	}
	.so-form__field {
		display: block;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.so-form__label {
		display: block;
		margin-block-end: var(--so-space-xs);
		padding: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.so-form__required {
		margin-inline-start: var(--so-space-2xs);
		color: var(--form-muted);
	}

	.so-form__control {
		/* Moved to from below, a field stops far enough under the site's header to keep its label in view. */
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + 3.5rem);
		display: block;
		width: 100%;
		min-height: 3rem;
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid var(--form-edge);
		border-radius: var(--so-radius-md);
		background-color: var(--form-field);
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.4;
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* The browser draws its own parts of a field for a light page. Autofill keeps the field's own fill and ink, and the
	   calendar and clock buttons are drawn in that ink, so both hold in a dark look. */
	.so-form__control:where(:autofill) {
		-webkit-text-fill-color: var(--form-ink);
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, var(--form-tick) 6%, var(--form-field));
	}
	.so-form__control::-webkit-calendar-picker-indicator {
		background: currentColor;
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M8 2v4M16 2v4M3 10h18'/%3E%3Cpath d='M3 4h18v18H3z'/%3E%3C/svg%3E") center / 1.125em no-repeat;
		forced-color-adjust: none;
		cursor: pointer;
	}
	.so-form__control:where([type='time'])::-webkit-calendar-picker-indicator {
		mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpath d='M12 6v6l4 2'/%3E%3C/svg%3E");
	}
	.so-form__control::placeholder {
		color: var(--form-muted);
	}
	.so-form__control:where(:focus-visible, :focus) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 1px;
		border-color: var(--so-surface-ink, var(--so-color-focus));
	}
	.so-form__control:where([aria-invalid='true']) {
		border-color: var(--form-error);
	}
	.so-form__control:where([readonly], :disabled) {
		cursor: progress;
		color: var(--form-muted);
	}
	.so-form__control:where(textarea) {
		padding-block: var(--so-space-sm);
		min-height: 7rem;
		resize: vertical;
	}
	.so-form__select {
		position: relative;
		display: block;
	}
	.so-form__select::after {
		content: '';
		position: absolute;
		inset-inline-end: var(--so-space-md);
		inset-block-start: 50%;
		width: 0.5rem;
		height: 0.5rem;
		border-inline-end: 2px solid var(--form-muted);
		border-block-end: 2px solid var(--form-muted);
		transform: translateY(-70%) rotate(45deg);
		pointer-events: none;
	}
	.so-form__control:where(select) {
		appearance: none;
		padding-inline-end: 2.75rem;
		cursor: pointer;
	}
	.so-form__control:where([type='file']) {
		padding: var(--so-space-2xs);
		cursor: pointer;
	}
	.so-form__control:where([type='file'])::file-selector-button {
		margin-inline-end: var(--so-space-sm);
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px solid var(--form-edge);
		border-radius: var(--so-radius-button);
		background-color: color-mix(in srgb, currentColor 8%, transparent);
		color: inherit;
		font: inherit;
		font-weight: var(--so-text-h3-weight);
		cursor: pointer;
	}

	.so-form__choices {
		display: block;
		min-width: 0;
	}
	.so-form__option {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-height: 2.75rem;
		cursor: pointer;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.4;
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.so-form__choices) .so-form__option {
		position: relative;
		align-items: center;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.so-form__choices) .so-form__option:where(:not(:first-of-type)) {
		margin-block-start: -1px;
	}
	:where(.so-form__choices) .so-form__option:where(:first-of-type) {
		border-start-start-radius: var(--so-radius-md);
		border-start-end-radius: var(--so-radius-md);
	}
	:where(.so-form__choices) .so-form__option:where(:last-of-type) {
		border-end-start-radius: var(--so-radius-md);
		border-end-end-radius: var(--so-radius-md);
	}
	:where(.so-form__choices) .so-form__option:where(:has(:checked)) {
		z-index: 1;
		border-color: var(--so-surface-ink, var(--so-color-brand));
		background-color: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 8%, transparent);
	}
	:where(.so-form__choices[aria-invalid='true']) .so-form__option {
		border-color: var(--form-error);
	}
	.so-form__toggle {
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
		margin: 0.125rem 0 0;
		/* Drawn in the form's own colours, so a box is never a white hole in a dark look. */
		appearance: none;
		border: 1px solid var(--form-edge);
		border-radius: min(var(--so-radius-sm), 0.375rem);
		background: var(--form-field);
		cursor: inherit;
	}
	.so-form__toggle:where([type='radio']) {
		border-radius: 50%;
	}
	.so-form__toggle:where(:checked) {
		border-color: var(--form-tick);
		background: var(--form-tick);
	}
	.so-form__toggle:where([type='checkbox']:checked)::before {
		content: '';
		display: block;
		height: 100%;
		background: var(--form-on-tick);
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3.75 8.25 6.75 11.25 12.25 5'/%3E%3C/svg%3E") center / contain no-repeat;
	}
	/* The chosen radio button: a dot, with the field's own fill ringing it. */
	.so-form__toggle:where([type='radio']:checked) {
		background: radial-gradient(circle, var(--form-tick) 0 42%, var(--form-field) 46%);
	}
	.so-form__toggle:where([aria-invalid='true']:not(:checked), .so-form__choices[aria-invalid='true'] *) {
		border-color: var(--form-error);
	}
	@media (forced-colors: active) {
		.so-form__toggle {
			appearance: auto;
		}
		.so-form__toggle:where([type='checkbox']:checked)::before {
			content: none;
		}
	}
	:where(.so-form__choices) .so-form__toggle {
		margin-block: 0;
	}
	.so-form__option-text {
		min-width: 0;
	}

	.so-form__error {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-h3-weight);
		color: var(--form-error);
	}
	.so-form__error::before {
		content: '!';
		flex: none;
		display: inline-grid;
		place-items: center;
		width: 1.15em;
		height: 1.15em;
		border-radius: var(--so-radius-button);
		background-color: var(--form-error);
		color: var(--form-ground);
		font-size: 0.85em;
		line-height: 1;
		transform: translateY(0.15em);
	}

	:where(.so-form__form) > :global(.so-form__privacy) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--form-muted);
	}
	.so-form__actions {
		display: flex;
	}
	.so-form__send {
		width: 100%;
		min-height: 3rem;
	}
	.so-form__send:where(:disabled, [aria-disabled='true']) {
		box-shadow: none;
	}
	.so-form__send:where(:disabled) {
		--so-btn-bg: color-mix(in srgb, currentColor 12%, transparent);
		--so-btn-fg: var(--form-muted);
		cursor: not-allowed;
	}
	.so-form__send:where([aria-disabled='true']) {
		cursor: progress;
	}

	/* The messages' row closes up when both are empty: the grid's gap above it is taken back. */
	.so-form__messages {
		display: grid;
		gap: var(--so-space-sm);
		margin-block-start: calc(var(--so-space-lg) * -1);
	}
	.so-form__status {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.so-form__status:where(:not(:empty)) {
		margin-block-start: var(--so-space-md);
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		border-radius: var(--so-radius-md);
		background-color: color-mix(in srgb, currentColor 6%, transparent);
	}
	/* Not connected yet: a quiet line under the button, with no panel of its own. */
	.so-form__status--setup:where(:not(:empty)) {
		padding: 0;
		border: 0;
		background: none;
		color: var(--form-muted);
	}
	.so-form__status--sent:where(:not(:empty)) {
		font-weight: var(--so-text-h3-weight);
		border-color: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 55%, transparent);
		background-color: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 9%, transparent);
	}
	.so-form__status--error:where(:not(:empty)) {
		font-weight: var(--so-text-h3-weight);
		color: var(--form-error);
		border-color: color-mix(in srgb, var(--form-error) 55%, transparent);
		background-color: color-mix(in srgb, var(--form-error) 8%, transparent);
	}

	/*
	 * One control row: with a single short field, the field and its button are one object on one baseline. The
	 * field's end corners and the button's start corners square off where they meet; the button is pushed down by
	 * the label's own height so it sits beside the input, whatever sits under the field.
	 */
	@container (min-width: 26rem) {
		.so-form__form:where(.so-form--row *) {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: 0;
		}
		:where(.so-form--row .so-form__form) > :global(*) {
			grid-column: 1 / -1;
		}
		.so-form__field:where(.so-form--row *) {
			grid-column: 1;
		}
		.so-form__actions:where(.so-form--row *) {
			grid-column: 2;
			grid-row: 1;
			align-self: start;
			margin-block-start: calc(var(--so-text-small-size) * var(--so-text-small-line-height) + var(--so-space-xs));
		}
		.so-form__control:where(.so-form--row *) {
			border-start-end-radius: 0;
			border-end-end-radius: 0;
		}
		.so-form__send:where(.so-form--row *) {
			width: auto;
			border-start-start-radius: 0;
			border-end-start-radius: 0;
			padding-inline: var(--so-space-lg);
		}
	}
	@container (min-width: 44rem) {
		.so-form__inner {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--signup-intro-split) / 11) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
			padding: var(--so-space-xl);
		}
		.so-form__intro {
			grid-column: 1;
			grid-row: 1 / span 2;
		}
		.so-form__form,
		.so-form__messages {
			grid-column: 2;
		}
		.so-form__inner:where(.so-form__inner--bare) {
			grid-template-columns: minmax(0, 1fr);
		}
		.so-form__form:where(.so-form__inner--bare *),
		.so-form__messages:where(.so-form__inner--bare *) {
			grid-column: 1;
		}
	}
	@media (min-width: 768px) {
		.so-form__inner {
			padding: var(--so-space-xl);
		}
	}
</style>
