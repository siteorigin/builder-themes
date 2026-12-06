/**
 * Write text to the clipboard from inside a click handler. Tries the async Clipboard API first,
 * then the legacy execCommand path for insecure contexts and browsers or frames that block the
 * API. Resolves to whether the text reached the clipboard; it never throws. Pass cancelled to
 * skip the fallback when the caller has unmounted or moved on while the first try was pending.
 * Copy this file as it is into any other component that needs a copy action.
 */
export async function copyText(text: string, cancelled?: () => boolean): Promise<boolean> {
	if (typeof navigator === 'undefined' || typeof document === 'undefined') return false;

	if (navigator.clipboard?.writeText) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			/* Permission denied or blocked by the frame: try the legacy path. */
		}
	}
	if (cancelled?.()) return false;
	return legacyCopy(text);
}

/** Copies through an off-screen textarea, then restores focus and the reader's selection. */
function legacyCopy(text: string): boolean {
	if (typeof document.execCommand !== 'function') return false;

	const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
	const selection = document.getSelection();
	const ranges = selection
		? Array.from({ length: selection.rangeCount }, (_, i) => selection.getRangeAt(i))
		: [];

	const area = document.createElement('textarea');
	area.value = text;
	area.setAttribute('readonly', '');
	area.setAttribute('aria-hidden', 'true');
	area.tabIndex = -1;
	Object.assign(area.style, {
		position: 'fixed',
		insetBlockStart: '0',
		insetInlineStart: '0',
		opacity: '0',
		pointerEvents: 'none'
	});
	document.body.append(area);
	area.select();

	let ok: boolean;
	try {
		ok = document.execCommand('copy');
	} catch {
		ok = false;
	}

	area.remove();
	active?.focus({ preventScroll: true });
	if (selection) {
		selection.removeAllRanges();
		for (const range of ranges) selection.addRange(range);
	}
	return ok;
}
