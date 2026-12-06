<!--
	Inline editable text: a saved value shown as text beside an Edit button. Edit swaps the text
	for an input (or a textarea) in the same box, with the value at the same position, and
	explicit Save and Cancel. Save runs local validation, then the consumer's async onSave, which
	may fail; a failure keeps the draft and shows the message. Blur never saves. Enter saves a
	single line, Ctrl or Cmd+Enter saves multiline, Escape cancels, and focus returns to the Edit
	button afterwards.
-->
<script lang="ts" module>
	export type InlineEditTextSaveResult =
		{ ok: true; value?: string } | { ok: false; message: string };
	export type InlineEditTextActions = 'end' | 'below';
	export type InlineEditTextEditButton = 'icon' | 'text';
</script>

<script lang="ts">
	import { tick, type Snippet } from 'svelte';

	interface Props {
		/** Current saved value. Bindable: a successful save writes the saved value back. */
		value: string;
		/** What is being edited, e.g. 'Project name'. Labels the field and names the Edit button. */
		label: string;
		/** Persists the change. Return { ok: true, value? } (value replaces the display) or { ok: false, message }. */
		onSave: (next: string) => Promise<InlineEditTextSaveResult>;
		/** Edit in a textarea; Enter adds a line and Ctrl or Cmd+Enter saves. */
		multiline?: boolean;
		/** Local check before onSave. Return a message to block the save, or null. */
		validate?: (next: string) => string | null;
		/** Shown in place of an empty value, e.g. 'Add a description'. */
		emptyText?: string;
		/** Custom rendering of the saved value, e.g. as a heading. */
		display?: Snippet<[string]>;
		/** Placeholder inside the empty field. Never a substitute for the label. */
		placeholder?: string;
		/** Save button text. */
		saveLabel?: string;
		/** Cancel button text. */
		cancelLabel?: string;
		/** Accessible name of the Edit button. Defaults to 'Edit' plus the label. */
		editLabel?: string;
		/** Visible text of the Edit button when editButton is 'text'. */
		editText?: string;
		/** A pencil icon button, or a text button with the pencil and editText. */
		editButton?: InlineEditTextEditButton;
		/** Save and Cancel beside the field, or below it. Defaults to below for multiline. */
		actions?: InlineEditTextActions;
		/** Keep the label for assistive technology only, when the page around it already says it. */
		hideLabel?: boolean;
		/** Show the value with no Edit button. Hiding the button is not authorisation. */
		readonly?: boolean;
		/** Bindable: whether the editor is open. Opening it this way does not move focus. */
		editing?: boolean;
		/** Announced while onSave runs. */
		savingLabel?: string;
		/** Announced after a save, while the Edit button shows a check for two seconds. */
		savedLabel?: string;
		/** Shown when onSave throws or fails without a message. */
		errorMessage?: string;
		/** Read before the error by screen readers only. */
		errorPrefix?: string;
		/** Extra classes on the root, e.g. a text size the display and the field share. */
		class?: string;
	}

	let {
		value = $bindable(),
		label,
		onSave,
		multiline = false,
		validate,
		emptyText,
		display,
		placeholder,
		saveLabel = 'Save',
		cancelLabel = 'Cancel',
		editLabel,
		editText = 'Edit',
		editButton = 'icon',
		actions,
		hideLabel = false,
		readonly = false,
		editing = $bindable(false),
		savingLabel = 'Saving',
		savedLabel = 'Saved',
		errorMessage = "Couldn't save. Try again.",
		errorPrefix = 'Error:',
		class: className
	}: Props = $props();

	const uid = $props.id();
	const labelId = `${uid}-label`;
	const fieldId = `${uid}-field`;
	const valueId = `${uid}-value`;
	const errorId = `${uid}-error`;

	/* editText plus the label, first letter lower-cased unless it starts an acronym (URL stays URL). */
	const editName = $derived(
		editLabel ??
			`${editText} ${/^\p{Lu}\p{Ll}/u.test(label) ? label[0].toLowerCase() + label.slice(1) : label}`
	);
	const placement = $derived(actions ?? (multiline ? 'below' : 'end'));
	const empty = $derived(!value);

	let draft = $state(value ?? '');
	let error = $state<string | null>(null);
	let pending = $state(false);
	let saved = $state(false);
	let status = $state('');

	let field: HTMLInputElement | HTMLTextAreaElement | undefined = $state();
	let editTrigger: HTMLButtonElement | undefined = $state();
	let savedTimer: ReturnType<typeof setTimeout> | undefined;

	/* Opened from outside through bind:editing: start from the saved value, leave focus alone. */
	let wasEditing = editing;
	$effect.pre(() => {
		if (editing !== wasEditing) session += 1;
		if (editing && !wasEditing) {
			draft = value ?? '';
			error = null;
		}
		wasEditing = editing;
	});

	/* A save can resolve after the component is gone or the editor was reopened; both are checked. */
	let disposed = false;
	let session = 0;
	$effect(() => () => {
		disposed = true;
		clearTimeout(savedTimer);
	});

	/* Clear, then set on the next tick, so a repeated message (a second Saved) is read again. */
	async function announce(message: string) {
		status = '';
		await tick();
		status = message;
	}

	async function startEdit() {
		if (readonly || editing) return;
		draft = value ?? '';
		error = null;
		saved = false;
		status = '';
		editing = true;
		await tick();
		if (!field) return;
		field.focus();
		/* A short name is usually replaced, so select it; a long text is usually amended. */
		if (multiline) field.setSelectionRange(field.value.length, field.value.length);
		else field.select();
	}

	async function close() {
		editing = false;
		error = null;
		await tick();
		editTrigger?.focus();
	}

	function cancel() {
		if (pending) return;
		draft = value ?? '';
		status = '';
		void close();
	}

	async function fail(message: string) {
		error = message;
		void announce(`${errorPrefix} ${message}`);
		await tick();
		field?.focus();
	}

	async function save() {
		if (pending || !editing) return;
		const next = draft;
		const local = validate?.(next) ?? null;
		if (local) return fail(local);
		/* Nothing changed: close without a round trip. */
		if (next === (value ?? '')) return close();

		pending = true;
		error = null;
		void announce(`${label}: ${savingLabel}`);
		const run = session;
		let result: InlineEditTextSaveResult;
		try {
			result = await onSave(next);
		} catch {
			result = { ok: false, message: '' };
		}
		if (disposed) return;
		pending = false;

		if (result.ok) value = result.value ?? next;
		/* The editor was closed or reopened meanwhile: keep the saved value, leave that editor be. */
		if (run !== session) return;
		if (!result.ok) return fail(result.message || errorMessage);

		draft = value ?? '';
		void announce(`${label}: ${savedLabel}`);
		saved = true;
		clearTimeout(savedTimer);
		savedTimer = setTimeout(() => (saved = false), 2000);
		await close();
	}

	/* keyCode 229: Safari can report the key that confirms an IME candidate as finished. */
	const composing = (event: KeyboardEvent) => event.isComposing || event.keyCode === 229;

	/* Enter saves from the field only, so Enter on Cancel still presses Cancel. */
	function onkeydown(event: KeyboardEvent) {
		if (composing(event)) return;
		if (event.key === 'Enter' && (!multiline || event.metaKey || event.ctrlKey)) {
			event.preventDefault();
			void save();
		}
	}

	/* Escape cancels from anywhere in the editor, Save and Cancel included. */
	function onEditorKeydown(event: KeyboardEvent) {
		if (composing(event) || event.key !== 'Escape') return;
		event.preventDefault();
		cancel();
	}

	function oninput() {
		/* The message described the old draft; drop it once the draft changes. */
		if (error) error = null;
	}

	/* A press on the text opens the editor too, unless it selected text or hit a link in it. */
	function openFromDisplay(event: MouseEvent) {
		if (readonly) return;
		if ((event.target as Element).closest('a, button, input, textarea, select')) return;
		if (window.getSelection()?.toString()) return;
		void startEdit();
	}
</script>

<div
	class={['inline-edit-text min-w-0', className]}
	data-editing={editing ? '' : undefined}
	data-invalid={error ? '' : undefined}
>
	{#if editing}
		<label
			id={labelId}
			for={fieldId}
			class={[
				'mb-2 block text-[13px] leading-5 font-medium tracking-normal break-words text-(--_muted)',
				hideLabel && 'sr-only'
			]}>{label}</label
		>
	{:else}
		<p
			id={labelId}
			class={[
				'mb-2 text-[13px] leading-5 font-medium tracking-normal break-words text-(--_muted)',
				hideLabel && 'sr-only'
			]}
		>
			{label}
		</p>
	{/if}

	{#if editing}
		<!--
			Narrow, or actions below: field, error, then Save and Cancel, so the message sits under the
			field it describes. Wide with actions at the end: the actions share the field's row. The
			container lives only in edit mode, so a resting value can still size to its content.
		-->
		<div class="@container">
			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div
				class={['grid gap-x-2', placement === 'end' && '@sm:grid-cols-[minmax(0,1fr)_auto]']}
				onkeydown={onEditorKeydown}
			>
				{#if multiline}
					<textarea
						bind:this={field}
						bind:value={draft}
						id={fieldId}
						rows={Math.max(2, draft.split('\n').length)}
						{placeholder}
						readonly={pending}
						aria-invalid={error ? 'true' : undefined}
						aria-describedby={error ? errorId : undefined}
						class={[
							'inline-edit-text__field ms-(--_bleed) block min-h-(--_row) min-w-0 resize-none',
							'rounded-lg border border-(--_edge) bg-(--_surface) px-3 py-(--_pad-y) text-(--_ink) outline-none',
							'placeholder:text-(--_placeholder) focus-visible:border-(--_ring) focus-visible:shadow-(--_focus)'
						]}
						{onkeydown}
						{oninput}></textarea>
				{:else}
					<input
						bind:this={field}
						bind:value={draft}
						id={fieldId}
						type="text"
						{placeholder}
						readonly={pending}
						autocomplete="off"
						aria-invalid={error ? 'true' : undefined}
						aria-describedby={error ? errorId : undefined}
						class={[
							'inline-edit-text__field ms-(--_bleed) block min-h-(--_row) min-w-0',
							'rounded-lg border border-(--_edge) bg-(--_surface) px-3 py-(--_pad-y) text-(--_ink) outline-none',
							'placeholder:text-(--_placeholder) focus-visible:border-(--_ring) focus-visible:shadow-(--_focus)'
						]}
						{onkeydown}
						{oninput}
					/>
				{/if}

				{#if error}
					<p
						id={errorId}
						class={[
							'mt-1 flex items-start gap-1 text-[13px] leading-5 font-normal tracking-normal text-(--_danger)',
							placement === 'end' && '@sm:col-start-1 @sm:row-start-2'
						]}
					>
						<span class="grid h-lh shrink-0 place-items-center" aria-hidden="true">
							<svg class="size-3.5" viewBox="0 0 16 16" fill="none">
								<circle cx="8" cy="8" r="6.25" stroke="currentColor" stroke-width="1.75" />
								<path
									d="M8 4.75v3.5"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
								/>
								<circle cx="8" cy="11" r="1" fill="currentColor" />
							</svg>
						</span>
						<span class="min-w-0 text-pretty break-words"
							><span class="sr-only">{`${errorPrefix} `}</span>{error}</span
						>
					</p>
				{/if}

				<div
					class={[
						'mt-2 flex min-h-(--_row) items-center justify-end gap-2',
						placement === 'end' && '@sm:col-start-2 @sm:row-start-1 @sm:mt-0'
					]}
				>
					<button
						type="button"
						aria-disabled={pending ? 'true' : undefined}
						class={[
							'inline-flex h-9 items-center rounded-lg px-3 text-sm leading-5 font-medium tracking-normal text-(--_ink) pointer-coarse:h-11 pointer-coarse:min-w-11',
							'transition-[color,background-color,scale] duration-150 ease-(--_ease) motion-reduce:transition-none',
							'hover:bg-(--_fill-hover) active:scale-[.98] motion-reduce:active:scale-100',
							'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
							'aria-disabled:cursor-not-allowed aria-disabled:text-(--_muted) aria-disabled:hover:bg-transparent'
						]}
						onclick={cancel}>{cancelLabel}</button
					>
					<button
						type="button"
						aria-disabled={pending ? 'true' : undefined}
						aria-label={saveLabel}
						class={[
							'grid h-9 items-center rounded-lg bg-(--_accent) px-3 text-sm leading-5 font-medium tracking-normal text-(--_on-accent) pointer-coarse:h-11 pointer-coarse:min-w-11',
							'transition-[background-color,scale] duration-150 ease-(--_ease) motion-reduce:transition-none',
							'hover:bg-(--_accent-hover) active:scale-[.98] motion-reduce:active:scale-100',
							'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)',
							'aria-disabled:cursor-progress aria-disabled:hover:bg-(--_accent) aria-disabled:active:scale-100'
						]}
						onclick={save}
					>
						<!-- The label and the spinner share one cell, so the button holds its width; aria-label
					     keeps its name while the label is hidden. -->
						<span class={['col-start-1 row-start-1', pending && 'invisible']}>{saveLabel}</span>
						<span
							class={['col-start-1 row-start-1 grid place-items-center', !pending && 'invisible']}
							aria-hidden="true"
						>
							<svg class="inline-edit-text__spinner size-4" viewBox="0 0 16 16" fill="none">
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
						</span>
					</button>
				</div>
			</div>
		</div>
	{:else}
		<div class="flex items-start gap-2">
			<!-- The Edit button is the keyboard and screen reader path; a press on the text is a shortcut. -->
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<div
				id={valueId}
				class={[
					'inline-edit-text__display ms-(--_bleed) flex min-h-(--_row) min-w-0 flex-1 rounded-lg border border-transparent px-3 py-(--_pad-y)',
					multiline ? 'items-start' : 'items-center',
					!readonly && 'cursor-text hover:bg-(--_fill-hover)'
				]}
				onclick={openFromDisplay}
			>
				{#if empty}
					<span class="min-w-0 break-words text-(--_placeholder)">{emptyText ?? ''}</span>
				{:else if display}
					<div class="min-w-0 flex-1 break-words">{@render display(value)}</div>
				{:else}
					<span
						class={[
							'min-w-0 text-pretty break-words text-(--_ink)',
							multiline && 'whitespace-pre-line'
						]}>{value}</span
					>
				{/if}
			</div>

			{#if !readonly}
				<div class="flex h-(--_row) shrink-0 items-center">
					<button
						bind:this={editTrigger}
						type="button"
						aria-label={editName}
						aria-describedby={valueId}
						class={[
							'grid h-9 place-items-center rounded-lg text-sm leading-5 font-medium tracking-normal pointer-coarse:h-11',
							editButton === 'icon' ? 'w-9 pointer-coarse:w-11' : 'px-3',
							saved ? 'text-(--_accent)' : 'text-(--_muted)',
							'transition-[color,background-color,scale] duration-150 ease-(--_ease) motion-reduce:transition-none',
							'hover:bg-(--_fill-hover) hover:text-(--_ink) active:scale-[.98] motion-reduce:active:scale-100',
							'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--_accent)'
						]}
						onclick={startEdit}
					>
						<!-- The pencil and the check share one cell, so the button keeps its width. The text
						     stays the action, so the visible label is always part of the button's name. -->
						<span
							class={[
								'col-start-1 row-start-1 flex items-center gap-2 transition-opacity duration-150 motion-reduce:transition-none',
								saved && 'opacity-0'
							]}
							aria-hidden="true"
						>
							<svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none">
								<path
									d="M10.5 2.75 13.25 5.5 5.75 13H3v-2.75l7.5-7.5Z"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linejoin="round"
								/>
								<path d="m9 4.25 2.75 2.75" stroke="currentColor" stroke-width="1.75" />
							</svg>
							{#if editButton === 'text'}<span class="text-(--_ink)">{editText}</span>{/if}
						</span>
						<span
							class={[
								'col-start-1 row-start-1 flex items-center justify-center gap-2 transition-opacity duration-150 motion-reduce:transition-none',
								!saved && 'opacity-0'
							]}
							aria-hidden="true"
						>
							<svg class="size-4 shrink-0" viewBox="0 0 16 16" fill="none">
								<path
									d="m3.25 8.5 3 3 6.5-7"
									stroke="currentColor"
									stroke-width="1.75"
									stroke-linecap="round"
									stroke-linejoin="round"
								/>
							</svg>
							{#if editButton === 'text'}<span class="text-(--_ink)">{editText}</span>{/if}
						</span>
					</button>
				</div>
			{/if}
		</div>
	{/if}

	<!-- One persistent polite region, so saving, saved and failed are each announced once. -->
	<p class="sr-only" role="status">{status}</p>
</div>

<style>
	/* Public tokens: set --inline-edit-text-* on the component or any ancestor to retone it. */
	.inline-edit-text {
		--_accent: var(--inline-edit-text-accent, #18181b);
		--_on-accent: var(--inline-edit-text-on-accent, #ffffff);
		--_ink: var(--inline-edit-text-ink, #18181b);
		--_muted: var(--inline-edit-text-muted, #52525b);
		--_placeholder: var(--inline-edit-text-placeholder, #71717a);
		/* 3:1 against white: the field's edge is the only thing marking it (WCAG 1.4.11). */
		--_hairline: var(--inline-edit-text-hairline, rgb(0 0 0 / 0.44));
		--_surface: var(--inline-edit-text-surface, #ffffff);
		--_danger: var(--inline-edit-text-danger, #b91c1c);

		/* Formulas: hover tones are mixed from the tokens, so they follow any retone. */
		--_fill-hover: color-mix(in oklab, var(--_surface), var(--_ink) 5%);
		--_accent-hover: color-mix(in oklab, var(--_accent), var(--_surface) 16%);
		--_ease: cubic-bezier(0.2, 0, 0, 1);
		--_edge: var(--_hairline);
		--_ring: var(--_accent);
		--_focus: 0 0 0 1px var(--_ring), 0 0 0 4px color-mix(in oklab, var(--_ring) 14%, transparent);
		/*
		 * The display box and the field share one height (one line of the inherited text plus the
		 * padding and edge) and one inset. The bleed pulls the box out by its padding and edge, so
		 * the value sits on the label's left edge in both modes and the field grows around it.
		 */
		--_row: calc(1lh + 0.875rem);
		--_bleed: calc(-0.75rem - 1px);
		/* 6 px: a 22 px line, this padding and the edge make the 36 px app control height. */
		--_pad-y: 0.375rem;

		/* Touch screens: 44 px boxes; the text stays centred, so it still does not move. */
		@media (pointer: coarse) {
			--_row: max(calc(1lh + 0.875rem), 2.75rem);
		}
	}
	.inline-edit-text[data-invalid] {
		--_edge: var(--_danger);
		--_ring: var(--_danger);
	}

	/*
	 * Type defaults sit in the components layer under :where(), so a text size passed through
	 * class (a heading-sized title) wins, and the display and the field both inherit it.
	 */
	@layer components {
		:where(.inline-edit-text) {
			font-size: 0.875rem;
			line-height: 1.375rem;
		}
	}

	/*
	 * The field's edge fades in from the display box's transparent one, so editing reads as the
	 * box waking up rather than a form replacing the text. Colour only; nothing moves.
	 */
	.inline-edit-text__field {
		transition-property: border-color, box-shadow, background-color;
		transition-duration: 150ms;
		transition-timing-function: var(--_ease);
	}
	@starting-style {
		.inline-edit-text__field {
			border-color: transparent;
			background-color: transparent;
		}
	}
	.inline-edit-text__display {
		transition: background-color 150ms var(--_ease);
	}
	/* Sizes to its content where field-sizing exists; rows is the fallback elsewhere. */
	textarea.inline-edit-text__field {
		field-sizing: content;
	}

	.inline-edit-text__spinner {
		animation: inline-edit-text-spin 0.8s linear infinite;
	}
	@keyframes inline-edit-text-spin {
		to {
			rotate: 360deg;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.inline-edit-text__field,
		.inline-edit-text__display {
			transition: none;
		}
		/* The arc holds still; the status region still says Saving. */
		.inline-edit-text__spinner {
			animation: none;
		}
	}

	/* Forced colours drop box-shadows, so focus becomes a system-colour outline. */
	@media (forced-colors: active) {
		.inline-edit-text__field:focus-visible {
			outline: 2px solid Highlight;
			outline-offset: 2px;
		}
	}
</style>
