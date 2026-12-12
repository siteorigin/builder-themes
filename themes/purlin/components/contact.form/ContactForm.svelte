<script>
	/**
	 * Contact form, plain: an eyebrow, a heading and supporting copy, then the form's fields, an optional privacy notice
	 * and the send button, with the form's own messages under it. It keeps the contract and carries no design: redesign
	 * it in the theme's own language.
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
	import { flushSync, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { has, isDate } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import { siteAddress } from '../runtime/site-address.js';
	import SoRichText from '../runtime/RichText.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoTurnstile from '../runtime/Turnstile.svelte';

	let {
		eyebrow = '',
		heading = 'Send us a message',
		headingLevel = 'h2',
		lead = 'A sentence on what to include in a message and how soon you reply.',
		provider = 'endpoint',
		endpoint = '',
		accessKey = '',
		turnstileSiteKey = '',
		formName = 'contact',
		fields,
		submitLabel = '',
		successMessage = '',
		errorMessage = '',
		privacyNotice = [],
		redirect = null,
		fallbackLabel = '',
		fallbackLink = null,
		variant_tone = 'default',
		variant_frame = 'open',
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
	// The visitor's own date, once the page is live: a date field whose earliest date is "today" takes the day it is
	// filled in, never the day the site was built, so without JavaScript it has no earliest date. A form left open past
	// midnight moves it on when a date field is focused, so its picker offers the right days, and again when it is sent.
	let today = $state();
	$effect(() => {
		live = true;
		today = localDay();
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

	// A frame drawn as an object of the trade puts the first single choice on the object itself, and the visitor's own
	// details (the name, telephone and email that end the form) in a part of their own.
	const isOwn = (i) => ['tel', 'email'].includes(fields[i]?.type) || names[i] === 'name';
	const mainChoice = $derived((fields ?? []).findIndex((field) => field?.type === 'choice'));
	const ownFrom = $derived.by(() => {
		let from = fields?.length ?? 0;
		while (from > 0 && isOwn(from - 1)) from--;
		return from;
	});
	const placeOf = (field, i) => [i === mainChoice && 'so-form__field--main', i >= ownFrom && 'so-form__field--own', i === ownFrom && 'so-form__field--own-first', field?.type === 'textarea' && 'so-form__field--long', names[i] === 'registration' && 'so-form__field--plate'];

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
		const detail = { form: netlifyName || 'contact', waitUntil: (report) => void reports.push(report) };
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
	// A date field's earliest and latest dates, and a number field's least and greatest numbers, as the browser's own
	// min and max, which it checks with JavaScript or without. A limit that is not a date or a number is left out, and so
	// is a fixed pair the wrong way round. An earliest date of "today" past the latest date leaves no date to choose,
	// which the visitor is told when they choose one.
	const limits = $derived((fields ?? []).map(limitsOf));
	function limitsOf(field) {
		const clean = (value) => String(value ?? '').trim();
		if (field?.type === 'date') {
			const earliest = clean(field.minDate);
			const latest = isDate(clean(field.maxDate)) ? clean(field.maxDate) : undefined;
			if (earliest.toLowerCase() === 'today') return { min: today, max: latest };
			const min = isDate(earliest) ? earliest : undefined;
			return min && latest && min > latest ? {} : { min, max: latest };
		}
		if (field?.type === 'number') {
			const number = (value) => (/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:e[-+]?\d+)?$/i.test(clean(value)) && Number.isFinite(Number(clean(value))) ? clean(value) : undefined);
			const [min, max] = [number(field.minNumber), number(field.maxNumber)];
			return min !== undefined && max !== undefined && Number(min) > Number(max) ? {} : { min, max };
		}
		return {};
	}
	// The visitor's date as a date field writes it (2026-03-14), in their own time zone.
	function localDay() {
		const now = new Date();
		return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n, k) => String(n).padStart(k ? 2 : 4, '0')).join('-');
	}

	// The line under a visible field's control that says what it takes ("Weekdays only"), or '' for none.
	const hintOf = (field) => (isHidden(field) ? '' : String(field?.hint ?? '').trim());
	// The first field a visitor fills in: while the form cannot send, it is described by the reason too.
	const firstShown = $derived((fields ?? []).findIndex((field) => !isHidden(field)));
	// A sheet with an introduction carries the not-connected notice under its heading rather than above its first field.
	// The ids of what describes a field's control: why the form cannot send yet (first field only), its hint, then what
	// is wrong with it.
	const describedBy = (field, i) => [!ready && i === firstShown && uid + '-setup', hintOf(field) && uid + '-' + i + '-hint', problems[i] && uid + '-' + i + '-error'].filter(Boolean).join(' ') || undefined;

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
		// A form left open past midnight: an earliest date of "today" moves on, and reaches the fields' own limits (a
		// focus may have moved it on in this same task without them), before the answers are checked.
		flushSync(() => (today = localDay()));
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

<!-- What the field takes, under its control and read with it (describedBy). -->
{#snippet hint(field, i)}{#if hintOf(field)}<p class="so-form__hint" id={uid + '-' + i + '-hint'}>{hintOf(field)}</p>{/if}{/snippet}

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
			aria-describedby={describedBy(field, i)}
			rows="5"
			placeholder={field.placeholder || undefined}
			oninput={(event) => edited(i, event)}
		></textarea>
	{:else if field.type === 'select'}
		<select
			class={['so-form__control', so_o?.field]}
			id={uid + '-' + i}
			name={names[i]}
			data-field={i}
			data-draft-field={field.id ?? i}
			required={field.required}
			disabled={status === 'sending'}
			aria-invalid={problems[i] ? 'true' : undefined}
			aria-describedby={describedBy(field, i)}
			oninput={(event) => edited(i, event)}
		>
			<!-- Empty, so a required question is not answered until a choice is picked; picked again, an optional one is cleared. -->
			<option value="">{field.placeholder || text().formChoose}</option>
			{#each choicesOf(field) as choice (choice.key)}
				<option value={choice.value} data-draft-choice={choice.id || undefined}>{choice.label}</option>
			{/each}
		</select>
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
			aria-describedby={describedBy(field, i)}
			autocomplete={AUTOCOMPLETE[field.type] ?? (names[i] === 'name' ? 'name' : undefined)}
			inputmode={field.type === 'number' ? 'decimal' : undefined}
			step={field.type === 'number' ? 'any' : undefined}
			min={limits[i]?.min}
			max={limits[i]?.max}
			onfocus={field.type === 'date' ? () => (today = localDay()) : undefined}
			spellcheck={VERBATIM.includes(field.type) ? 'false' : undefined}
			autocapitalize={VERBATIM.includes(field.type) ? 'none' : undefined}
			placeholder={field.placeholder || undefined}
			oninput={(event) => edited(i, event)}
			onblur={VERBATIM.includes(field.type) ? (event) => trimmed(i, event) : undefined}
		/>
	{/if}
{/snippet}

<!-- The first single choice follows the section in this order: rear extension, loft, kitchen,
     bathroom, whole house, then something else (leave the drawing unmarked). -->
{#snippet drawing()}
	<svg class="so-form__section" aria-hidden="true" viewBox="0 0 800 504" fill="none" stroke="currentColor" stroke-width="1.6">
		<defs>
			<pattern id={uid + '-earth'} width="12" height="12" patternUnits="userSpaceOnUse">
				<path d="M-1 13 13-1" stroke-width="1" opacity=".55" />
			</pattern>
			<pattern id={uid + '-cut'} width="5" height="5" patternUnits="userSpaceOnUse">
				<path d="M-1 6 6-1" stroke-width="1.5" />
			</pattern>
			<pattern id={uid + '-joists'} width="20" height="10" patternUnits="userSpaceOnUse" y="3">
				<path d="M0 0h5v10H0zM0 0l5 10M0 10 5 0" stroke-width="1" />
			</pattern>
		</defs>

		<!-- Washes go under the fittings so the line weights stay intact. -->
		<g stroke="none">
			<path fill="var(--drawing-loft, transparent)" d="M119 183 336 34 553 183Z" />
			<path fill="var(--drawing-bath, transparent)" d="M118 187h177v121H118z" />
			<path fill="var(--drawing-kitchen, transparent)" d="M118 313h211v120H118z" />
			<path fill="var(--drawing-extension, transparent)" d="M555 305 736 337V434H555Z" />
			<path fill="var(--drawing-house, transparent)" d="M295 187H555V434H329V308H295Z" />
		</g>

		<!-- Setting out, level marks, ground and strip footings. -->
		<g stroke-width="1" opacity=".65">
			<path stroke-dasharray="18 4 3 4" d="M336 4V466M118 137V475M554 135V475M735 307V475" />
			<path d="M93 182H48M102 307H48M102 432H48M60 171V446M118 470V492M554 470V492M735 470V492M106 483H747" />
			<path stroke-width="2.5" d="M54 188l12-12M54 313l12-12M54 438l12-12M112 489l12-12M548 489l12-12M729 489l12-12" />
			<path d="M563 182H618m-18-10 7 10 7-10zM563 307H618m-18-10 7 10 7-10z" />
		</g>
		<path d="M19 434H781" stroke-width="3" />
		<path fill={'url(#' + uid + '-earth)'} stroke="none" d="M19 436H781v14H19z" />
		<path fill={'url(#' + uid + '-cut)'} stroke-width="2" d="M112 434v22H98v12h40v-12h-14v-22M323 434v22h-14v12h40v-12h-14v-22M548 434v22h-14v12h40v-12h-14v-22M729 434v22h-14v12h40v-12h-14v-22" />
		<path d="M112 432H741v10H112z" stroke-width="2.5" fill={'url(#' + uid + '-cut)'} />

		<!-- Roof tiles, rafters, wall plates and a rooflight in the near slope. -->
		<path d="M440 97V44h34v77M436 44v-7h42v7zm8-7V23h9v14m8 0V23h9v14M440 55h34m-34 11h34m-34 11h34m-34 11h34M457 44v11m-8 0v11m17-11v11m-9 0v11m-8 0v11m17-11v11M457 88v12" />
		<path d="M80 192 336 18 592 192" stroke-width="3.5" />
		<path d="M84 199 336 28 588 199M93 202 336 37 579 202" stroke-width="2" />
		<path d="M82 195 336 23 590 195" stroke-width="6" stroke-dasharray="14 2" />
		<path d="M77 190v12h22M595 190v12h-22M332 33v39h8V33M280 76h112l12 8H268ZM328 22q8-14 16 0" stroke-width="2" />
		<path d="M184 121l74-50 13 19-74 50Z" fill="var(--drawing-paper)" stroke-width="2" />
		<path d="M190 122l67-45 5 7-67 45Zm9 12 66-45" />
		<path d="M126 177h29v6h-29zM517 177h29v6h-29zM221 116v66h-6v-62M451 116v66h6v-62M221 160l39-71m191 71-39-71" />
		<path d="M230 182v-27h41v27m-41-21h41m-21-6v27M469 181v-30h30m-30 9h42m-42 10h48" />

		<!-- Double leaves, cut floors and window reveals. -->
		<g stroke-width="3" fill={'url(#' + uid + '-cut)'}>
			<path d="M112 190v22h12v-22m-12 70v90h12v-90zm0 132v40h12v-40zM548 190v22h12v-22m-12 75v80h12v-80zm0 148v19h12v-19z" />
			<path d="M291 193v114h8V193zM325 318v114h8V318zM729 336v12h12v-12m-12 81v15h12v-15z" />
		</g>
		<path d="M118 182H554v11H118zM118 307H360v11H118zM481 307H554v11H481z" stroke-width="2.5" fill={'url(#' + uid + '-joists)'} />
		<path d="M360 307H432" stroke-width="2" />
		<path d="M111 212h15v4h-15zM111 256h15v4h-15zM116 216v40m4-40v40M111 350h15v4h-15zM111 388h15v4h-15zM116 354v34m4-34v34M546 212h15v4h-15zM546 261h15v4h-15zM552 216v45m4-45v45M732 348v69m6-69v69m-11 0h16m-16-69h16" />

		<!-- Loft desk and chair, lamp, and built-in storage. -->
		<path d="M279 148h111v4H279zm5 4v30m101-30v30m-96-30v30m91-30v30M295 143v-20h40v20h-40m20 0v5M366 148h14m-7 0-9-15 8-13-5-3-8 8 11 5" />
		<path d="M321 159h26v5h-26zm0 1-4-24h4l4 23m-1 5-3 18m23-18 3 18" />

		<!-- Bath, taps, wall-hung basin and mirror. Bed against the far wall, landing rail in front. -->
		<path d="M133 277h80v4h-80zm4 4 4 15q2 7 10 7h45q9 0 10-7l4-15m-63 22v4m51-4v4m-55-30v-12h10v4M232 269h46v4h-46zm3 4v29h40v-29m-40 10h40m-20-14v-9h7v4M240 216h30v36h-30zM245 242l14-19m-10 24 14-19" />
		<path d="M308 288h96v12h-96zm4 0v-6q0-5 6-5h80v11m0-30h6v30h-6zM312 300v7m87-7v7m-34-30q-3-8 7-8h19q5 0 5 8m-38 0v11M408 282h23v25h-23zm0 10h23m-12-10v-16m-10 0 5-13h10l5 13Z" />
		<path d="M439 303V193h7v103M318 214h46v38h-46zm4 4h38v30h-38zM322 244l13-17 9 11 6-7 10 13M367 287h-57m96 13h28" />

		<!-- Kitchen units and cooker, return stair and balustrade. -->
		<path d="M128 391h146v4H128zm3 4v34h140v-34m-99 0v34m32-34v34m35-34v34m-67-25h32m-32 12h32M239 404h32m-32 12h32M137 429v3m128-3v3M149 391v-13q0-7 6-7t6 7M205 389h32m-29 14h27v21h-27zM277 432v-99h40v99m-40-40h40m-34-17v13m0 8v10" stroke-width="2" />
		<path d="M140 332h62v30h-62zm31 0v30m-31-4h62m39-26h29v30h-29zM215 318v28l-9 9v4h32v-4l-9-9v-28m-23 37h32M131 414h41m-21-19v34m-6-30h3m6 0h3m25 0h10m-10 9h10m-10 12h10" />
		<path d="M338 432h12v-9h10v-9h10v-9h10v-9h10v-9h10v-9h10v-9h10v-9h10v-9h10v-9h10v-9h10v-9h10v-9h11v-8M354 432l127-114M350 423v-42l131-117h34v43m-165 78 131-117h34" stroke-width="2.2" />
		{#each Array(12) as _, n}
			<path d={`M${360+n*10} ${414-n*9}v-38`} />
		{/each}
		<path d="M481 307v-43m11 4v39m12-39v39M487 432v-93h47v93m-42 0v-88h37v88m-36-43h7" />

		<!-- Lean-to roof and glazing, pendant over the dining table. -->
		<path d="M560 295l193 34-2 13-191-34z" stroke-width="2.5" fill={'url(#' + uid + '-cut)'} />
		<path d="M560 300l192 34M753 329h6v14h-9M571 310v122m6-121v121m31-115v115m73-102v102m33-96v96M577 341h137" stroke-width="1" opacity=".6" />
		<path d="M599 396h95v4h-95zm6 4v32m83-32v32m-78-32v32m73-32v32M584 432v-46h3l2 24h22v4h-27m25 0 3 18m97 0v-46h-3l-2 24h-22v4h27m-25 0-3 18M646 324v36m-17 13 12-13h10l12 13zm13 0a4 4 0 0 0 8 0" stroke-width="2" />

		<!-- On phones the four specific jobs point in from above and below the section. -->
		<g class="so-form__callouts" stroke-width="2.5">
			<path d="M194 0V49L65 178V218L99 252H174M606 0V12H396L306 102M194 504V368M606 504V468L692 382V366" />
			<g fill="var(--drawing-mark)">
				<circle cx="306" cy="103" r="10" />
				<circle cx="174" cy="252" r="10" />
				<circle cx="194" cy="368" r="10" />
				<circle cx="692" cy="366" r="10" />
			</g>
		</g>
		<!-- The six leaders meet the centres of the three rows either side. -->
		<g class="so-form__leaders" stroke-width="1.5">
			<path d="M0 84H137L169 52H267L316 103M0 252H174M0 420H63L121 367H187M800 84H596L522 142M800 252H741L692 301V366M800 420H779V393" />
			<g fill="var(--drawing-mark)" stroke-width="2">
				<circle cx="316" cy="103" r="6" />
				<circle cx="174" cy="252" r="6" />
				<circle cx="187" cy="367" r="6" />
				<circle cx="522" cy="142" r="6" />
				<circle cx="692" cy="366" r="6" />
				<circle cx="779" cy="393" r="6" fill="var(--drawing-paper)" />
			</g>
		</g>
	</svg>
{/snippet}

<!-- Live regions stay in the page, outside the busy form, so their changes are announced: why the form cannot send
     yet or how sending goes, and an error. Empty, they show nothing. They stand under the button they are about; while
     the form cannot send, its first field is described by the reason too, so a screen reader hears it before filling
     anything in. -->
{#snippet messages()}
	<div class="so-form__messages">
		<p class={['so-form__status', `so-form__status--${noticeKind}`]} id={!ready ? uid + '-setup' : undefined} role="status">{notice}</p>
		<!-- While the form cannot send, another way to reach the business, when the page gives one (the call card). -->
		{#if !ready && has(fallbackLabel) && has(fallbackLink?.href)}<SoLink data-so-text={so_text?.('fallbackLabel')} link={fallbackLink} appearance="plain" class="so-form__fallback">{fallbackLabel}</SoLink>{/if}
		<p class="so-form__status so-form__status--error" role="alert">{#if status === 'error'}{errorMessage || text().formFailed}{/if}</p>
	</div>
{/snippet}

<section class={['so-form', 'so-section', `so-form--tone-${variant_tone}`, `so-form--frame-${variant_frame}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['so-form__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
		<div class={['so-form__intro', so_o?.intro]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['so-form__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		<!-- A literal tag for each heading level, as the assistant's code check requires of a copy of the form; it names the form. -->
		{#if has(heading)}
			{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h1>
			{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h3>
			{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h4>
			{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h5>
			{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h6>
			{:else}<h2 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h2>
			{/if}
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['so-form__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
		{/if}
		<div class={['so-form__body', so_o?.body]}>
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
					<fieldset class={['so-form__field', 'so-form__choices', placeOf(field, i)]} style:--so-form-count={choicesOf(field).length} role={field.type === 'choice' ? 'radiogroup' : undefined} aria-invalid={problems[i] ? 'true' : undefined} disabled={status === 'sending'}>
						<legend class={['so-form__label', so_o?.label]}>{field.label}{@render required(field)}</legend>
						{#if variant_frame === 'drawing' && i === mainChoice}{@render drawing()}{/if}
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
									aria-describedby={describedBy(field, i)}
									oninput={(event) => edited(i, event)}
								/>
								<span class={['so-form__box', field.type === 'choice' ? 'so-form__box--radio' : 'so-form__box--check']} aria-hidden="true"></span>
								<span class={['so-form__option-text', so_o?.label]}>{choice.label}</span>
							</label>
						{/each}
						{@render hint(field, i)}
						{@render fieldError(i)}
					</fieldset>
				{:else if isHidden(field)}
					<!-- Never shown: its value, else the page it is sent from, as the router has it now. -->
					<input type="hidden" name={names[i]} value={String(field.value ?? '').trim() || page.url.pathname} />
				{:else if field.type === 'checkbox'}
					<div class={['so-form__field', placeOf(field, i)]}>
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
								aria-describedby={describedBy(field, i)}
								oninput={(event) => edited(i, event)}
							/>
							<span class="so-form__box so-form__box--check" aria-hidden="true"></span>
							<span class={['so-form__option-text', so_o?.label]}>{field.label}{@render required(field)}</span>
						</label>
						{@render hint(field, i)}
						{@render fieldError(i)}
					</div>
				{:else}
					<div class={['so-form__field', placeOf(field, i)]}>
						<label class={['so-form__label', so_o?.label]} for={uid + '-' + i}>{field.label}{@render required(field)}</label>
						{@render control(field, i)}
						{@render hint(field, i)}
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
		{@render messages()}
		</div>
	</div>
</section>

<style>
	/*
	 * Purlin's contact form: squared fields with edges a control needs (3:1 against the field and the ground), labels above,
	 * the hint and the error under the control. Heading and lead at the start edge beside the form from 1024 px. Not
	 * connected, the button is quiet and the form says so in plain words before the first field: it never simulates a send.
	 *
	 * The request sheet (frame sheet) is the same form on one squared panel, like a job sheet on a clipboard: a brand
	 * tab on its top edge, the heading over a hairline, then the questions closer together, the button last. It is what
	 * a request page puts beside the call card.
	 */
	:where(.so-form--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.so-form--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.so-form--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	/* The colours the controls are drawn in. A field's edge is a control's edge, not a hairline: at least 3:1 against
	   the field and the ground under it (WCAG 1.4.11). */
	:where(.so-form) {
		--so-form-ink: var(--so-color-text);
		--so-form-muted: var(--so-color-muted);
		--so-form-field: var(--so-color-surface);
		--so-form-edge: color-mix(in srgb, var(--so-color-text) 62%, var(--so-color-surface));
		--so-form-edge-hover: var(--so-color-text);
		--so-form-raised: color-mix(in srgb, var(--so-color-text) 6%, var(--so-color-surface));
		--so-form-tick: var(--so-color-brand);
		--so-form-on-tick: var(--so-color-on-brand);
		--so-form-error: var(--so-color-error);
		--so-form-rule: var(--so-color-border);
	}
	.so-form {
		align-content: center;
		container-type: inline-size; padding-block: var(--so-space-section); }
	:where(.so-form--tone-inverse) {
		--so-form-ink: var(--so-color-on-inverse);
		--so-form-muted: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--so-form-field: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--so-form-edge: color-mix(in srgb, var(--so-color-on-inverse) 62%, var(--so-color-inverse));
		--so-form-edge-hover: var(--so-color-on-inverse);
		--so-form-raised: color-mix(in srgb, var(--so-color-on-inverse) 14%, var(--so-color-inverse));
		--so-form-tick: var(--so-color-on-inverse);
		--so-form-on-tick: var(--so-color-inverse);
		--so-form-error: var(--so-color-error-on-inverse);
		--so-form-rule: color-mix(in srgb, currentColor 26%, transparent);
		color-scheme: dark;
	}

	/* On the sign's ground the sheet keeps the light panel; an open form takes the sign's ink for its words and edges. */
	:where(.so-form--tone-brand) { background-color: var(--so-color-sign, var(--so-color-brand)); color: var(--so-color-on-sign, var(--so-color-on-brand)); }
	:where(.so-form--tone-brand:is(.so-form--frame-sheet, .so-form--frame-ticket)) .so-form__inner { color: var(--so-color-text); --so-surface-ink: initial; --so-surface-ink-text: initial; --so-surface-ink-hover: initial; --so-surface-ink-secondary: initial; --so-surface-ink-secondary-edge: initial; }
	:where(.so-form--tone-brand:not(.so-form--frame-sheet, .so-form--frame-ticket)) {
		--so-form-ink: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-form-muted: color-mix(in srgb, currentColor 88%, transparent);
		--so-form-field: color-mix(in srgb, var(--so-color-on-sign, var(--so-color-on-brand)) 8%, var(--so-color-sign, var(--so-color-brand)));
		--so-form-edge: color-mix(in srgb, var(--so-color-on-sign, var(--so-color-on-brand)) 72%, var(--so-color-sign, var(--so-color-brand)));
		--so-form-edge-hover: currentColor;
		--so-form-raised: color-mix(in srgb, var(--so-color-on-sign, var(--so-color-on-brand)) 14%, var(--so-color-sign, var(--so-color-brand)));
		--so-form-tick: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-form-on-tick: var(--so-color-sign, var(--so-color-brand));
		--so-form-error: currentColor;
		--so-form-rule: color-mix(in srgb, currentColor 30%, transparent);
	}

	.so-form__inner {
		--form-split: 5;
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.so-form__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 36rem; }
	.so-form__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.so-form__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.so-form__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.so-form__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--so-form-muted); text-wrap: pretty; }
	.so-form__body { display: flex; flex-direction: column; min-width: 0; max-width: 40rem; }

	/* Labels above their controls, the control, then what it takes and what is wrong, each field a group of its own. */
	.so-form__form { --form-drawing-share: 60; display: grid; gap: var(--so-space-lg); }
	.so-form__field { display: grid; align-content: start; gap: var(--so-space-xs); min-width: 0; margin: 0; padding: 0; border: 0; }
	.so-form__label { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); font-weight: var(--so-text-h3-weight); color: var(--so-form-ink); }
	.so-form__required { margin-inline-start: 0.2em; font-weight: var(--so-text-body-weight); color: var(--so-form-muted); }
	.so-form__control {
		display: block;
		width: 100%;
		min-width: 0;
		min-height: 3rem;
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1.5px solid var(--so-form-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-form-field);
		color: var(--so-form-ink);
		font: inherit;
	}
	/* Sent to the first field to put right, the page stops with the field's label in view under the header. */
	.so-form__control, .so-form__toggle { scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + 3.5rem); }
	.so-form__control::placeholder { color: var(--so-form-muted); opacity: 1; }
	/* Filled in by the browser, a field keeps its own fill and ink. */
	.so-form__control:where(:autofill) { -webkit-text-fill-color: var(--so-form-ink); caret-color: var(--so-form-ink); box-shadow: inset 0 0 0 100vmax var(--so-form-field); }
	.so-form__control:where(textarea) { min-height: calc(5lh + 2 * var(--so-space-xs) + 3px); resize: vertical; }
	/* A dropdown: the browser's own arrow is swapped for a square-cornered chevron at the end edge. */
	.so-form__control:where(select) {
		appearance: none;
		padding-inline-end: calc(var(--so-space-sm) + 1.5rem);
		background-image: linear-gradient(45deg, transparent 50%, var(--so-form-ink) 50%), linear-gradient(135deg, var(--so-form-ink) 50%, transparent 50%);
		background-position: calc(100% - 1.1rem) 50%, calc(100% - 0.8rem) 50%;
		background-size: 0.3rem 0.3rem;
		background-repeat: no-repeat;
		opacity: 1;
	}
	.so-form__control:where(select:dir(rtl)) { background-position: 0.8rem 50%, 1.1rem 50%; }
	@media (forced-colors: active) { .so-form__control:where(select) { appearance: auto; background-image: none; } }
	/* The browser draws its calendar and clock in black, which a dark field hides: the same signs in the field's own ink. */
	.so-form__control:where([type='date'], [type='time'])::-webkit-calendar-picker-indicator { background: var(--so-form-ink); mask: var(--picker-sign) center / 1.25rem no-repeat; opacity: 1; }
	.so-form__control:where([type='date']) { --picker-sign: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2'%3E%3Cpath d='M4 5h16v16H4zM4 10h16M8 2v5M16 2v5'/%3E%3C/svg%3E"); }
	.so-form__control:where([type='time']) { --picker-sign: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23000' stroke-width='2'%3E%3Ccircle cx='12' cy='12' r='9'/%3E%3Cpath d='M12 7v5l3 2'/%3E%3C/svg%3E"); }
	@media (forced-colors: active) { .so-form__control:where([type='date'], [type='time'])::-webkit-calendar-picker-indicator { background: CanvasText; } }
	@media (hover: hover) {
		.so-form__control:where(:hover:not([readonly], :disabled, [aria-invalid='true'])) { border-color: var(--so-form-edge-hover); }
	}
	.so-form__control:where(:focus-visible) { border-color: var(--so-form-ink); outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
	.so-form__control:where([readonly], :disabled) { background-color: var(--so-form-raised); opacity: 1; }
	/* Wrong: a thicker edge in the error colour and the words under it, so it never rests on colour alone. */
	.so-form__control:where([aria-invalid='true']) { border-color: var(--so-form-error); box-shadow: inset 0 0 0 1px var(--so-form-error); }
	.so-form__control:where([type='email'], [type='tel'], [type='url']) { direction: ltr; }
	/* In a right-to-left form those values keep left-to-right order but line up with the other fields' start edge: the
	   control's own direction is left-to-right, so its end edge is the form's start edge. */
	.so-form__control:where([type='email'], [type='tel'], [type='url']):where(:dir(rtl)) { text-align: end; }
	.so-form__control:where([type='file']) { padding-block: var(--so-space-xs); cursor: pointer; }
	.so-form__control:where([type='file'])::file-selector-button {
		margin-inline-end: var(--so-space-sm);
		padding: var(--so-space-2xs) var(--so-space-sm);
		border: 1px solid var(--so-form-edge);
		border-radius: var(--so-radius-sm);
		background: var(--so-form-raised);
		color: var(--so-form-ink);
		font: inherit;
		cursor: inherit;
	}
	.so-form__hint { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-form-muted); }
	.so-form__error { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); font-weight: var(--so-text-h3-weight); color: var(--so-form-error); }
	:where(.so-form__form) > :global(.so-form__privacy) { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-form-muted); }
	:where(.so-form__form) > :global(.so-form__privacy) :global(p) { margin: 0; }

	/* The spam trap is out of sight and takes no room, so nothing measures it as a control. */
	:where(.so-form__trap) input { width: 0; height: 0; margin: 0; padding: 0; border: 0; }

	/* Choices: a row at least 44px tall, the whole row the target, a squared box (a round one for a single choice). */
	.so-form__choices { min-inline-size: 0; gap: 0; }
	:where(.so-form__choices) > .so-form__label { float: inline-start; width: 100%; padding: 0; margin-block-end: var(--so-space-2xs); }
	.so-form__option { position: relative; display: flex; align-items: flex-start; gap: var(--so-space-sm); min-height: 44px; padding-block: var(--so-space-xs); cursor: pointer; }
	:where(.so-form__choices:disabled) .so-form__option { cursor: default; }
	.so-form__option-text { min-width: 0; line-height: var(--so-text-body-line-height); }
	.so-form__toggle { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: inherit; }
	.so-form__box {
		position: relative;
		flex: none;
		box-sizing: border-box;
		width: 1.375rem;
		height: 1.375rem;
		margin-block-start: calc((1lh - 1.375rem) / 2);
		border: 1.5px solid var(--so-form-edge);
		border-radius: var(--so-radius-sm);
		background: var(--so-form-field);
	}
	.so-form__box:where(.so-form__box--radio) { border-radius: var(--so-radius-pill); }
	.so-form__box:where(.so-form__box--check)::after {
		content: '';
		position: absolute;
		inset-inline-start: 0.4rem;
		inset-block-start: 0.1rem;
		width: 0.38rem;
		height: 0.7rem;
		border: solid var(--so-form-on-tick);
		border-width: 0;
		border-inline-end-width: 2.5px;
		border-block-end-width: 2.5px;
		opacity: 0;
		transform: rotate(45deg);
	}
	:where(.so-form__toggle:checked) + .so-form__box { border-color: var(--so-form-tick); background-color: var(--so-form-tick); }
	:where(.so-form__toggle:checked) + .so-form__box:where(.so-form__box--check)::after { opacity: 1; }
	:where(.so-form__toggle:checked) + .so-form__box:where(.so-form__box--radio) { box-shadow: inset 0 0 0 0.3rem var(--so-form-field); }
	:where(.so-form__toggle:focus-visible) + .so-form__box { outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
	:where(.so-form__toggle[aria-invalid='true']:not(:checked), .so-form__choices[aria-invalid='true'] .so-form__toggle:not(:checked)) + .so-form__box { border-color: var(--so-form-error); box-shadow: inset 0 0 0 1px var(--so-form-error); }
	:where(.so-form__toggle:disabled:not(:checked)) + .so-form__box { background: var(--so-form-raised); }
	@media (hover: hover) {
		:where(.so-form__option:hover .so-form__toggle:not(:checked, :disabled)) + .so-form__box { border-color: var(--so-form-edge-hover); }
	}
	@media (forced-colors: active) {
		.so-form__box { forced-color-adjust: none; border-color: CanvasText; background: Canvas; }
		:where(.so-form__toggle:checked) + .so-form__box { border-color: Highlight; background: Highlight; }
		.so-form__box:where(.so-form__box--check)::after { border-color: HighlightText; }
		:where(.so-form__toggle:checked) + .so-form__box:where(.so-form__box--radio) { box-shadow: inset 0 0 0 0.3rem Canvas; }
	}
	@media (prefers-reduced-motion: no-preference) {
		.so-form__control { transition: border-color 150ms ease, background-color 150ms ease; }
		.so-form__box { transition: border-color 150ms ease, background-color 150ms ease; }
	}

	/* Sending: the button sits under the last field. Not connected: it is quiet and does not answer the pointer, and the
	   words below it say why. It never pretends to have sent anything. */
	.so-form__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-md); margin-block-start: var(--so-space-xs); }
	.so-form__send:where(:disabled) {
		--so-btn-bg: color-mix(in srgb, var(--so-form-ink) 8%, transparent);
		--so-btn-bg-hover: var(--so-btn-bg);
		--so-btn-fg: var(--so-form-muted);
		border-color: color-mix(in srgb, var(--so-form-ink) 18%, transparent);
		cursor: not-allowed;
	}
	.so-form__send:where([aria-disabled='true']) { cursor: progress; }
	@media (max-width: 599.98px) { :where(.so-form__actions) .so-form__send { width: 100%; } }

	/* Both live regions stay in the page; only one with something to say takes room. */
	.so-form__messages { display: grid; gap: 0; }
	.so-form__messages:where(:has(.so-form__status:not(:empty))) { margin-block-start: var(--so-space-md); }
	:where(.so-form__status:not(:empty)) + .so-form__status:where(:not(:empty)) { margin-block-start: var(--so-space-sm); }
	.so-form__status { margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	.so-form__status:where(:not(:empty, .so-form__status--setup)) {
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid var(--so-form-rule);
		border-inline-start: 4px solid var(--so-form-tick);
		border-radius: var(--so-radius-sm);
		background: var(--so-form-raised);
		color: var(--so-form-ink);
	}
	/* Why the button cannot be used is one quiet line under it, and the other way to ask is a link after it. */
	.so-form__status:where(.so-form__status--setup) { color: var(--so-form-muted); }
	:where(.so-form__messages) :global(.so-form__fallback) {
		display: inline-flex;
		align-items: center;
		justify-self: start;
		min-height: 44px;
		color: var(--so-form-ink);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 4px;
	}
	@media (hover: hover) { :where(.so-form__messages) :global(.so-form__fallback:where(:hover)) { text-decoration-thickness: 2px; } }
	.so-form__status:where(.so-form__status--sent) { font-weight: var(--so-text-h3-weight); }
	.so-form__status:where(.so-form__status--error) { border-inline-start-color: var(--so-form-error); font-weight: var(--so-text-h3-weight); }

	/* The request sheet: on a panel of its own with a brand tab along its top edge. */
	:where(.so-form--frame-sheet) {
		--so-form-panel: var(--so-color-surface);
		--so-form-panel-edge: var(--so-color-border);
	}
	:where(.so-form--frame-sheet.so-form--tone-inverse) {
		--so-form-panel: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
		--so-form-panel-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}
	:where(.so-form--frame-sheet) .so-form__inner {
		position: relative;
		gap: var(--so-space-md);
		max-width: min(46rem, 100% - 2 * var(--so-container-gutter));
		padding: clamp(var(--so-space-md), 5cqi, var(--so-space-xl));
		border: 1px solid var(--so-form-panel-edge);
		border-block-start: 3px solid var(--so-surface-ink, var(--so-color-brand));
		border-radius: var(--so-radius-lg);
		background-color: var(--so-form-panel);
		box-shadow: var(--so-shadow-sm);
	}
	:where(.so-form--frame-sheet) .so-form__intro { max-width: none; gap: var(--so-space-xs); padding-block-end: var(--so-space-md); border-block-end: 1px solid var(--so-form-rule); }
	:where(.so-form--frame-sheet) .so-form__heading {
		font-size: calc(var(--so-text-h3-size) * 1.2);
		line-height: var(--so-text-h3-line-height);
	}
	:where(.so-form--frame-sheet) .so-form__lead { font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); }
	:where(.so-form--frame-sheet) .so-form__body { max-width: none; }
	:where(.so-form--frame-sheet) .so-form__form { gap: var(--so-space-md); }
	/* Who to reach comes first, then the job: the first question after the phone and email fields (and a choice right
	   after them, such as how to reach you) starts under a hairline, while the fields stand in one column. */
	@container (max-width: 33.99rem) {
		:where(.so-form--frame-sheet) .so-form__field:where(:has(:is(input[type='tel'], input[type='email'])) + .so-form__field:not(.so-form__choices, :has(:is(input[type='tel'], input[type='email'])))),
		:where(.so-form--frame-sheet) .so-form__field:where(:has(:is(input[type='tel'], input[type='email'])) + .so-form__choices + .so-form__field) {
			margin-block-start: var(--so-space-xs);
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid var(--so-form-rule);
		}
	}
	:where(.so-form--frame-sheet) .so-form__actions { margin-block-start: var(--so-space-sm); padding-block-start: var(--so-space-md); border-block-start: 1px solid var(--so-form-rule); }
	@media (forced-colors: active) { :where(.so-form--frame-sheet) .so-form__inner { border-block-start-color: CanvasText; } }

	@container (min-width: 34rem) {
		/* On the sheet short answers pair up two to a row; choices, long answers and the button keep the width. */
		:where(.so-form--frame-sheet) .so-form__form { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-md); }
		:where(.so-form--frame-sheet .so-form__form) > :global(*) { grid-column: 1 / -1; }
		:where(.so-form--frame-sheet .so-form__form) > .so-form__field:where(:not(fieldset):not(:has(textarea))) { grid-column: auto; }
	}
	@container (min-width: 60rem) {
		.so-form__inner {
			--form-columns: max(2, var(--so-grid-columns));
			--form-line: calc(round(max(1, min(var(--form-columns) - 1, var(--form-columns) * var(--form-split) / 12)), 1) + 1);
			grid-template-columns: repeat(var(--form-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.so-form__intro { grid-column: 1 / var(--form-line); max-width: none; }
		.so-form__body { grid-column: var(--form-line) / -1; max-width: none; }
		.so-form__intro:where(:only-child) { grid-column: 1 / -1; }
		.so-form__body:where(:only-child) { grid-column: 1 / span round(var(--form-columns) * 2 / 3, 1); }
		/* Beside its introduction the open form pairs its short answers too. */
		:where(.so-form--frame-open) .so-form__form { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-md); }
		:where(.so-form--frame-open .so-form__form) > :global(*) { grid-column: 1 / -1; }
		:where(.so-form--frame-open .so-form__form) > .so-form__field:where(:not(fieldset):not(:has(textarea))) { grid-column: auto; }
		:where(:is(.so-form--frame-sheet, .so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves)) .so-form__inner { grid-template-columns: minmax(0, 1fr); }
		:where(:is(.so-form--frame-sheet, .so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves)) .so-form__intro, :where(:is(.so-form--frame-sheet, .so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves)) .so-form__body { grid-column: 1 / -1; max-width: none; }
	}
	@media (forced-colors: active) { .so-form__eyebrow::before { background: Highlight; } }

	/*
	 * A frame drawn as an object of the trade: a job card, a fuse board, a run of pipe. The first single choice is the
	 * object's own part (a box to tick, a switch, a valve), the job's other questions follow, and the visitor's own
	 * details stand together at the end with the button. The heading is the page's, large, with the lead beside it.
	 */
	:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__inner { gap: var(--so-space-lg); }
	:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__intro { max-width: none; }
	:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__heading { font-size: min(var(--so-text-display-size), 11cqi); line-height: 0.98; letter-spacing: var(--so-text-display-tracking, inherit); }
	:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__lead { max-width: 36em; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); }
	:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__body { max-width: none; }
	:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__form { grid-template-columns: minmax(0, 1fr); gap: var(--so-space-lg) var(--so-space-md); }
	@container (min-width: 46rem) {
		:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__intro { grid-template-columns: minmax(0, 1fr) minmax(0, 24rem); column-gap: var(--so-space-xl); align-items: end; }
		:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__eyebrow { grid-column: 1 / -1; }
		:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__heading { font-size: min(calc(1.15 * var(--so-text-display-size)), 7cqi); }
		:where(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__form { grid-template-columns: repeat(6, minmax(0, 1fr)); }
		:where(:is(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__form) > :global(*) { grid-column: 1 / -1; }
		:where(:is(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__form) > .so-form__field:where(:not(.so-form__field--main)) { grid-column: span 2; }
		:where(:is(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__form) > .so-form__field--long { grid-column: span 4; grid-row: span 2; }
		/* The first of the visitor's own details starts a row, whatever came before it. */
		:where(:is(.so-form--frame-ticket, .so-form--frame-board, .so-form--frame-valves) .so-form__form) > .so-form__field--own-first { grid-column: 1 / span 2; }
	}

	/*
	 * The job card: one sheet on the workshop's ground, punched at the top, with ruled lines to write on. The work is a
	 * list of boxes to tick, a field sent as "registration" is a number plate, and the visitor's details are the stub
	 * under the perforation.
	 */
	:where(.so-form--frame-ticket) {
		--so-form-panel: var(--so-color-surface);
		--so-form-punch: var(--so-color-background);
	}
	:where(.so-form--frame-ticket.so-form--tone-brand) { --so-form-punch: var(--so-color-sign, var(--so-color-brand)); }
	:where(.so-form--frame-ticket.so-form--tone-muted) { --so-form-punch: var(--so-color-surface-alt); }
	:where(.so-form--frame-ticket.so-form--tone-inverse) { --so-form-punch: var(--so-color-inverse); --so-form-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse)); }
	.so-form:where(.so-form--frame-ticket) { padding-block: clamp(var(--so-space-md), 4cqi, var(--so-space-2xl)); }
	:where(.so-form--frame-ticket) .so-form__inner {
		position: relative;
		max-width: min(var(--so-container-content), 100% - 2 * var(--so-space-sm));
		padding: clamp(var(--so-space-md), 4cqi, var(--so-space-2xl));
		padding-block-start: calc(clamp(var(--so-space-md), 4cqi, var(--so-space-2xl)) + 2.5rem);
		border-radius: var(--so-radius-md);
		background: var(--so-form-panel);
		box-shadow: var(--so-shadow-md);
	}
	/* The hole it hangs from. */
	:where(.so-form--frame-ticket) .so-form__inner::before { content: ''; position: absolute; inset-block-start: 1rem; inset-inline: 0; width: 1.75rem; height: 1.75rem; margin-inline: auto; border-radius: 50%; background: var(--so-form-punch); box-shadow: 0 0 0 0.375rem color-mix(in srgb, var(--so-form-ink) 10%, var(--so-form-panel)); }
	:where(.so-form--frame-ticket) .so-form__intro { padding-block-end: var(--so-space-md); border-block-end: 4px solid var(--so-form-ink); }
	:where(.so-form--frame-ticket) .so-form__control {
		border: 0;
		border-block-end: 2px solid var(--so-form-edge);
		border-radius: 0;
		background-color: transparent;
		padding-inline: 0;
		font-size: calc(1.15 * var(--so-text-body-size));
	}
	:where(.so-form--frame-ticket) .so-form__control:where([aria-invalid='true']) { border-color: var(--so-form-error); box-shadow: 0 2px 0 var(--so-form-error); }
	/* Lines to write on, one to each line of the answer. */
	:where(.so-form--frame-ticket) .so-form__control:where(textarea) {
		--so-form-line: 2.25rem;
		min-height: calc(5 * var(--so-form-line));
		padding-block: 0;
		border: 0;
		line-height: var(--so-form-line);
		background: repeating-linear-gradient(transparent 0 calc(var(--so-form-line) - 2px), var(--so-form-edge) 0 var(--so-form-line)) local;
		background-color: transparent;
	}
	/* Boxes to tick, in ruled columns. */
	:where(.so-form--frame-ticket) .so-form__field--main { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.5rem), 1fr)); gap: 0 var(--so-space-md); }
	:where(.so-form--frame-ticket .so-form__field--main) > .so-form__label { float: none; margin: 0; padding-block-end: var(--so-space-2xs); }
	:where(.so-form--frame-ticket .so-form__field--main) > .so-form__hint, :where(.so-form--frame-ticket .so-form__field--main) > .so-form__error { grid-column: 1 / -1; padding-block-start: var(--so-space-xs); }
	:where(.so-form--frame-ticket .so-form__field--main) > .so-form__option { align-items: center; min-height: 3.25rem; border-block-start: 1px solid var(--so-form-rule); font-size: calc(1.1 * var(--so-text-body-size)); font-weight: var(--so-text-h3-weight); }
	:where(.so-form--frame-ticket .so-form__field--main) .so-form__box { width: 1.75rem; height: 1.75rem; margin: 0; border-width: 2px; border-radius: 0; }
	:where(.so-form--frame-ticket .so-form__field--main .so-form__toggle:checked) + .so-form__box {
		background: linear-gradient(45deg, transparent 44%, var(--so-form-on-tick) 44% 56%, transparent 56%), linear-gradient(-45deg, transparent 44%, var(--so-form-on-tick) 44% 56%, transparent 56%), var(--so-form-tick);
		box-shadow: none;
	}
	/* The number plate: wide letters on the highlight, a screw at each end. */
	:where(.so-form--frame-ticket .so-form__field--plate) .so-form__control {
		--so-form-ink: var(--so-color-on-accent, var(--so-color-text));
		min-height: 5rem;
		padding-inline: 2.25rem;
		border: 3px solid var(--so-form-ink);
		border-radius: var(--so-radius-md);
		background: radial-gradient(circle, var(--so-form-ink) 0.22rem, transparent 0.26rem) 0.5rem 50% / 1rem 1rem no-repeat, radial-gradient(circle, var(--so-form-ink) 0.22rem, transparent 0.26rem) calc(100% - 0.5rem) 50% / 1rem 1rem no-repeat, var(--so-color-accent);
		color: var(--so-form-ink);
		font-family: var(--so-text-display-family);
		font-size: clamp(1.3 * var(--so-text-h3-size), 2.5cqi, 2 * var(--so-text-h3-size));
		font-weight: var(--so-text-display-weight);
		line-height: 1;
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-align: center;
		text-transform: uppercase;
	}
	/* The perforation, out to both edges of the card, and the stub under it. */
	:where(.so-form--frame-ticket) .so-form__field--own-first { position: relative; margin-block-start: var(--so-space-lg); padding-block-start: var(--so-space-xl); }
	:where(.so-form--frame-ticket) .so-form__field--own-first::before {
		content: '';
		position: absolute;
		inset-block-start: 0;
		inset-inline-start: calc(-1 * clamp(var(--so-space-md), 4cqi, var(--so-space-2xl)));
		width: min(var(--so-container-content), 100cqi - 2 * var(--so-space-sm));
		height: 0.75rem;
		background: radial-gradient(circle, var(--so-form-punch) 0.25rem, transparent 0.29rem) 0 50% / 1.125rem 0.75rem repeat-x;
		pointer-events: none;
	}
	@container (min-width: 46rem) {
		:where(.so-form--frame-ticket) .so-form__field--own:where(:not(.so-form__field--own-first)) { margin-block-start: var(--so-space-lg); padding-block-start: var(--so-space-xl); }
	}

	:where(.so-form--frame-ticket .so-form__form) > .so-form__field--long { grid-column: 1 / -1; grid-row: auto; }

	/*
	 * The fuse board: one switch to each kind of job, on the rails the opening's switches clip to. They are all down
	 * until one is put up, and that one is lit. Any other single choice is a pair of smaller switches.
	 */
	:where(.so-form--frame-board, .so-form--frame-valves) { --so-form-ground: var(--so-color-sign, var(--so-color-brand)); --so-form-lit: var(--so-color-sign-action, var(--so-color-accent)); }
	:where(:is(.so-form--frame-board, .so-form--frame-valves).so-form--tone-default) { --so-form-ground: var(--so-color-background); --so-form-lit: var(--so-color-brand); }
	:where(:is(.so-form--frame-board, .so-form--frame-valves).so-form--tone-muted) { --so-form-ground: var(--so-color-surface-alt); --so-form-lit: var(--so-color-brand); }
	:where(:is(.so-form--frame-board, .so-form--frame-valves).so-form--tone-inverse) { --so-form-ground: var(--so-color-inverse); --so-form-lit: var(--so-color-accent); }
	.so-form:where(.so-form--frame-board, .so-form--frame-valves) { overflow-x: clip; padding-block: clamp(var(--so-space-lg), 4cqi, var(--so-space-2xl)); }
	:where(.so-form--frame-board) .so-form__choices { display: grid; }
	:where(.so-form--frame-board .so-form__choices) > .so-form__label { float: none; margin: 0; padding-block-end: var(--so-space-xs); font-size: var(--so-text-h3-size); }
	:where(.so-form--frame-board) .so-form__choices:where(:not(.so-form__field--main)) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 0.5rem; align-self: start; }
	:where(.so-form--frame-board .so-form__choices) > :is(.so-form__hint, .so-form__error, .so-form__label) { grid-column: 1 / -1; }
	:where(.so-form--frame-board) .so-form__field--main { position: relative; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.5rem; }
	:where(.so-form--frame-board .so-form__choices) > .so-form__option {
		z-index: 1;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding: var(--so-space-sm);
		border-radius: 0.375rem;
		background: var(--so-form-ink);
		color: var(--so-form-ground);
		font-weight: var(--so-text-h3-weight);
		box-shadow: inset 0 -0.25rem 0 color-mix(in srgb, var(--so-form-ground) 22%, var(--so-form-ink));
	}
	:where(.so-form--frame-board .so-form__choices) .so-form__option-text { color: inherit; font-size: clamp(0.9 * var(--so-text-body-size), 4cqi, 1.1 * var(--so-text-body-size)); line-height: 1.25; text-wrap: balance; }
	/* The switch: a slot with a lever in it, down and dim, or up and lit. */
	:where(.so-form--frame-board .so-form__choices) .so-form__box {
		--so-form-slot: 4.5rem;
		width: 100%;
		height: var(--so-form-slot);
		margin: 0;
		border: 0;
		border-radius: 0.25rem;
		background: var(--so-form-ground);
		box-shadow: none;
	}
	:where(.so-form--frame-board .so-form__choices) .so-form__box::after {
		content: '';
		position: absolute;
		inset: auto 0.3rem 0.3rem;
		height: calc(0.54 * var(--so-form-slot));
		border-radius: 0.2rem;
		background: linear-gradient(color-mix(in srgb, var(--so-form-ink) 62%, var(--so-form-ground)) 84%, color-mix(in srgb, var(--so-form-ink) 46%, var(--so-form-ground)) 84%);
	}
	:where(.so-form--frame-board .so-form__choices .so-form__toggle:checked) + .so-form__box::after {
		translate: 0 calc(-0.46 * var(--so-form-slot) + 0.6rem);
		background: linear-gradient(color-mix(in srgb, var(--so-form-lit) 70%, var(--so-form-ink)) 14%, var(--so-form-lit) 14% 86%, color-mix(in srgb, var(--so-form-lit) 70%, var(--so-form-ground)) 86%);
	}
	:where(.so-form--frame-board .so-form__choices) > .so-form__option:where(:has(:checked)) { outline: 3px solid var(--so-form-lit); outline-offset: 2px; }
	:where(.so-form--frame-board .so-form__choices) > .so-form__option:where(:has(:focus-visible)) { outline: 3px solid var(--so-form-ink); outline-offset: 4px; }
	:where(.so-form--frame-board .so-form__choices .so-form__toggle:focus-visible) + .so-form__box { outline: 0; }
	:where(.so-form--frame-board .so-form__choices[aria-invalid='true']) > .so-form__option { box-shadow: inset 0 0 0 3px var(--so-form-error), inset 0 0 0 5px var(--so-form-ground); }
	:where(.so-form--frame-board .so-form__choices:not(.so-form__field--main)) .so-form__box { --so-form-slot: 3rem; }
	@media (hover: hover) {
		:where(.so-form--frame-board .so-form__option:hover .so-form__toggle:not(:checked, :disabled)) + .so-form__box::after { background: linear-gradient(var(--so-form-ink) 84%, color-mix(in srgb, var(--so-form-ink) 60%, var(--so-form-ground)) 84%); }
	}
	@container (min-width: 46rem) {
		:where(.so-form--frame-board) .so-form__field--main { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; }
		:where(.so-form--frame-board .so-form__field--main) .so-form__box { --so-form-slot: 5.5rem; }
		/* Two rails behind the switches, out to both edges of the screen. */
		:where(.so-form--frame-board .so-form__field--main) > .so-form__label::after { content: ''; position: absolute; inset-inline-start: calc(50% - 50cqi); width: 100cqi; inset-block: 5.5rem 4.5rem; border-block: 0.75rem solid color-mix(in srgb, var(--so-form-ink) 26%, var(--so-form-ground)); pointer-events: none; }
	}
	@container (min-width: 64rem) {
		:where(.so-form--frame-board) .so-form__field--main { grid-template-columns: repeat(min(var(--so-form-count), 8), minmax(0, 1fr)); }
		.so-form__field--main:where(.so-form--frame-board *):where(:has(> :nth-child(9 of .so-form__option))) { grid-template-columns: repeat(6, minmax(0, 1fr)); }
		:where(.so-form--frame-board .so-form__field--main) > .so-form__option { min-height: 13rem; }
		:where(.so-form--frame-board .so-form__field--main) .so-form__box { --so-form-slot: 7.5rem; }
		:where(.so-form--frame-board .so-form__field--main) .so-form__option-text { font-size: clamp(0.8 * var(--so-text-body-size), 1.22cqi, 1.1 * var(--so-text-body-size)); }
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.so-form--frame-board .so-form__choices) .so-form__box::after { transition: translate 120ms cubic-bezier(0.2, 0, 0, 1); }
	}
	@media (forced-colors: active) { :where(.so-form--frame-board .so-form__choices) .so-form__box::after { background: ButtonText; } :where(.so-form--frame-board .so-form__choices .so-form__toggle:checked) + .so-form__box::after { background: Highlight; } }

	/*
	 * A run of pipe with a valve to each kind of job. The pipe is full up to the valves; opening one turns its handle in
	 * line with the branch and lets the colour through to the name under it.
	 */
	:where(.so-form--frame-valves) .so-form__field--main { --so-form-pipe: 1.25rem; --so-form-dry-ink: color-mix(in srgb, var(--so-form-ink) 34%, var(--so-form-ground)); position: relative; display: grid; }
	:where(.so-form--frame-valves .so-form__field--main) > .so-form__label { float: none; margin: 0; padding-block-end: var(--so-space-sm); font-size: var(--so-text-h3-size); }
	:where(.so-form--frame-valves .so-form__field--main) > .so-form__option { align-items: center; gap: var(--so-space-sm); min-height: 4rem; padding-block: 0; font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); }
	:where(.so-form--frame-valves .so-form__field--main) .so-form__option-text { line-height: 1.2; text-wrap: balance; }
	:where(.so-form--frame-valves .so-form__field--main) > .so-form__error { padding-block-start: var(--so-space-xs); }
	/* The pipe itself runs behind every branch. */
	:where(.so-form--frame-valves .so-form__field--main) > .so-form__option::before { content: ''; position: absolute; inset-inline-start: 0; inset-block: 0; width: var(--so-form-pipe); background: var(--so-form-lit); pointer-events: none; }
	:where(.so-form--frame-valves .so-form__field--main) > .so-form__option:where(:nth-last-child(1 of .so-form__option))::before { inset-block-end: calc(50% - var(--so-form-pipe) / 2); border-end-start-radius: calc(var(--so-form-pipe) / 2); }
	/* The branch, then the valve's body on it and its handle across. */
	:where(.so-form--frame-valves .so-form__field--main) .so-form__box { width: 6.5rem; height: var(--so-form-pipe); margin: 0; border: 0; border-radius: 0; background: linear-gradient(to right, var(--so-form-lit) 50%, var(--so-form-flow, var(--so-form-dry-ink)) 0); box-shadow: none; }
	:where(.so-form--frame-valves .so-form__field--main) .so-form__box:where(:dir(rtl)) { background: linear-gradient(to left, var(--so-form-lit) 50%, var(--so-form-flow, var(--so-form-dry-ink)) 0); }
	:where(.so-form--frame-valves .so-form__field--main) .so-form__box::before { content: ''; position: absolute; inset-block: -0.35rem; inset-inline: calc(50% - 0.9rem); border-radius: 0.25rem; background: var(--so-form-ink); }
	:where(.so-form--frame-valves .so-form__field--main) .so-form__box::after { content: ''; position: absolute; inset-block: calc(50% - 1.5rem); inset-inline: calc(50% - 0.3rem); border: 2px solid var(--so-form-ground); border-radius: 0.4rem; background: var(--so-form-ink); }
	:where(.so-form--frame-valves .so-form__field--main .so-form__toggle:checked) + .so-form__box { --so-form-flow: var(--so-form-lit); box-shadow: none; }
	:where(.so-form--frame-valves .so-form__field--main .so-form__toggle:checked) + .so-form__box::after { rotate: 90deg; background: var(--so-form-lit); }
	:where(.so-form--frame-valves .so-form__field--main .so-form__toggle:checked) ~ .so-form__option-text { text-decoration: underline; text-decoration-color: var(--so-form-lit); text-decoration-thickness: 0.2em; text-underline-offset: 0.25em; }
	:where(.so-form--frame-valves .so-form__field--main) > .so-form__option:where(:has(:focus-visible)) { outline: 3px solid var(--so-form-ink); outline-offset: 2px; }
	:where(.so-form--frame-valves .so-form__field--main .so-form__toggle:focus-visible) + .so-form__box { outline: 0; }
	:where(.so-form--frame-valves .so-form__field--main[aria-invalid='true'] .so-form__toggle:not(:checked)) + .so-form__box { border: 0; box-shadow: none; }
	@media (hover: hover) {
		:where(.so-form--frame-valves .so-form__field--main > .so-form__option:hover) .so-form__box::after { background: var(--so-form-lit); }
	}
	@container (min-width: 64rem) {
		:where(.so-form--frame-valves) .so-form__heading { font-size: min(var(--so-text-display-size), 5.6cqi); }
		:where(.so-form--frame-valves) .so-form__field--main { grid-template-columns: repeat(min(var(--so-form-count), 8), minmax(0, 1fr)); column-gap: var(--so-space-sm); }
		:where(.so-form--frame-valves .so-form__field--main) > :is(.so-form__label, .so-form__hint, .so-form__error) { grid-column: 1 / -1; }
		:where(.so-form--frame-valves .so-form__field--main) > .so-form__option { flex-direction: column; align-items: flex-start; padding-block: var(--so-form-pipe) var(--so-space-xs); gap: var(--so-space-xs); font-size: clamp(0.9 * var(--so-text-body-size), 1.4cqi, var(--so-text-h3-size)); }
		/* Level along the top, from the edge of the screen to the last branch, where it turns down. */
		:where(.so-form--frame-valves .so-form__field--main) > .so-form__option::before { inset-block: 0 auto; inset-inline: 0 calc(-1 * var(--so-space-sm)); width: auto; height: var(--so-form-pipe); }
		:where(.so-form--frame-valves .so-form__field--main) > .so-form__option:where(:nth-child(1 of .so-form__option))::before { inset-inline-start: calc(-1 * max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2)); }
		:where(.so-form--frame-valves .so-form__field--main) > .so-form__option:where(:nth-last-child(1 of .so-form__option))::before { inset-block-end: auto; inset-inline-end: calc(100% - var(--so-form-pipe)); border-end-start-radius: 0; border-start-end-radius: calc(var(--so-form-pipe) / 2); }
		:where(.so-form--frame-valves .so-form__field--main) .so-form__box { width: var(--so-form-pipe); height: 6.5rem; background: linear-gradient(var(--so-form-lit) 50%, var(--so-form-flow, var(--so-form-dry-ink)) 0); }
		:where(.so-form--frame-valves .so-form__field--main) .so-form__box::before { inset-block: calc(50% - 0.9rem); inset-inline: -0.35rem; }
		:where(.so-form--frame-valves .so-form__field--main) .so-form__box::after { inset-block: calc(50% - 0.3rem); inset-inline: calc(50% - 1.5rem); }
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.so-form--frame-valves .so-form__field--main) .so-form__box::after { transition: rotate 180ms cubic-bezier(0.2, 0, 0, 1); }
	}
	@media (forced-colors: active) {
		:where(.so-form--frame-valves .so-form__field--main) .so-form__box { background: CanvasText; }
		:where(.so-form--frame-valves .so-form__field--main .so-form__toggle:checked) + .so-form__box { background: Highlight; }
		:where(.so-form--frame-ticket .so-form__field--main .so-form__toggle:checked) + .so-form__box { background: Highlight; }
	}

	/* House drawing. The title, section and ruled entries share one sheet. Only a full key of six has leaders. */
	.so-form:where(.so-form--frame-drawing) {
		--drawing-paper: var(--so-color-background);
		--drawing-rule: color-mix(in srgb, currentColor 42%, transparent);
		--drawing-mark: var(--so-color-accent);
		--drawing-wash: color-mix(in srgb, var(--drawing-mark) 60%, var(--drawing-paper));
		--drawing-inset: clamp(var(--so-space-sm), 2cqi, var(--so-space-lg));
		padding-block: var(--so-space-xl);
	}
	.so-form:where(.so-form--frame-drawing:is(.so-form--tone-inverse, .so-form--tone-brand)) {
		--drawing-paper: var(--so-form-field, var(--so-color-surface));
	}
	:where(.so-form--frame-drawing) .so-form__inner {
		inline-size: min(var(--so-container-content), 100% - 2 * var(--so-container-gutter));
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		padding: 0;
		border: 1px solid currentColor;
		background: var(--drawing-paper);
	}
	:where(.so-form--frame-drawing) .so-form__intro,
	:where(.so-form--frame-drawing) .so-form__body { grid-column: 1 / -1; max-inline-size: none; }
	:where(.so-form--frame-drawing) .so-form__intro { gap: var(--so-space-xs); padding: var(--drawing-inset); }
	:where(.so-form--frame-drawing) .so-form__heading {
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		font-weight: var(--so-text-h1-weight);
	}
	:where(.so-form--frame-drawing) .so-form__lead {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.so-form--frame-drawing) .so-form__form { grid-template-columns: minmax(0, 1fr); gap: 0; }
	:where(.so-form--frame-drawing) .so-form__form > :where(:global(*)) { grid-column: 1 / -1; }
	:where(.so-form--frame-drawing) .so-form__field,
	:where(.so-form--frame-drawing) .so-form__actions {
		margin: 0;
		padding-block: var(--so-space-md);
		padding-inline: var(--drawing-inset);
		border-block-start: 1px solid var(--drawing-rule);
	}
	:where(.so-form--frame-drawing) .so-form__field--own-first { border-block-start-color: currentColor; }
	:where(.so-form--frame-drawing) .so-form__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-stretch: var(--so-container-label-lettering, normal);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.so-form--frame-drawing) .so-form__control {
		border-width: 0;
		border-block-end-width: 1.5px;
		border-radius: 0;
	}
	:where(.so-form--frame-drawing .so-form__field--long) .so-form__control {
		block-size: calc(4lh + 2 * var(--so-space-xs));
		min-block-size: calc(3lh + 2 * var(--so-space-xs));
		background-image: linear-gradient(color-mix(in srgb, currentColor 14%, transparent) 1px, transparent 1px);
		background-size: 100% 1lh;
		background-position: 0 var(--so-space-xs);
		background-attachment: local;
	}
	:where(.so-form--frame-drawing) .so-form__messages:where(:has(.so-form__status:not(:empty))) {
		margin: 0;
		padding-inline: var(--drawing-inset);
		padding-block-end: var(--so-space-md);
	}
	:where(.so-form--frame-drawing .so-form__form) > :global(.so-form__privacy) { padding: var(--drawing-inset); }
	:where(.so-form--frame-drawing) .so-form__field--main {
		grid-template-columns: repeat(clamp(1, var(--so-form-count, 1), 2), minmax(0, 1fr));
		column-gap: var(--so-space-sm);
		align-items: center;
		border-block-start-color: currentColor;
		background-image: radial-gradient(color-mix(in srgb, currentColor 13%, transparent) .8px, transparent 1px);
		background-size: var(--so-space-md) var(--so-space-md);
	}
	:where(.so-form--frame-drawing .so-form__field--main) > .so-form__label,
	:where(.so-form--frame-drawing .so-form__field--main) > .so-form__hint,
	:where(.so-form--frame-drawing .so-form__field--main) > .so-form__error,
	.so-form__section { grid-column: 1 / -1; }
	.so-form__section { display: block; inline-size: 100%; max-inline-size: 44rem; justify-self: center; }
	.so-form__section:where(:dir(rtl)) { scale: -1 1; }
	/* Change washes in the same paint as the radio, even with a site-wide transition duration. */
	.so-form__section :where(path) { transition-property: none; }
	.so-form__leaders, .so-form__callouts { display: none; }
	:where(.so-form__field--main:has(.so-form__option:nth-of-type(1) :checked)) .so-form__section { --drawing-extension: var(--drawing-wash); }
	:where(.so-form__field--main:has(.so-form__option:nth-of-type(2) :checked)) .so-form__section { --drawing-loft: var(--drawing-wash); }
	:where(.so-form__field--main:has(.so-form__option:nth-of-type(3) :checked)) .so-form__section { --drawing-kitchen: var(--drawing-wash); }
	:where(.so-form__field--main:has(.so-form__option:nth-of-type(4) :checked)) .so-form__section { --drawing-bath: var(--drawing-wash); }
	:where(.so-form__field--main:has(.so-form__option:nth-of-type(5) :checked)) .so-form__section {
		--drawing-extension: var(--drawing-wash);
		--drawing-loft: var(--drawing-wash);
		--drawing-kitchen: var(--drawing-wash);
		--drawing-bath: var(--drawing-wash);
		--drawing-house: var(--drawing-wash);
	}
	:where(.so-form--frame-drawing .so-form__field--main) .so-form__option {
		align-items: center;
		gap: var(--so-space-xs);
		align-self: stretch;
		min-block-size: 48px;
		border-block-start: 1px solid var(--drawing-rule);
	}
	:where(.so-form--frame-drawing .so-form__field--main) .so-form__option-text {
		text-wrap: balance;
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		font-size: var(--so-text-body-size);
		font-stretch: min(100%, var(--so-container-display-lettering, 100%));
		line-height: var(--so-text-h3-line-height);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.so-form--frame-drawing .so-form__field--main) .so-form__box { margin: 0; }
	@media (forced-colors: none) {
		:where(.so-form--frame-drawing .so-form__field--main:not([aria-invalid=true])) .so-form__box { border-color: currentColor; }
		:where(.so-form--frame-drawing .so-form__field--main .so-form__toggle:checked) + .so-form__box { background: currentColor; box-shadow: inset 0 0 0 .25rem var(--drawing-mark); }
	}
	:where(.so-form--frame-drawing .so-form__field--main .so-form__toggle:focus-visible) + .so-form__box { outline: 3px solid currentColor; outline-offset: 3px; }
	@media (hover: hover) {
		:where(.so-form--frame-drawing .so-form__option:hover:has(:enabled)) .so-form__option-text { text-decoration: underline; text-underline-offset: .2em; }
	}
	@container (max-width: 44.99rem) {
		:where(.so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__callouts { display: inline; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) > .so-form__option:where(:nth-of-type(4)) { grid-area: 2 / 1; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) > .so-form__option:where(:nth-of-type(2)) { grid-area: 2 / 2; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) > .so-form__option:where(:nth-of-type(3)) { grid-area: 4 / 1; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) > .so-form__option:where(:nth-of-type(1)) { grid-area: 4 / 2; }
	}
	@container (max-width: 23.99rem) {
		:where(.so-form--frame-drawing .so-form__field--main) .so-form__option:where(:nth-of-type(n+5)) { grid-column: 1 / -1; }
		:where(.so-form--frame-drawing .so-form__field--main) .so-form__option-text { font-stretch: min(76%, var(--so-container-display-lettering, 100%)); }
	}
	@container (max-width: 27rem) {
		:where(.so-form--frame-drawing .so-form__field--main) .so-form__option-text { font-size: var(--so-text-small-size); }
	}
	@container (min-width: 45rem) {
		:where(.so-form--frame-drawing) .so-form__form { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		:where(.so-form--frame-drawing) .so-form__field:where(:not(fieldset, .so-form__field--long, :has(.so-form__toggle))) {
			grid-column: span 4;
			grid-row: span 4;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		:where(.so-form--frame-drawing .so-form__field:not(.so-form__field--long)) .so-form__control,
		:where(.so-form--frame-drawing .so-form__field:not(.so-form__field--long, fieldset)) .so-form__hint,
		:where(.so-form--frame-drawing .so-form__field:not(.so-form__field--long, fieldset)) .so-form__error { margin-block-start: var(--so-space-xs); }
		:where(.so-form--frame-drawing .so-form__field:not(fieldset, .so-form__field--long)) + .so-form__field:where(:not(fieldset, .so-form__field--long, .so-form__field--own-first)) { border-inline-start: 1px solid var(--drawing-rule); }
		:where(.so-form--frame-drawing) .so-form__field--long { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); column-gap: var(--so-space-lg); }
		:where(.so-form--frame-drawing .so-form__field--long) .so-form__control { grid-row: 1 / span 3; grid-column: 2; }
		:where(.so-form--frame-drawing) .so-form__messages { display: flex; align-items: center; gap: var(--so-space-md); flex-wrap: wrap; }
		:where(.so-form--frame-drawing) .so-form__field--main:where(:has(label:nth-of-type(6):last-of-type)) {
			grid-template-columns: 1fr min(1% * var(--form-drawing-share), 100% - 21rem) 1fr;
			grid-template-rows: auto repeat(3, 1fr);
			column-gap: 0;
		}
		:where(.so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__section { grid-area: 2 / 2 / 5; max-inline-size: none; }
		:where(.so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__leaders { display: inline; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) > .so-form__label { grid-area: 1 / 1; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) > .so-form__hint { grid-area: 1 / 2 / 2 / -1; justify-self: end; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__option {
			grid-column: 1;
			align-self: center;
			border: 0;
		}
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__option::after {
			content: '';
			flex: 1 0 var(--so-space-xs);
			border-block-start: 1px solid currentColor;
		}
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__option:where(:nth-of-type(1), :nth-of-type(n+5)) { grid-column: 3; flex-direction: row-reverse; text-align: end; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__option:where(:nth-of-type(2), :nth-of-type(5)) { grid-row: 2; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__option:where(:nth-of-type(1), :nth-of-type(4)) { grid-row: 3; }
		:where(.so-form--frame-drawing .so-form__field--main:has(label:nth-of-type(6):last-of-type)) .so-form__option:where(:nth-of-type(3), :nth-of-type(6)) { grid-row: 4; }
	}
	@container (min-width: 60rem) {
		:where(.so-form--frame-drawing) .so-form__intro { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); column-gap: var(--so-space-lg); }
		:where(.so-form--frame-drawing) .so-form__lead { grid-area: 1 / 2 / 3; align-self: end; }
		:where(.so-form--frame-drawing) .so-form__heading { font-size: min(var(--so-text-h1-size), 4.5cqi, calc(var(--so-container-content) * .05)); }
		:where(.so-form--frame-drawing .so-form__field--main) .so-form__option-text { font-size: min(var(--so-text-h3-size), 1.8cqi); }

		/* With three contact fields and nothing intervening, the button takes the fourth cell.
		   Share the control row so wrapping labels and validation messages cannot push it out of line. */
		:where(.so-form--frame-drawing .so-form__form:has(.so-form__field--own-first + .so-form__field--own + .so-form__field--own + .so-form__trap + .so-form__actions)) .so-form__field--own { grid-column: span 3; border-block-start-color: currentColor; }
		:where(.so-form--frame-drawing .so-form__field--own-first + .so-form__field--own + .so-form__field--own + .so-form__trap) + .so-form__actions {
			grid-column: span 3;
			grid-row: span 4;
			display: grid;
			grid-template-rows: subgrid;
			gap: 0;
			border-block-start-color: currentColor;
			border-inline-start: 1px solid var(--drawing-rule);
		}
		:where(.so-form--frame-drawing .so-form__field--own-first + .so-form__field--own + .so-form__field--own + .so-form__trap + .so-form__actions) .so-form__send {
			grid-row: 2;
			align-self: end;
			margin-block-start: var(--so-space-2xs);
		}
		:where(.so-form--frame-drawing) .so-form__send { inline-size: 100%; }
	}
</style>
