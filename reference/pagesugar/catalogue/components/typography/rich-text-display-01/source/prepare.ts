import type {
	RichBlock,
	RichDensity,
	RichImageNode,
	RichInline,
	RichListItemNode,
	RichListNode,
	RichMark,
	RichParagraphNode,
	RichRenderers
} from './types';

/** Settings every part reads, shared through context so nested parts need no prop drilling. */
export interface RichTextSettings {
	readonly renderers: RichRenderers;
	readonly headingOffset: number;
	readonly linkRel: string;
	readonly density: RichDensity;
}

export const SETTINGS = Symbol('rich-text-display');

/** The content after checking, plus what was dropped on the way. */
export interface PreparedContent {
	blocks: RichBlock[];
	/** Nodes of an unsupported type, or missing a field they need. They render nothing. */
	unknown: unknown[];
	/** Images with no alt that are not marked decorative. */
	missingAlt: RichImageNode[];
}

const MARKS = new Set<RichMark>(['strong', 'em', 'code']);
const SAFE_PROTOCOL = /^(?:https?|mailto|tel):/i;
const ANY_PROTOCOL = /^[a-z][a-z\d+.-]*:/i;

type Loose = Record<string, unknown>;

const isObject = (value: unknown): value is Loose =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

/**
 * The href to render, or undefined when it is not safe to link. Relative paths, fragments and
 * queries pass; absolute URLs pass only as http, https, mailto or tel. The value is first
 * cleaned the way a browser's URL parser cleans it (tabs and newlines removed anywhere, control
 * characters and spaces trimmed from the ends), and that cleaned value is both what is checked
 * and what is returned, so "java\tscript:" is caught and nothing checked differs from what is
 * rendered.
 */
export function safeHref(value: unknown): string | undefined {
	if (typeof value !== 'string') return undefined;
	const href = value
		.replace(/[\t\n\r]/g, '')
		// eslint-disable-next-line no-control-regex
		.replace(/^[\u0000- ]+|[\u0000- ]+$/g, '');
	if (!href) return undefined;
	if (!ANY_PROTOCOL.test(href)) return href;
	return SAFE_PROTOCOL.test(href) ? href : undefined;
}

/** An absolute http(s) URL or a protocol-relative one: it leaves the site. */
export const isExternal = (href: string): boolean => /^(?:https?:)?\/\//i.test(href);

/** Image sources follow the same rule without mailto and tel. */
const safeSrc = (value: unknown): string | undefined => {
	const src = safeHref(value);
	return src && !/^(?:mailto|tel):/i.test(src) ? src : undefined;
};

/**
 * The element level for a heading: its rank (1 counts as 2) plus the offset, kept between h2
 * and h6 so content never emits a second h1 or an invalid h7.
 */
export function headingElementLevel(level: unknown, offset: number): 2 | 3 | 4 | 5 | 6 {
	const rank = typeof level === 'number' && Number.isFinite(level) ? Math.trunc(level) : 2;
	const shift = Number.isFinite(offset) ? Math.trunc(offset) : 0;
	return Math.min(6, Math.max(2, Math.max(2, rank) + shift)) as 2 | 3 | 4 | 5 | 6;
}

/** The visual rank of a heading, from its rank in the content and not from the offset. */
export function headingRank(level: unknown): 2 | 3 | 4 {
	const rank = typeof level === 'number' && Number.isFinite(level) ? Math.trunc(level) : 2;
	return Math.min(4, Math.max(2, rank)) as 2 | 3 | 4;
}

/**
 * Check a content tree and return only what can be rendered. Unknown or malformed nodes are
 * collected instead of rendered; empty paragraphs and lists are dropped quietly. Nothing here
 * has side effects, so the result can be derived and reported separately.
 */
export function prepare(content: unknown): PreparedContent {
	const unknown: unknown[] = [];
	const missingAlt: RichImageNode[] = [];

	/** Inline content. Inside a link, a nested link keeps its text and loses its anchor. */
	function inline(nodes: unknown, inLink = false): RichInline[] {
		const out: RichInline[] = [];
		for (const node of list(nodes)) {
			if (isObject(node) && node.type === 'text' && typeof node.text === 'string') {
				if (!node.text) continue;
				const marks = list(node.marks).filter((m): m is RichMark => MARKS.has(m as RichMark));
				out.push({ ...node, type: 'text', text: node.text, marks: [...new Set(marks)] });
			} else if (
				isObject(node) &&
				node.type === 'link' &&
				typeof node.href === 'string' &&
				(node.children === undefined || Array.isArray(node.children))
			) {
				const children = inline(node.children, true);
				if (inLink) {
					out.push(...children);
					continue;
				}
				out.push({
					...node,
					type: 'link',
					href: node.href,
					newTab: node.newTab === true,
					children: children.length ? children : [{ type: 'text', text: node.href }]
				});
			} else {
				unknown.push(node);
			}
		}
		return out;
	}

	/** A container whose children field is missing or not an array is malformed: report it. */
	function malformed(node: Loose): boolean {
		if (Array.isArray(node.children)) return false;
		unknown.push(node);
		return true;
	}

	function paragraph(node: Loose): RichParagraphNode | undefined {
		if (malformed(node)) return undefined;
		const children = inline(node.children);
		return children.length ? { ...node, type: 'paragraph', children } : undefined;
	}

	function listNode(node: Loose): RichListNode | undefined {
		if (malformed(node)) return undefined;
		const items: RichListItemNode[] = [];
		for (const item of list(node.children)) {
			if (!isObject(item) || item.type !== 'item' || !Array.isArray(item.children)) {
				unknown.push(item);
				continue;
			}
			const children: RichListItemNode['children'] = [];
			for (const child of list(item.children)) {
				if (isObject(child) && child.type === 'list') {
					const nested = listNode(child);
					if (nested) children.push(nested);
				} else {
					children.push(...inline([child]));
				}
			}
			if (children.length) items.push({ ...item, type: 'item', children });
		}
		if (!items.length) return undefined;
		const start = typeof node.start === 'number' && Number.isInteger(node.start) ? node.start : 1;
		return { ...node, type: 'list', ordered: node.ordered === true, start, children: items };
	}

	function block(node: unknown): RichBlock | undefined {
		if (!isObject(node)) {
			unknown.push(node);
			return undefined;
		}
		switch (node.type) {
			case 'paragraph':
				return paragraph(node);
			case 'heading': {
				if (malformed(node)) return undefined;
				const children = inline(node.children);
				return children.length ? ({ ...node, type: 'heading', children } as RichBlock) : undefined;
			}
			case 'list':
				return listNode(node);
			case 'quote': {
				if (malformed(node)) return undefined;
				// A run of inline nodes reads as one paragraph, so a quote can be a single string.
				const children: RichParagraphNode[] = [];
				let run: unknown[] = [];
				const flush = () => {
					if (run.length) {
						const p = paragraph({ type: 'paragraph', children: run });
						if (p) children.push(p);
					}
					run = [];
				};
				for (const child of list(node.children)) {
					if (isObject(child) && child.type === 'paragraph') {
						flush();
						const p = paragraph(child);
						if (p) children.push(p);
					} else run.push(child);
				}
				flush();
				if (!children.length) return undefined;
				return {
					...node,
					type: 'quote',
					children,
					attribution: typeof node.attribution === 'string' ? node.attribution : undefined,
					cite: safeHref(node.cite)
				};
			}
			case 'image': {
				const src = safeSrc(node.src);
				if (!src) break;
				const size = (v: unknown) =>
					typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.round(v) : undefined;
				const image: RichImageNode = {
					...node,
					type: 'image',
					src,
					alt: typeof node.alt === 'string' ? node.alt : undefined,
					decorative: node.decorative === true,
					caption: typeof node.caption === 'string' && node.caption ? node.caption : undefined,
					width: size(node.width),
					height: size(node.height)
				};
				if (!image.decorative && !image.alt?.trim()) missingAlt.push(image);
				return image;
			}
			case 'code':
				if (typeof node.text !== 'string') break;
				return {
					...node,
					type: 'code',
					text: node.text.replace(/\n+$/, ''),
					language: typeof node.language === 'string' && node.language ? node.language : undefined,
					caption: typeof node.caption === 'string' && node.caption ? node.caption : undefined
				};
			case 'rule':
				return { ...node, type: 'rule' };
		}
		unknown.push(node);
		return undefined;
	}

	const blocks: RichBlock[] = [];
	for (const node of list(content)) {
		const checked = block(node);
		if (checked) blocks.push(checked);
	}
	return { blocks, unknown, missingAlt };
}
