/**
 * Splits a link label so its last word can be held on one line with the arrow after it. A last
 * word longer than 24 characters is left free to wrap, so a long unbroken token never overflows.
 */
export function splitLabel(label: string): { head: string; tail: string; grouped: boolean } {
	const cut = label.lastIndexOf(' ');
	const tail = label.slice(cut + 1);
	return { head: label.slice(0, cut + 1), tail, grouped: tail.length <= 24 };
}
