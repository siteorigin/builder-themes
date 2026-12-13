<script>
	/**
	 * Broadsheet's signup is one column at a reading measure, the field and its button as one object: a heading
	 * in the headline face and an italic standfirst, with no kicker over them (REVIEW.md D25), then, with one short field, the
	 * field and the button joined in one square-cornered row edged in the ink, on a phone too (only a column narrower
	 * than 18rem puts the button under the field); with more fields, labels above square fields and the button under
	 * them. On its start edge (the default, as in a column beside other content) all of it keeps one start edge, however
	 * wide the block. Centred, it is a section's opening (a newsletter's lead, a closing sign-up on the reading measure):
	 * from tablet width the column stands on the page's axis, the heading and standfirst centred over the form,
	 * whose own lines keep their start edge; on a phone it keeps one start edge. No box on the page's own ground (it
	 * shares the column's start edge); the soft and dark tones paint a ground and hold the form inside it.
	 *
	 * It sends messages to an external form service: an HTTPS form endpoint (Formspree, Basin, Getform and similar),
	 * Web3Forms or Netlify Forms.
	 *
	 * Without JavaScript it is an ordinary form post, checked by the browser. With JavaScript it checks the fields
	 * itself, shows what is wrong under each one and moves to the first, then sends in the background and reports
	 * the result in place. A hidden honeypot field catches most spam bots. Until the form is connected to a
	 * service it says so and cannot be sent: it never pretends to send. The same goes for two fields that share
	 * a name, whose answers the service could not tell apart, and for a single-choice question or dropdown with
	 * nothing to choose from.
	 *
	 * With a Cloudflare Turnstile site key, a form that sends to a form service's endpoint or Web3Forms shows Turnstile's
	 * check and sends its token, which the service verifies with the secret key in its own settings. Without a token
	 * nothing is sent, and the check says why. Netlify Forms and the site's own API endpoints take no check.
	 *
	 * A single-choice field is a group of radio buttons, each sent as the value its choice was given when it was
	 * first named. A checkbox is sent as "yes" when ticked and not at all otherwise; a required one must be ticked.
	 * A dropdown asks the same question in one control: until the visitor picks, it shows its placeholder or the
	 * site's words for choosing, and sends an empty answer. A date or a time is the browser's own picker, sent as the
	 * browser gives it (2026-03-14, 09:30). A number and a web address are the browser's own inputs for them, checked by
	 * the browser. A group of checkboxes asks a question with any number of answers: each ticked answer is sent under the
	 * question's name (as one list for Netlify Forms, and as one line for Web3Forms, which take a question once), and a
	 * required one needs at least one ticked once the page is live. A file is the browser's own chooser, offering the
	 * kinds of file the field accepts, and sends the whole form as parts, the way files travel. A hidden field is never
	 * shown: it is sent with the answers as its value, or without one as the path of the page the form was sent from,
	 * which tells the forms on a collection's pages apart.
	 *
	 * The privacy notice is a line of text, with links, above the send button: how the answers are used, and where the
	 * privacy policy is. Once a message is sent the form can take the visitor to another page (a thank-you page, which
	 * analytics can count) instead of saying so in place: a page of the site or a web address, in the same tab, and only
	 * from the page it was sent on.
	 *
	 * data-keep-draft and data-draft-field let the site's layout keep a message the visitor has not sent with
	 * its place in the tab's history (src/lib/siteorigin/runtime/drafts.js), so Back brings it back. The form tells
	 * it when a send starts (draftsendstart) and when it fails (draftsendfailed), and shows a message it gives back as sending while that message's
	 * first send is still on its way (draftsendstate), so the visitor cannot send it twice.
	 *
	 * Once a service has taken a message, a siteorigin:form-submitted event on the document tells the site's analytics,
	 * with the form's name (formName, which also names a Netlify form) and never an answer.
	 */
	import SoImage from '../runtime/Image.svelte';
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { afterNavigate } from '$app/navigation';
	import { has } from '../runtime/util.js';
	import { visitorLanguage, visitorText } from '../runtime/visitor-text.js';
	import { siteAddress } from '../runtime/site-address.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import SoTurnstile from '../runtime/Turnstile.svelte';

	let {
		heading = 'Four emails a year, and no others',
		headingLevel = 'h3',
		lead = 'One on the day each issue is published, with the lead essay in full and the contents of the rest.',
		provider = 'endpoint',
		endpoint = '',
		accessKey = '',
		turnstileSiteKey = '',
		formName = 'newsletter',
		fields,
		submitLabel = 'Sign up',
		successMessage = '',
		errorMessage = '',
		privacyNotice = [],
		redirect = null,
		align = 'start',
		signature = '',
		image = { src: null, alt: '' },
		imageCaption = '',
		printed = true,
		promise = '',
		promiseNote = '',
		alternativeLabel = '',
		alternativeLink = null,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_eager = false,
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
	const noChoices = (field) => ['choice', 'select', 'checkboxes'].includes(field?.type) && !choicesOf(field).length;
	const pictured = $derived(has(image));
	// A short credit fits the corner of a two-ink print. A longer one gets the full column under the image.
	const signedPrint = $derived(pictured && printed && String(imageCaption ?? '').length <= 52 && String(signature ?? '').length <= 32);
	const intro = $derived(has(heading) || has(lead) || has(signature) || pictured);

	// Short answers (a name, an email address, a phone number) pair up side by side on a wide form. In a run of an odd
	// number of them the first takes the whole row, so no field is left alone in half of one.
	// A hidden field takes no place, so the fields either side of it pair as though it were not there.
	const isHidden = (field) => field?.type === 'hidden';
	// How many characters the button's label has: with the field's least width, how wide a row the two need to join.
	const sendLength = $derived((String(submitLabel ?? '').trim() || text().formSubmit).length);
	const sendSize = $derived(sendLength <= 8 ? 's' : sendLength <= 14 ? 'm' : sendLength <= 22 ? 'l' : sendLength <= 32 ? 'xl' : 'long');
	// What a field is called: its label, else what it asks for by its type ("Email"), else its placeholder or the name
	// it is sent under in words, so no control is ever left with only the required mark for a name. In Edit a field
	// without a label of its own says so.
	const TYPE_WORDS = { email: 'Email', tel: 'Phone', url: 'Web address', number: 'Number', date: 'Date', time: 'Time', file: 'File', textarea: 'Message' };
	// A name with no words in it ("__") leaves the field's place in the form, in the page's language ("Field 2").
	const labelOf = (field, i) =>
		String(field?.label ?? '').trim() || TYPE_WORDS[field?.type] || String(field?.placeholder ?? '').trim() || wordsOf(names[i]) || `${fieldWord()} ${i + 1}`;
	const language = visitorLanguage();
	const FIELD = { en: 'Field', es: 'Campo', fr: 'Champ', de: 'Feld', pt: 'Campo', it: 'Campo', nl: 'Veld', ja: '項目', zh: '字段', 'zh-hant': '欄位', ko: '항목' };
	function fieldWord() {
		const code = String(language?.() ?? 'en').toLowerCase();
		if (Object.hasOwn(FIELD, code)) return FIELD[code];
		if (/^zh-(hant|tw|hk|mo)/.test(code)) return FIELD['zh-hant'];
		const base = code.split('-')[0];
		return Object.hasOwn(FIELD, base) ? FIELD[base] : FIELD.en;
	}
	function wordsOf(name) {
		const words = String(name ?? '')
			.replace(/\[\]$/, '')
			.replace(/[-_]+/g, ' ')
			.trim();
		return words.charAt(0).toUpperCase() + words.slice(1);
	}
	const unlabelled = (field) => !String(field?.label ?? '').trim();
	const isShort = (field) => !['textarea', 'choice', 'checkboxes', 'checkbox', 'file', 'hidden'].includes(field?.type);
	const paired = $derived.by(() => {
		const out = [];
		let run = [];
		const close = () => {
			run.forEach((i, k) => (out[i] = !(run.length % 2 && k === 0)));
			run = [];
		};
		(fields ?? []).forEach((field, i) => (isHidden(field) ? undefined : isShort(field) ? run.push(i) : close()));
		close();
		return out;
	});
	// One short field: it and the button are one control, side by side once the block is wide enough.
	// A hidden field is no control of its own: one short field beside it still makes one row.
	const shown = $derived((fields ?? []).filter((field) => !isHidden(field)));
	// Put the notice before a joined field and button. A separate Turnstile control needs a row of its own.
	const oneShort = $derived(shown.length === 1 && isShort(shown[0]));
	const oneRow = $derived(oneShort && !siteKey);

	// Why the form cannot send yet sits right above its fields, and describes the form; a question with nothing to
	// choose says so under its own name. The line under the form says how sending went.
	const setup = $derived(!connected ? text().formNotConnected : ambiguous ? text().formDuplicateNames : '');
	const notice = $derived(status === 'sending' ? text().formSendingStatus : status === 'sent' ? String(successMessage ?? '').trim() || text().formSent : '');
	const noticeKind = $derived(status);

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
	// An email example too long to show whole in the field is shown under it instead, as a hint the field is read with.
	const longExample = (field) => field?.type === 'email' && String(field?.placeholder ?? '').trim().length > 34;
	const describedBy = (field, i) =>
		[((field?.type === 'file' && String(field.hint ?? '').trim()) || longExample(field)) && uid + '-' + i + '-hint', problems[i] && uid + '-' + i + '-error'].filter(Boolean).join(' ') || undefined;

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

{#snippet mark(kind)}<svg class="so-form__mark" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{#if kind === 'sent'}<path d="M13.25 4.75 6.5 11.5 2.75 7.75" />{:else if kind === 'setup'}<circle cx="8" cy="8" r="6.25" /><path d="M8 7.5v3.75" /><circle cx="8" cy="4.9" r="0.9" fill="currentColor" stroke="none" />{:else}<circle cx="8" cy="8" r="6.25" /><path d="M8 4.75v3.75" /><circle cx="8" cy="11.1" r="0.9" fill="currentColor" stroke="none" />{/if}</svg>{/snippet}

{#snippet setupFlag(field)}{#if so_editing && unlabelled(field)}<p class="so-form__flag">{field.type === 'checkbox' ? 'Give this checkbox a label: it is what the visitor agrees to.' : field.type === 'choice' || field.type === 'checkboxes' ? 'Give this question a label: it is what the visitor answers.' : ''}</p>{/if}{/snippet}

{#snippet exampleHint(field, i)}{#if longExample(field)}<p class="so-form__hint" id={uid + '-' + i + '-hint'}>{String(field.placeholder).trim()}</p>{/if}{/snippet}

{#snippet required(field)}{#if field.required}<span class="so-form__required" aria-hidden="true">*</span>{/if}{/snippet}

<!-- Under the control, and read with it: the visitor hears it when the form moves them back to the field. The browser's
     words claim no language; a group of checkboxes says what is missing in the page's own. -->
{#snippet setupNote(id, words)}<p class="so-form__setup" {id}>{@render mark('setup')}<span>{words}</span></p>{/snippet}

{#snippet fieldError(i)}{#if problems[i]}<p class="so-form__error" id={uid + '-' + i + '-error'}>{@render mark('error')}<span>{#if fields?.[i]?.type === 'checkboxes'}{problems[i]}{:else}<bdi lang="" dir="auto">{problems[i]}</bdi>{/if}</span></p>{/if}{/snippet}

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
		<!-- A dropdown cannot be read-only, so it is disabled while a message sends: its answer was already taken. -->
		<select
			class={['so-form__control', so_o?.field]}
			id={uid + '-' + i}
			name={names[i]}
			data-field={i}
			data-draft-field={field.id ?? i}
			required={field.required}
			disabled={status === 'sending'}
			aria-invalid={problems[i] ? 'true' : undefined}
			aria-describedby={[noChoices(field) && uid + '-' + i + '-setup', problems[i] && uid + '-' + i + '-error'].filter(Boolean).join(' ') || undefined}
			oninput={(event) => edited(i, event)}
		>
			<!-- Empty, so a required question is not answered until a choice is picked; picked again, an optional one is cleared. -->
			<option class="so-form__choice" value="">{field.placeholder || text().formChoose}</option>
			{#each choicesOf(field) as choice (choice.key)}
				<option class="so-form__choice" value={choice.value} data-draft-choice={choice.id || undefined}>{choice.label}</option>
			{/each}
		</select>
	{:else if field.type === 'file'}
		<!-- A file chooser cannot be read-only, so it is disabled while a message sends: its file was already taken. A
		     chosen file cannot be given back to a page, so it is no part of a kept draft. -->
		<div class="so-form__upload">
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
		</div>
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
			spellcheck={VERBATIM.includes(field.type) ? 'false' : undefined}
			autocapitalize={VERBATIM.includes(field.type) ? 'none' : undefined}
			placeholder={(!longExample(field) && String(field.placeholder ?? '').trim()) || undefined}
			oninput={(event) => edited(i, event)}
			onblur={VERBATIM.includes(field.type) ? (event) => trimmed(i, event) : undefined}
		/>
	{/if}
{/snippet}

{#snippet privacy()}
	{#if has(privacyNotice)}<SoRichText id={uid + '-privacy'} data-so-text={so_text?.('privacyNotice')} value={privacyNotice} class="so-form__privacy" />{/if}
{/snippet}

<!-- While a message sends the button keeps its place and its focus; both labels share one cell, so it keeps its width. -->
{#snippet send()}
	<button class={['so-btn', 'so-btn--primary', 'so-form__send', so_o?.submit]} type="submit" disabled={!ready || unchecked} aria-disabled={status === 'sending' ? 'true' : undefined}>
		<span class={['so-form__send-label', status === 'sending' && 'so-form__send-label--off']} aria-hidden={status === 'sending' ? 'true' : undefined}>{String(submitLabel ?? '').trim() || text().formSubmit}</span>
		<span class={['so-form__send-label', status !== 'sending' && 'so-form__send-label--off']} aria-hidden={status !== 'sending' ? 'true' : undefined}>{text().formSending}</span>
	</button>
{/snippet}

<div
	class={[
		'so-form',
		`so-form--tone-${variant_tone}`,
		align === 'center' && 'so-form--align-center',
		align === 'spread' && (has(heading) || has(signature) || pictured) && 'so-form--align-spread',
		pictured && 'so-form--pictured',
		signedPrint && 'so-form--signed-print',
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['so-form__inner', so_o?.inner]}>
		{#if intro}
			<div class={['so-form__intro', so_o?.intro]}>
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h1>
					{:else if headingLevel === 'h2'}<h2 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h2>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h6>
					{:else}<h3 data-so-text={so_text?.('heading')} class={['so-form__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</h3>
					{/if}
				{/if}
				{#if pictured}
					<figure class="so-form__figure">
						<div class="so-form__plate">
							<div class={['so-form__print', printed && 'so-form__print--inked', so_o?.print]}><SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 50vw, 100vw" class={['so-form__image', so_o?.image]} /></div>
						</div>
						{#if has(imageCaption)}<figcaption data-so-text={so_text?.('imageCaption')} class={['so-form__caption', so_o?.imageCaption]}>{imageCaption}</figcaption>{/if}
					</figure>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['so-form__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(signature)}<p data-so-text={so_text?.('signature')} class={['so-form__signature', so_o?.signature]} style:--so-form-letters={Math.max(6, String(signature).length)}>{signature}</p>{/if}
			</div>
		{/if}
		<div class={['so-form__body', so_o?.body]}>
			{#if has(promise)}<p data-so-text={so_text?.('promise')} class={['so-form__promise', so_o?.promise]}>{promise}</p>{/if}
			{#if has(promiseNote)}<p data-so-text={so_text?.('promiseNote')} class={['so-form__promise-note', so_o?.promiseNote]}>{promiseNote}</p>{/if}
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
				aria-describedby={[setup && uid + '-setup', has(privacyNotice) && uid + '-privacy'].filter(Boolean).join(' ') || undefined}
				aria-busy={status === 'sending'}
				novalidate={live || undefined}
				data-keep-draft
				ondraftsendstate={(event) => (status = event.detail === 'sending' ? 'sending' : 'idle')}
				onsubmit={submit}
			>
				{#if provider === 'netlify'}<input type="hidden" name="form-name" value={netlifyName} />{/if}
				{#if provider === 'web3forms'}<input type="hidden" name="access_key" value={key} />{/if}
				{#if nativeRedirect}<input type="hidden" name="redirect" value={nativeRedirect} />{/if}
				{#if setup && !oneRow}{@render setupNote(uid + '-setup', setup)}{/if}
				{#if oneRow}{@render privacy()}{/if}
				{#each fields as field, i (field.id)}
					{#if field.type === 'choice' || field.type === 'checkboxes'}
						<!-- Disabled while a message sends, as the text fields are read-only: its answers were already taken. -->
						<!-- Radio buttons are a radio group, so it can say its answer is missing; each button is read with the group's
						     problem. A group of checkboxes is a group by its legend. -->
						<fieldset class="so-form__field so-form__choices" role={field.type === 'choice' ? 'radiogroup' : undefined} aria-invalid={problems[i] ? 'true' : undefined} aria-describedby={noChoices(field) ? uid + '-' + i + '-setup' : undefined} disabled={status === 'sending'}>
							<legend class={['so-form__label', so_o?.label]}>{labelOf(field, i)}{@render required(field)}</legend>
							{@render setupFlag(field)}
							<div class="so-form__options">
								{#if noChoices(field)}{@render setupNote(uid + '-' + i + '-setup', text().formNoChoices)}{/if}
								{#each choicesOf(field) as choice, j (choice.key)}
									<!-- The radio button covers its whole row, so the row is the target; the circle is drawn beside the words. -->
									<label class="so-form__option">
										<!-- A required checkbox would have to be ticked itself, so only a radio button says the group is required. -->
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
										{#if field.type === 'choice'}
											<span class="so-form__box so-form__box--radio" aria-hidden="true"></span>
										{:else}
											<span class="so-form__box" aria-hidden="true"
												><svg class="so-form__tick" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 8.25 6.75 11.25 12.25 5" /></svg></span
											>
										{/if}
										<span class={['so-form__option-text', so_o?.label]}>{choice.label}</span>
									</label>
								{/each}
							</div>
							{@render fieldError(i)}
						</fieldset>
					{:else if isHidden(field)}
						<!-- Never shown, so it has no row: its value, else the page it is sent from, as the router has it now. -->
						<input type="hidden" name={names[i]} value={String(field.value ?? '').trim() || page.url.pathname} />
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
									><svg class="so-form__tick" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.75 8.25 6.75 11.25 12.25 5" /></svg></span
								>
								<span class={['so-form__option-text', so_o?.label]}>{labelOf(field, i)}{@render required(field)}</span>
							</label>
							{@render setupFlag(field)}
							{@render fieldError(i)}
						</div>
					{:else}
						<div class={['so-form__field', paired[i] && 'so-form__field--paired']}>
							<label class={['so-form__label', so_o?.label]} for={uid + '-' + i}>{labelOf(field, i)}{@render required(field)}{#if so_editing && unlabelled(field)}<span class="so-form__flag">Give this field a label: it is what the visitor is asked for.</span>{/if}</label>
							{#if oneRow}
								<!-- The problem sits right under the field, before the button when they stack and under both when they join. -->
								<div class={['so-form__row', `so-form__row--send-${sendSize}`, field.type === 'email' && String(field.placeholder ?? '').trim() && !longExample(field) && 'so-form__row--example', so_o?.fieldRow]}>
									{@render exampleHint(field, i)}
									{@render control(field, i)}
									{@render fieldError(i)}
									{@render send()}
								</div>
							{:else if longExample(field)}
								<div class="so-form__upload">
									{@render control(field, i)}
									{@render exampleHint(field, i)}
								</div>
							{:else}
								{@render control(field, i)}
							{/if}
							{#if noChoices(field)}{@render setupNote(uid + '-' + i + '-setup', text().formNoChoices)}{:else if !oneRow}{@render fieldError(i)}{/if}
						</div>
					{/if}
				{/each}
				<div class="so-form__trap" aria-hidden="true">
					{#if provider === 'web3forms'}
						<!-- Web3Forms' trap is a checkbox, which is only sent when ticked. -->
						<input class="so-form__bait" type="checkbox" name={honeypot} tabindex="-1" autocomplete="off" />
					{:else}
						<label>{text().formHoneypot} <input class="so-form__bait" type="text" name={honeypot} tabindex="-1" autocomplete="off" /></label>
					{/if}
				</div>
				{#if !oneRow}{@render privacy()}{/if}
				{#if siteKey}<SoTurnstile bind:this={check} {siteKey} />{/if}
				{#if !oneRow}
					<div class="so-form__actions">{@render send()}</div>
				{/if}
				<!-- One field and its button read as one object; why it cannot send yet stands under it. -->
				{#if setup && oneRow}<div class="so-form__after">{@render setupNote(uid + '-setup', setup)}</div>{/if}
			</form>
			<!-- Until a service takes the form, the way to reach the writer that does work. -->
			{#if !connected && has(alternativeLabel) && has(alternativeLink)}
				<p class="so-form__alternative"><SoLink data-so-text={so_text?.('alternativeLabel')} link={alternativeLink} class={['so-link', so_o?.alternative]}>{alternativeLabel}</SoLink></p>
			{/if}
			<!-- Live regions stay in the page, outside the busy form, so their changes are announced. Empty, they take no room. -->
			<div class="so-form__messages">
				<p class={['so-form__status', 'so-form__status--' + noticeKind]} role="status">{#if notice}{#if noticeKind === 'sent'}{@render mark('sent')}{/if}<span>{notice}</span>{/if}</p>
				<p class="so-form__status so-form__status--error" role="alert">{#if status === 'error'}{@render mark('error')}<span>{String(errorMessage ?? '').trim() || text().formFailed}</span>{/if}</p>
			</div>
		</div>
	</div>
</div>


<style>
	/*
	 * The colours a form draws its controls in, each from the theme's tokens, so another theme (or a dark ground)
	 * retones every field by setting these on .so-form. A control's edge is the ink at 64%, which clears 3:1 against the
	 * field and the ground on every tone and on any host.
	 */
	.so-form {
		--so-form-ink: var(--so-color-text);
		--so-form-muted: var(--so-color-muted);
		--so-form-field: var(--so-color-background);
		--so-form-edge: color-mix(in srgb, var(--so-form-ink) 64%, transparent);
		--so-form-edge-hover: var(--so-form-ink);
		/* One step raised: a field that is read-only while its message sends. */
		--so-form-raised: color-mix(in srgb, var(--so-color-text) 6%, var(--so-color-background));
		--so-form-tick: var(--so-color-text);
		--so-form-on-tick: var(--so-color-background);
		/* What is wrong: the words, their mark and the edges of what to put right. */
		--so-form-error: var(--so-color-error);
		/* Measured by the block, not the screen: a block is as narrow as the column it sits in. */
		container: so-form / inline-size;
		width: 100%;
		min-width: 0;
		color: var(--so-form-ink);
	}
	/* Plain paints nothing: the form takes its column's ground, and on a dark or brand column that column's ink, which
	   the fields' edges (64% of it, 3:1 or more on every ground), their focus and the button follow. */
	.so-form:where(.so-form--tone-default) {
		--so-surface-ink: inherit;
		--so-surface-ink-text: inherit;
		--so-surface-ink-hover: inherit;
		--so-surface-link-hover: inherit;
		--so-table-pin-fill: inherit;
		--so-form-ink: var(--so-surface-ink, var(--so-color-text));
		--so-form-muted: var(--so-surface-ink, var(--so-color-muted));
		--so-form-field: transparent;
		--so-form-raised: color-mix(in srgb, var(--so-form-ink) 6%, transparent);
		--so-form-tick: var(--so-form-ink);
		--so-form-on-tick: var(--so-surface-ink-text, var(--so-color-background));
		--so-form-error: var(--so-surface-ink, var(--so-color-error));
	}
	/* The dark ground: the fields a step above it rather than paper holes in it, and the browser draws its own parts of
	   them (the caret, autofill) for a dark page. */
	.so-form:where(.so-form--tone-inverse) {
		--so-form-ink: var(--so-color-on-inverse);
		--so-form-muted: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--so-form-field: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		--so-form-raised: color-mix(in srgb, var(--so-color-on-inverse) 14%, var(--so-color-inverse));
		--so-form-tick: var(--so-color-on-inverse);
		--so-form-on-tick: var(--so-color-inverse);
		--so-form-error: var(--so-color-error-on-inverse);
		color-scheme: dark;
	}

	/* One column at a reading measure, whatever the block's width: the offer and the form on one start
	   edge, the form `space.xl` under the standfirst, at least as far as the standfirst sits under its heading, so the
	   standfirst reads with the heading and the form as the next step (REVIEW.md D19). */
	.so-form__inner {
		--signup-copy-balance: 0;
		display: grid;
		/* Made taller, it keeps the sign-up on its middle. */
		align-content: center;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-inline-size: var(--so-container-reading);
		box-sizing: content-box;
	}
	/* On the page's own ground the form has no edge or padding and shares the column's start edge; a painted ground
	   is the reading column's own, not the block's, and holds it a step inside. */
	.so-form__inner:where(.so-form--tone-muted *, .so-form--tone-inverse *) {
		padding: var(--so-space-lg);
	}
	.so-form__inner:where(.so-form--tone-muted *) {
		background-color: var(--so-color-surface-alt);
	}
	.so-form__inner:where(.so-form--tone-inverse *) {
		background-color: var(--so-color-inverse);
	}
	/* The opening's parts open up going down (REVIEW.md D19): the heading `space.md` over the standfirst. */
	.so-form__intro {
		display: flex;
		flex-direction: column;
	}
	.so-form__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* A sign-up that leads its page (a newsletter's Home, REVIEW.md D11) is that page's h1 and takes Heading 1, as a
	   heading at the second level takes Heading 2: the title's size follows the level the author gives it. */
	.so-form__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		line-height: var(--so-text-h1-line-height);
		text-transform: var(--so-text-h1-transform, none);
	}
	.so-form__heading:where(h2) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		line-height: var(--so-text-h2-line-height);
		text-transform: var(--so-text-h2-transform, none);
	}
	/* The standfirst: the reading face in italic at `text.lead`, a step over the body as every standfirst is, on the
	   form's reading measure and no narrower of its own (REVIEW.md D4), `space.md` under its heading (D19), in the
	   ground's own ink, not the small print's grey (D8). */
	.so-form__lead {
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		color: var(--so-form-ink);
		text-wrap: pretty;
	}
	/* Leading its page on the page's axis it is a statement hero, so it takes the statement's size, and with room either
	   side its lines run up to 1.2 times the standfirst's measure, as every stacked opening's may (REVIEW.md D5, D6). */
	.so-form__heading:where(h1):where(.so-form--align-center *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		line-height: var(--so-text-display-line-height);
		text-transform: var(--so-text-display-transform, none);
	}
	@container so-form (min-width: 52rem) {
		.so-form__heading:where(h1):where(.so-form--align-center *) {
			inline-size: min(100cqi, var(--so-container-reading) * 1.2);
			margin-inline: min(0px, max((100% - 100cqi) / 2, var(--so-container-reading) * -0.1));
		}
	}
	/* Centred, from tablet width: a section's opening on the page's axis (REVIEW.md D11). The reading column stands in
	   the middle of the block, the heading and standfirst centred in it, the standfirst balanced, and the form
	   under them across the same column, its own lines on its start edge. On a phone, one start edge. */
	@media (min-width: 768px) {
		.so-form__inner:where(.so-form--align-center *) {
			margin-inline: auto;
		}
		.so-form__intro:where(.so-form--align-center *) {
			align-items: center;
			text-align: center;
		}
		.so-form__lead:where(.so-form--align-center *) {
			text-wrap: balance;
		}
	}
	/* Spread, with room for two columns: a personal invitation. The heading stands in the start column at the statement's
	   size, and across the gutter, level with it, the standfirst runs as the writer's own letter (its line breaks kept)
	   with the form under it. Narrower, and on a phone, the three stack on the start edge. */
	.so-form__heading:where(h1):where(.so-form--align-spread *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		line-height: var(--so-text-display-line-height);
		text-transform: var(--so-text-display-transform, none);
	}
	/* The writer's name, signed: the reading face's italic, set large, in the ground's second ink. */
	.so-form__signature {
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: min(calc(var(--so-text-display-size) * 1.15), max(calc(100cqi / (var(--so-form-letters, 12) * 0.46)), var(--so-text-h1-size)));
		line-height: 1;
		font-weight: var(--so-text-lead-weight);
		font-style: italic;
		letter-spacing: var(--so-text-display-tracking);
		color: var(--so-color-brand);
		text-wrap: balance;
	}
	.so-form__signature:where(.so-form--tone-default *) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.so-form__signature:where(.so-form--tone-inverse *) {
		color: var(--so-color-accent);
	}
	.so-form__lead:where(.so-form--align-spread *) {
		white-space: pre-line;
		text-wrap: pretty;
	}
	@container so-form (min-width: 58rem) {
		.so-form__inner:where(.so-form--align-spread *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * (6 + var(--signup-copy-balance)) / 12)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
			max-inline-size: none;
		}
		.so-form__intro:where(.so-form--align-spread *) {
			display: contents;
		}
		.so-form__heading:where(.so-form--align-spread *) {
			grid-area: 1 / 1 / span 2;
		}
		.so-form__inner:where(.so-form--align-spread *):where(:not(:has(.so-form__lead))) {
			row-gap: 0;
		}
		.so-form__lead:where(.so-form--align-spread *) {
			grid-area: 1 / 2;
			margin-block-start: var(--so-space-2xs);
		}
		.so-form__body:where(.so-form--align-spread *) {
			grid-area: 2 / 2;
		}
		/* Signed, the start column is the whole letter, from its first line to the writer's name, and the field stands
		 * on its own opposite, level with the letter's middle. */
		.so-form__inner:where(.so-form--align-spread *):where(:has(.so-form__signature)) {
			grid-template-rows: auto;
			align-items: center;
		}
		.so-form__intro:where(.so-form--align-spread *):where(:has(> .so-form__signature)) {
			display: flex;
			grid-area: 1 / 1;
		}
		.so-form__body:where(.so-form--align-spread .so-form__intro:has(> .so-form__signature) + *) {
			grid-area: 1 / 2;
		}
		.so-form__lead:where(.so-form--align-spread .so-form__intro:has(> .so-form__signature) *) {
			margin-block-start: var(--so-space-lg);
			text-wrap: balance;
		}
		.so-form__signature:where(.so-form--align-spread *) {
			margin-block-start: var(--so-space-xl);
			/* As large as the name's length lets it stand on one line; a longer one keeps Heading 1's size and wraps. */
			font-size: min(calc(var(--so-text-display-size) * 1.65), max(calc(45cqi / (var(--so-form-letters, 12) * 0.46)), var(--so-text-h1-size)));
		}
	}
	/* Wide, the letter and its field take the larger share, on the reading measure, so the heading stacks beside them. */
	@container so-form (min-width: 68rem) {
		.so-form__inner:where(.so-form--align-spread *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * (5 + var(--signup-copy-balance)) / 12)) minmax(0, 1fr);
		}
		/* Signed, the letter and the field have half the page each. */
		.so-form__inner:where(.so-form--align-spread *):where(:has(.so-form__signature)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * (6 + var(--signup-copy-balance)) / 12)) minmax(0, 1fr);
		}
		.so-form__lead:where(.so-form--align-spread *),
		.so-form__body:where(.so-form--align-spread *) {
			max-inline-size: var(--so-container-reading);
		}
	}
	/* A picture that goes with the letter. Printed, it takes the site's own two inks: its darks the dark ground and its
	 * lights the ink on it, so a sun print or any other picture belongs to the page it stands on, and on the dark ground
	 * its own ground is the section's. */
	.so-form__figure {
		min-inline-size: 0;
		/* Over the letter it stays small enough that the greeting and the invitation are seen together. */
		max-inline-size: 26rem;
		margin: 0;
		margin-block: var(--so-space-lg);
	}
	.so-form__print {
		--signup-print-bleed: 0;
		position: relative;
		max-inline-size: 100%;
		overflow: hidden;
	}
	:where(.so-form__print) :global(.so-form__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 1;
		object-fit: cover;
	}
	.so-form__print--inked {
		isolation: isolate;
		background-color: var(--so-color-on-inverse);
	}
	:where(.so-form__print--inked) :global(.so-form__image) {
		filter: grayscale(1) contrast(1.5);
		mix-blend-mode: multiply;
	}
	.so-form__print--inked::after {
		content: '';
		position: absolute;
		inset: 0;
		background-color: var(--so-color-inverse);
		mix-blend-mode: screen;
		pointer-events: none;
	}
	.so-form__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-wrap: balance;
	}
	/* A printed caption always has a bed of ink, even if the picture itself has no dark corner. */
	.so-form__figure:where(.so-form--align-spread *) {
		max-inline-size: none;
		margin-block: 0;
	}
	.so-form__caption:where(.so-form--align-spread *) {
		text-align: end;
	}
	.so-form__caption:where(.so-form--align-spread.so-form--signed-print *) {
		padding-inline: var(--so-space-2xs);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	@container so-form (max-width: 57.99rem) {
		.so-form__inner:where(.so-form--align-spread.so-form--pictured *) {
			display: flex;
			flex-direction: column;
			gap: 0;
		}
		.so-form__intro:where(.so-form--align-spread.so-form--pictured *) {
			display: contents;
		}
		.so-form__heading:where(.so-form--align-spread.so-form--pictured *) {
			order: -3;
		}
		.so-form__figure:where(.so-form--align-spread *) {
			order: 0;
			margin-block: var(--so-space-lg) 0;
			--edge: min(var(--signup-gutter, 0px), max(0px, (100vi - 100cqi) / 2));
			margin-inline: calc(-1 * var(--edge));
		}
		.so-form__figure:where(.so-form--align-spread.so-form--signed-print *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
		.so-form__plate:where(.so-form--align-spread.so-form--signed-print *) {
			grid-area: 1 / 1;
		}
		.so-form__caption:where(.so-form--align-spread *) {
			margin-inline: var(--edge);
		}
		.so-form__caption:where(.so-form--align-spread.so-form--signed-print *) {
			grid-area: 1 / 1;
			place-self: end;
			z-index: 1;
			max-inline-size: min(11rem, 100cqi);
			margin-block-start: 0;
		}
		.so-form__body:where(.so-form--align-spread.so-form--pictured *) {
			order: -1;
			margin-block-start: var(--so-space-md);
		}
		.so-form__lead:where(.so-form--align-spread.so-form--pictured *) {
			margin-block-start: var(--so-space-xl);
		}
	}
	/* Beside the heading, with a picture: the letter runs down the start column, from its greeting to the field, and the
	 * picture stands at the end as large as the letter is tall, its foot `space.xl` below the letter: on the
	 * section's own edge where the section keeps that much space, so a plant grows out of it. The writer signs the picture, in its end corner, as a print is signed. */
	@container so-form (min-width: 58rem) {
		.so-form__inner:where(.so-form--align-spread.so-form--pictured *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * (6 + var(--signup-copy-balance)) / 11)) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr auto auto;
			align-items: start;
			row-gap: 0;
		}
		.so-form__intro:where(.so-form--align-spread.so-form--pictured *) {
			display: contents;
		}
		.so-form__heading:where(.so-form--align-spread.so-form--pictured *) {
			grid-area: 1 / 1;
		}
		.so-form__lead:where(.so-form--align-spread.so-form--pictured *) {
			grid-area: 2 / 1;
			margin-block-start: var(--so-space-md);
			text-wrap: pretty;
		}
		.so-form__body:where(.so-form--align-spread.so-form--pictured *) {
			grid-area: 3 / 1 / span 3;
			margin-block-start: var(--so-space-lg);
		}
		/* Keep separate rows for the signature and caption. They can both wrap, and an unprinted
		   photograph stops short of them. A two-ink print continues behind the signed corner. */
		.so-form__figure:where(.so-form--align-spread *) {
			grid-area: 1 / 2 / span 5;
			align-self: stretch;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
		}
		.so-form__plate:where(.so-form--align-spread *) {
			grid-area: 1 / 1 / span 3;
			position: relative;
			container-type: size;
			min-block-size: 12rem;
		}
		.so-form__plate:where(.so-form--align-spread.so-form--signed-print *) {
			grid-row: 1 / span 5;
			margin-block-end: calc(-1 * var(--signup-foot, 0px));
		}
		.so-form__print:where(.so-form--align-spread *) {
			--margin: var(--signup-gutter, 0px);
			--edge: min(var(--margin), min(var(--margin), var(--so-space-lg)) + var(--signup-print-bleed) * 1rem);
			position: absolute;
			inset-block-end: 0;
			inset-inline-end: calc(-1 * var(--edge));
			max-inline-size: none;
			inline-size: min(100cqi + var(--so-grid-gutter) + var(--edge), 100cqb + var(--so-space-md));
		}
		:where(.so-form--align-spread .so-form__print) :global(.so-form__image) {
			max-block-size: calc(100cqb + var(--so-space-md));
		}
		.so-form__caption:where(.so-form--align-spread *) {
			grid-area: 5 / 1;
			place-self: end;
			z-index: 1;
			margin-block-start: var(--so-space-2xs);
		}
		.so-form__signature:where(.so-form--align-spread.so-form--pictured *) {
			grid-area: 4 / 2;
			place-self: end;
			z-index: 1;
			margin-block: var(--so-space-sm) 0;
			text-align: end;
			font-size: clamp(var(--so-text-lead-size), 21cqi / (var(--so-form-letters, 12) * 0.4), var(--so-text-h2-size));
		}
		.so-form__signature:where(.so-form--align-spread.so-form--signed-print *) {
			background-color: var(--so-color-inverse);
			color: var(--so-color-on-inverse);
			padding-inline: var(--so-space-2xs);
		}
	}
	@container so-form (min-width: 68rem) {
		.so-form__inner:where(.so-form--align-spread.so-form--pictured *) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * (5 + var(--signup-copy-balance)) / 11)) minmax(0, 1fr);
		}
	}
	/* Beside its picture the promise is one line over the field. */
	.so-form__promise:where(.so-form--pictured *) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.so-form__promise-note:where(.so-form--pictured *) {
		margin-block: var(--so-space-2xs) var(--so-space-md);
	}
	.so-form__body {
		min-width: 0;
		/* Measured on its own, so two short fields pair by the column's width, not the block's. */
		container: signup-body / inline-size;
	}
	/* What signing up brings, said over the field in the headline face, with its small print in the label face under it. */
	.so-form__promise {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		color: var(--so-form-ink);
		text-wrap: balance;
	}
	.so-form__promise:where(.so-form--tone-inverse *) {
		color: var(--so-color-accent);
	}
	.so-form__promise-note {
		margin-block: var(--so-space-sm) var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* On one line over the field in a narrow column too, so the field keeps its place in a phone's first screen. */
	@container so-form (max-width: 57.99rem) {
		.so-form__promise:where(.so-form--align-spread.so-form--pictured *) {
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
		}
	}
	.so-form__promise:where(:has(+ form)) {
		margin-block-end: var(--so-space-lg);
	}
	.so-form__form {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: var(--so-space-lg);
	}

	/*
	 * Label to control 8px, the error 4px under the control, and fields 24px apart (the 8px gap before the error's
	 * line and 16px under it), so each control groups with its own label. Every field takes three rows of the form
	 * (label, control, error), and one column whatever the screen.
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
	/* Two short fields in a run (a first and last name) share a line once the form has room for both, a gutter apart;
	   narrower, each takes the whole width. */
	@container signup-body (min-width: 36rem) {
		.so-form__field:where(.so-form__field--paired) {
			grid-column: auto;
		}
	}
	/* A checkbox's row carries its own padding too, so its field keeps the same 24px to what follows as a text field. */
	.so-form__field:where(:has(> .so-form__check)) {
		margin-block-end: var(--so-space-xs);
	}
	/* The one-row field ends the form, so the line under it sits close: 16px from the row, not a field's 24px and more. */
	.so-form__field:where(:has(> .so-form__row)) {
		margin-block-end: 0;
	}
	/* Labels in the label face at `text.label`, the input's x-height, at 600 and in sentence case, over square fields:
	   the reader reads the question at the size they type the answer; hints, notes and errors stay `text.small`
	   (REVIEW.md D20). */
	.so-form__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
		color: var(--so-form-ink);
	}
	.so-form__label:where(.so-form__field > *) {
		align-self: end;
	}
	.so-form__required {
		margin-inline-start: 0.2em;
		color: var(--so-form-muted);
	}
	/* In Edit, a field with no label of its own says so under the words that stand in for one. */
	.so-form__flag {
		display: block;
		max-width: 40em;
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-form-error);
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
		/* Typed into in the reading face, never under 16px, so phones keep their zoom. */
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		transition:
			border-color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		/* Jumped to when it is the first one wrong, a field keeps its label in view under the masthead. */
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + 3.5rem);
	}
	.so-form__control::placeholder {
		color: var(--so-form-muted);
		opacity: 1;
	}
	/* Opens five lines tall and is never dragged shorter than that (the lines, the padding and the edge); longer text
	   scrolls under a scrollbar in the muted tone rather than the browser's grey. */
	.so-form__control:where(textarea) {
		min-height: calc(5lh + 2 * var(--so-space-xs) + 2px);
		resize: vertical;
		scrollbar-color: color-mix(in srgb, var(--so-form-muted) 70%, transparent) transparent;
	}
	/* A dropdown draws its own chevron in the muted ink, at the end the page's text runs to, with room kept for it. */
	/* The dropdown's list is drawn by the browser on its own paper, so a plain form on a dark or brand column keeps the
	   list's words in the page's ink rather than the column's. */
	.so-form__choice:where(.so-form--tone-default *) {
		color: var(--so-color-text);
		background-color: var(--so-color-background);
	}
	.so-form__control:where(select) {
		appearance: none;
		padding-inline-end: calc(var(--so-space-md) + 18px);
		background-image: linear-gradient(45deg, transparent 50%, var(--so-form-muted) 50%), linear-gradient(135deg, var(--so-form-muted) 50%, transparent 50%);
		background-position:
			right calc(var(--so-space-md) + 5px) center,
			right var(--so-space-md) center;
		background-size: 5px 5px;
		background-repeat: no-repeat;
		/* Disabled while its message sends, it keeps its words at full strength, as a read-only field does. */
		opacity: 1;
	}
	.so-form__control:where(select:dir(rtl)) {
		background-position:
			left var(--so-space-md) center,
			left calc(var(--so-space-md) + 5px) center;
	}
	/* Forced colours drop the drawn chevron, so the browser draws its own arrow. */
	@media (forced-colors: active) {
		.so-form__control:where(select) {
			appearance: auto;
			background-image: none;
		}
	}
	/* Hover only where typing is possible: the edge one step darker. */
	@media (hover: hover) {
		.so-form__control:where(:is(.so-form__field, .so-form__upload, .so-form__row) > :hover:not([readonly], :disabled, [aria-invalid='true'])) {
			border-color: var(--so-form-edge-hover);
		}
	}
	/* The theme's focus ring, following the field's corners. */
	.so-form__control:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* Read-only (a dropdown disabled) while its message sends: a raised fill, the words still at full strength. (The
	   one-row field is clear inside its row, which takes these states itself.) */
	.so-form__control:where(:is(.so-form__field, .so-form__upload, .so-form__row) > :is([readonly], :disabled)) {
		background-color: var(--so-form-raised);
		opacity: 1;
	}
	/* Wrong: a two-pixel edge in the error colour (the second pixel inset, so nothing moves), with the words and a mark
	   below, so it never rests on colour alone. */
	.so-form__control:where([aria-invalid='true']) {
		border-color: var(--so-form-error);
		box-shadow: inset 0 0 0 1px var(--so-form-error);
	}
	/* The browser's autofill keeps the field's own fill and ink. */
	.so-form__control:where(:autofill) {
		-webkit-text-fill-color: var(--so-form-ink);
		box-shadow: inset 0 0 0 100vmax color-mix(in srgb, var(--so-form-tick) 6%, var(--so-form-on-tick));
	}
	/* Email addresses and phone numbers are typed left to right, whichever way the page runs, and start at the side
	   the page's text does. */
	.so-form__control:where([type='email'], [type='tel'], [type='url']) {
		direction: ltr;
	}
	:where(.so-form__field:dir(rtl)) .so-form__control:where([type='email'], [type='tel'], [type='url']) {
		/* The control's own direction is left to right, so its end is the right, where the page's text starts. */
		text-align: end;
	}
	/* A file chooser: the browser's button in the form's raised tone, then the name of the file chosen. */
	.so-form__control:where([type='file']) {
		cursor: pointer;
	}
	.so-form__control:where([type='file'])::file-selector-button {
		margin-block: 0;
		margin-inline: 0 var(--so-space-sm);
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-sm);
		border: 1px solid var(--so-form-edge);
		border-radius: var(--so-radius-sm);
		background: var(--so-form-raised);
		color: var(--so-form-ink);
		font: inherit;
		cursor: inherit;
	}
	.so-form__control:where([type='file']:disabled) {
		cursor: default;
	}
	/* A chooser and what it takes share the control's row of the field. */
	.so-form__upload {
		min-width: 0;
	}
	/* What a file field takes, under its chooser and read with it. */
	.so-form__hint {
		margin: 0;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-form-muted);
		overflow-wrap: anywhere;
	}
	/* In a row that joins the field and its button, the example takes a whole line over them, under the label. */
	.so-form__hint:where(.so-form__row > *) {
		flex-basis: 100%;
		margin-block-start: calc(var(--so-space-2xs) - var(--so-space-xs));
	}
	/* The privacy notice, across the form above its button: small and quiet, its links the theme's own. */
	:where(.so-form__form) > :global(.so-form__privacy) {
		grid-column: 1 / -1;
		max-inline-size: min(100%, 50ch);
		margin-block: 0 var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-form-muted);
	}
	:where(.so-form__form) > :global(.so-form__privacy) :global(p) {
		margin: 0;
	}
	:where(.so-form__form) > :global(.so-form__privacy) :global(* + *) {
		margin-block-start: var(--so-space-2xs);
	}

	.so-form__error {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		max-width: 34em;
		margin: calc(var(--so-space-2xs) - var(--so-space-xs)) 0 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-form-error);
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
		min-inline-size: 0;
		row-gap: 0;
		margin: 0 0 var(--so-space-xs);
		padding: 0;
		border: 0;
	}
	/* Floated, the legend lays out as an ordinary first line rather than breaking into the group's edge. */
	.so-form__label:where(legend) {
		float: inline-start;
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
	.so-form__option:where(.so-form__choices:disabled *) {
		cursor: default;
	}
	.so-form__toggle {
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + 3.5rem);
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: inherit;
	}
	.so-form__toggle:where(:disabled) {
		cursor: default;
	}
	.so-form__toggle:where(:focus-visible) {
		outline: none;
	}
	.so-form__option-text {
		min-width: 0;
	}

	/*
	 * The drawn box. Its states are listed weakest first, each a single class, so a later one wins where two apply:
	 * a hovered ticked box over a ticked one, a pressed radio over a hovered one, a wrong box over both.
	 */
	.so-form__box {
		position: relative;
		display: grid;
		place-items: center;
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		margin-block-start: calc((1lh - 1.125rem) / 2);
		border: 1px solid var(--so-form-edge);
		border-radius: var(--so-radius-sm);
		background: var(--so-form-field);
		color: var(--so-form-on-tick);
		transition:
			border-color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-form__box:where(.so-form__box--radio) {
		border-radius: var(--so-radius-pill);
	}
	.so-form__box:where(.so-form__toggle:checked + *) {
		border-color: var(--so-form-tick);
		background: var(--so-form-tick);
	}
	/* The chosen radio button: a dot ringed in the colour drawn on the tick, which every tone fills (a plain field has none). */
	.so-form__box:where(.so-form__toggle:checked + .so-form__box--radio) {
		box-shadow: inset 0 0 0 0.3rem var(--so-form-on-tick);
	}
	.so-form__box:where(.so-form__toggle:disabled:not(:checked) + *) {
		background: var(--so-form-raised);
	}
	/* Hover anywhere on the row: an empty box's edge a step darker and its fill raised, a ticked one's fill a step
	   lighter, so the pointer always shows what a click would change. In forced colours the system's colours stay. */
	@media (hover: hover) and (forced-colors: none) {
		.so-form__box:where(.so-form__option:hover .so-form__toggle:not(:checked, :disabled, [aria-invalid='true'], .so-form__choices[aria-invalid='true'] *) + *) {
			border-color: var(--so-form-edge-hover);
			background: var(--so-form-raised);
		}
		.so-form__box:where(.so-form__option:hover .so-form__toggle:checked:not(:disabled) + *) {
			background: color-mix(in srgb, var(--so-form-tick) 88%, var(--so-form-on-tick));
			border-color: color-mix(in srgb, var(--so-form-tick) 88%, var(--so-form-on-tick));
		}
	}
	/* Pressed: nothing moves (the theme's press moves nothing); an empty radio's edge takes the tick colour it is about
	   to fill with. */
	@media (forced-colors: none) {
		.so-form__box:where(.so-form__option:active .so-form__toggle:not(:checked, :disabled) + .so-form__box--radio) {
			border-color: var(--so-form-tick);
		}
	}
	.so-form__box:where(:is(.so-form__toggle[aria-invalid='true'], .so-form__choices[aria-invalid='true'] .so-form__toggle):not(:checked) + *) {
		border-color: var(--so-form-error);
		box-shadow: inset 0 0 0 1px var(--so-form-error);
	}
	.so-form__box:where(.so-form__toggle:focus-visible + *) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* The tick appears with its box's fill, without a grow. */
	.so-form__tick {
		width: 0.8rem;
		height: 0.8rem;
		opacity: 0;
		transition: opacity 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-form__tick:where(.so-form__toggle:checked + .so-form__box *) {
		opacity: 1;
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
		.so-form__box:where(.so-form__toggle:checked + *) {
			border-color: Highlight;
			background: Highlight;
			color: HighlightText;
		}
		.so-form__box:where(.so-form__toggle:checked + .so-form__box--radio) {
			box-shadow: inset 0 0 0 0.3rem Canvas;
		}
		.so-form__box:where(.so-form__toggle:disabled:not(:checked) + *) {
			background: var(--so-form-raised);
		}
		/* Adjustment is off on the box, so its focus ring needs a system colour of its own, and so does the wrong
		   box's thicker edge. */
		.so-form__box:where(.so-form__toggle:focus-visible + *) {
			outline-color: CanvasText;
		}
		.so-form__box:where(:is(.so-form__toggle[aria-invalid='true'], .so-form__choices[aria-invalid='true'] .so-form__toggle):not(:checked) + *) {
			border-color: CanvasText;
			box-shadow: inset 0 0 0 1px CanvasText;
		}
		.so-form__control:where([aria-invalid='true']:not(:focus-visible)) {
			outline: 1px solid CanvasText;
			outline-offset: -2px;
		}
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
	.so-form__bait {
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
	/* Narrow, the button spans the form, under the thumb. */
	.so-form__send {
		display: inline-grid;
		align-items: center;
		justify-items: center;
		width: 100%;
	}
	.so-form__send-label {
		grid-area: 1 / 1;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.so-form__send-label:where(.so-form__send-label--off) {
		visibility: hidden;
	}
	/* Not connected yet: the button keeps a solid fill, so the field and the button stay one object with one edge,
	   never a faint button edge against the field's (REVIEW.md D10), but the field's edge tone rather than the full ink
	   a working button takes, so it never reads as the live action; the notice above the fields says in words why it
	   cannot send. It neither moves nor changes under the pointer (the theme's hover passes a disabled button by). */
	.so-form__send:where(:disabled) {
		--so-btn-bg: color-mix(in srgb, var(--so-form-ink) 78%, transparent);
		--so-btn-bg-hover: var(--so-btn-bg);
		border-color: transparent;
		cursor: not-allowed;
		box-shadow: none;
		transform: none;
		translate: none;
	}
	/* Sending: the button keeps its colours and its focus, and does not answer the pointer. The theme's press is a
	   heavier rule than a component's, so holding still takes !important. */
	.so-form__send:where([aria-disabled='true']) {
		cursor: progress;
		transform: none !important;
		translate: none;
	}

	/* Why the form cannot send yet: small and quiet, right above the fields it is about (or under the question with
	   nothing to choose), a small step from them. */
	.so-form__setup {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		grid-column: 1 / -1;
		max-width: 38em;
		margin: 0 0 var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-form-muted);
	}
	/* Under a question's name, or a dropdown, it takes the place its options or its problem would. */
	.so-form__setup:where(.so-form__options > *) {
		margin-block: var(--so-space-xs) 0;
	}
	.so-form__setup:where(.so-form__field > *) {
		margin-block: calc(var(--so-space-2xs) - var(--so-space-xs)) 0;
	}
	/* Under the one-row field it explains. */
	.so-form__after {
		grid-column: 1 / -1;
		margin-block-start: var(--so-space-sm);
	}
	/* The way that works until then: a sentence of the page's own, at reading size. */
	/* The one way through until the form is connected, so it is a fingertip tall. */
	:where(.so-form__alternative) :global(a) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		max-inline-size: 100%;
	}
	.so-form__alternative {
		overflow-wrap: anywhere;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.so-form__status {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		max-width: 38em;
		margin: 0;
	}
	.so-form__status:where(:not(:empty)) {
		margin-block-start: var(--so-space-xs);
	}
	/* Why it cannot send yet, and that it is sending: small and quiet. That it sent, or did not: the visitor's next step. */
	.so-form__status:where(.so-form__status--sending) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-form-muted);
	}
	.so-form__status:where(.so-form__status--sent, .so-form__status--error) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.so-form__status:where(.so-form__status--error) {
		color: var(--so-form-error);
	}

	/*
	 * The one-field row. The field and the button join in one row, one edge and one height, wherever the row is 18rem
	 * or wider (a phone's column at 360 px is about 20rem) with a short or middling label (up to 14 characters), the
	 * field taking what the button's label leaves; a longer label joins once the field keeps 16rem to type in (or room
	 * for a 34-character email example and its insets), and a label past 32 characters never joins. Narrower (a column
	 * under 18rem), the field, its problem right under it, and the button full width a small step below. The row's
	 * field measures it, so the row changes with its own width, not the screen's.
	 */
	.so-form__field:where(:has(> .so-form__row)) {
		container: signup-row / inline-size;
	}
	.so-form__row {
		display: grid;
		grid-template-columns: var(--signup-columns, minmax(0, 1fr));
		grid-template-areas: var(--signup-areas, 'hint' 'field' 'error' 'send');
	}
	:where(.so-form__row) .so-form__hint {
		grid-area: hint;
		margin-block: calc(var(--so-space-2xs) - var(--so-space-xs)) var(--so-space-xs);
	}
	/* Joined, the field and the button meet square, their outer corners small; the field's focus ring sits inside it,
	   over its fill and clear of the invalid edge, so it never meets the button. Stacked, each keeps its own corners
	   and the ring outside. */
	:where(.so-form__row) .so-form__control {
		grid-area: field;
		min-width: 0;
		border-start-end-radius: var(--signup-field-end, var(--so-radius-sm));
		border-end-end-radius: var(--signup-field-end, var(--so-radius-sm));
	}
	/* An email address, phone number or web address is typed left to right in its own direction, so on a right-to-left
	   page its corners are counted from the other side: the seam with the button is the control's left, its start. */
	:where(.so-form__row:dir(rtl)) .so-form__control:where([type='email'], [type='tel'], [type='url']) {
		border-start-start-radius: var(--signup-field-end, var(--so-radius-sm));
		border-end-start-radius: var(--signup-field-end, var(--so-radius-sm));
		border-start-end-radius: var(--so-radius-sm);
		border-end-end-radius: var(--so-radius-sm);
	}
	:where(.so-form__row) .so-form__control:where(:focus-visible) {
		outline-offset: var(--signup-ring, 2px);
	}
	:where(.so-form__row) .so-form__error {
		grid-area: error;
		margin-block-start: var(--signup-error-gap, var(--so-space-2xs));
	}
	:where(.so-form__row) .so-form__send {
		grid-area: send;
		width: auto;
		min-width: 0;
		margin-block-start: var(--signup-send-gap, var(--so-space-xs));
		border-radius: var(--signup-send-start, var(--so-radius-button)) var(--signup-send-end, var(--so-radius-button)) var(--signup-send-end, var(--so-radius-button)) var(--signup-send-start, var(--so-radius-button));
		translate: none;
		box-shadow: none;
	}
	:where(.so-form__row) .so-form__send:where(:dir(rtl)) {
		border-radius: var(--signup-send-end, var(--so-radius-button)) var(--signup-send-start, var(--so-radius-button)) var(--signup-send-start, var(--so-radius-button)) var(--signup-send-end, var(--so-radius-button));
	}
	@container so-form (min-width: 26rem) {
		.so-form__inner:where(.so-form--tone-muted *, .so-form--tone-inverse *) {
			padding: var(--so-space-xl);
		}
		:where(.so-form__actions) .so-form__send {
			width: fit-content;
		}
	}
	@container signup-row (min-width: 18rem) {
		.so-form__row:where(.so-form__row--send-s, .so-form__row--send-m) {
			--signup-columns: minmax(0, 1fr) fit-content(55%);
			--signup-areas: 'hint hint' 'field send' 'error error';
			--signup-field-end: 0px;
			--signup-send-start: 0px;
			--signup-send-end: var(--so-radius-sm);
			--signup-send-gap: 0px;
			--signup-error-gap: var(--so-space-xs);
			--signup-ring: -4px;
		}
	}
	@container signup-row (min-width: 34.4rem) {
		.so-form__row:where(.so-form__row--send-l:not(.so-form__row--example)) {
			--signup-columns: minmax(0, 1fr) fit-content(55%);
			--signup-areas: 'hint hint' 'field send' 'error error';
			--signup-field-end: 0px;
			--signup-send-start: 0px;
			--signup-send-end: var(--so-radius-sm);
			--signup-send-gap: 0px;
			--signup-error-gap: var(--so-space-xs);
			--signup-ring: -4px;
		}
	}
	@container signup-row (min-width: 41.4rem) {
		.so-form__row:where(.so-form__row--send-l.so-form__row--example) {
			--signup-columns: minmax(0, 1fr) fit-content(55%);
			--signup-areas: 'hint hint' 'field send' 'error error';
			--signup-field-end: 0px;
			--signup-send-start: 0px;
			--signup-send-end: var(--so-radius-sm);
			--signup-send-gap: 0px;
			--signup-error-gap: var(--so-space-xs);
			--signup-ring: -4px;
		}
	}
	@container signup-row (min-width: 41.4rem) {
		.so-form__row:where(.so-form__row--send-xl:not(.so-form__row--example)) {
			--signup-columns: minmax(0, 1fr) fit-content(55%);
			--signup-areas: 'hint hint' 'field send' 'error error';
			--signup-field-end: 0px;
			--signup-send-start: 0px;
			--signup-send-end: var(--so-radius-sm);
			--signup-send-gap: 0px;
			--signup-error-gap: var(--so-space-xs);
			--signup-ring: -4px;
		}
	}
	@container signup-row (min-width: 48.4rem) {
		.so-form__row:where(.so-form__row--send-xl.so-form__row--example) {
			--signup-columns: minmax(0, 1fr) fit-content(55%);
			--signup-areas: 'hint hint' 'field send' 'error error';
			--signup-field-end: 0px;
			--signup-send-start: 0px;
			--signup-send-end: var(--so-radius-sm);
			--signup-send-gap: 0px;
			--signup-error-gap: var(--so-space-xs);
			--signup-ring: -4px;
		}
	}
	/* Wide, as across a page: the heading and standfirst at the start, as wide as their own measure and no
	   wider, and the form a gutter beside them, its top level with the heading. */
	@container so-form (min-width: 56rem) {
		.so-form__inner:where(.so-form--tone-muted *, .so-form--tone-inverse *) {
			padding: var(--so-space-2xl);
		}
	}

	/* A sign-up that opens a page with its picture: the field is as tall as the line it asks for is large and, on a dark
	 * or brand section, the color of the section's own lettering, so it is the first thing after the title that asks to
	 * be touched. Its words, hint, edge and focus ring take the section's ground. A gap keeps it apart from a button of
	 * the same color. */
	.so-form__row:where(.so-form--align-spread.so-form--pictured *) {
		column-gap: var(--so-space-xs);
	}
	.so-form__control:where(.so-form--align-spread.so-form--pictured .so-form__row > *) {
		--so-form-field: var(--so-surface-ink, var(--so-color-background));
		--so-form-ink: var(--so-surface-ink-text, var(--so-color-text));
		--so-form-muted: color-mix(in srgb, var(--so-form-ink) 76%, var(--so-form-field));
		--so-form-error: var(--so-surface-ink-text, var(--so-color-error));
		min-height: 64px;
		font-size: var(--so-text-lead-size);
	}
	.so-form__control:where(.so-form--align-spread.so-form--pictured .so-form__row > :focus-visible) {
		outline-color: var(--so-surface-ink-text, var(--so-color-focus));
	}
	/* Wrong: its edge stands inside the fill, where the section's ground cannot swallow it. */
	.so-form__control:where(.so-form--align-spread.so-form--pictured .so-form__row > [aria-invalid='true']) {
		border-color: var(--so-form-field);
		box-shadow: inset 0 0 0 3px var(--so-form-field), inset 0 0 0 5px var(--so-form-error);
	}
</style>
