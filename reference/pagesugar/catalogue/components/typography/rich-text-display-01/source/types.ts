import type { Snippet } from 'svelte';

/** Inline formatting a text node can carry. Applied in this order, outermost first. */
export type RichMark = 'strong' | 'em' | 'code';

/** A run of plain text. Text is always rendered as text, never as HTML. */
export interface RichTextNode {
	type: 'text';
	text: string;
	marks?: RichMark[];
}

/**
 * A link around inline content. Only http, https, mailto and tel URLs, and relative paths and
 * fragments, become links; anything else (javascript:, data:) renders its text without one.
 */
export interface RichLinkNode {
	type: 'link';
	href: string;
	/** Link text. A link nested inside another keeps its text and loses its own anchor. */
	children: RichInline[];
	/** Open in a new tab. Adds target="_blank" and a visually hidden "(opens in new tab)". */
	newTab?: boolean;
}

export type RichInline = RichTextNode | RichLinkNode;

export interface RichParagraphNode {
	type: 'paragraph';
	children: RichInline[];
}

export interface RichHeadingNode {
	type: 'heading';
	/** Rank inside the content. 1 is treated as 2; the rendered element adds headingOffset. */
	level?: 1 | 2 | 3 | 4 | 5 | 6;
	children: RichInline[];
	/** Optional id for anchor links. Keep it unique on the page. */
	id?: string;
}

/** One list item: inline content, optionally followed by a nested list. */
export interface RichListItemNode {
	type: 'item';
	children: (RichInline | RichListNode)[];
}

export interface RichListNode {
	type: 'list';
	/** Numbered list (ol) instead of bullets (ul). */
	ordered?: boolean;
	/** First number of an ordered list. */
	start?: number;
	children: RichListItemNode[];
}

export interface RichQuoteNode {
	type: 'quote';
	/** Paragraphs, or inline content that is read as one paragraph. */
	children: (RichParagraphNode | RichInline)[];
	/** Who said it, shown under the quote. */
	attribution?: string;
	/** Source URL, set as the blockquote's cite attribute. */
	cite?: string;
}

export interface RichImageNode {
	type: 'image';
	src: string;
	/** Text alternative. Leave it out only with decorative: true. */
	alt?: string;
	/** Marks an image that adds nothing the text does not say; it renders with alt="". */
	decorative?: boolean;
	caption?: string;
	/** Intrinsic size in pixels. Supply both so the space is reserved before the image loads. */
	width?: number;
	height?: number;
}

export interface RichCodeNode {
	type: 'code';
	/** The code, rendered as text with whitespace kept. */
	text: string;
	/** Language name, for a label and for a renderer override that highlights. */
	language?: string;
	caption?: string;
}

export interface RichRuleNode {
	type: 'rule';
}

/** A top-level block. */
export type RichBlock =
	| RichParagraphNode
	| RichHeadingNode
	| RichListNode
	| RichQuoteNode
	| RichImageNode
	| RichCodeNode
	| RichRuleNode;

/** Any node the component renders. */
export type RichNode = RichBlock | RichInline | RichListItemNode;

export type RichNodeType = RichNode['type'];

/** What an override receives besides the node. */
export interface RichRenderContext {
	/**
	 * The default rendering of the node's children: the inline content of a paragraph, heading
	 * or link, the items of a list, the paragraphs of a quote. Empty for images, code and rules.
	 */
	children: Snippet;
	/** For headings: the element level after headingOffset, 2 to 6. */
	level?: 2 | 3 | 4 | 5 | 6;
	/** For links: the href after the safety check, or undefined when it was refused. */
	href?: string;
}

/** Override snippets, one per node type. Each replaces the default output for that type. */
export type RichRenderers = {
	[K in RichNodeType]?: Snippet<[Extract<RichNode, { type: K }>, RichRenderContext]>;
};

export type RichDensity = 'spacious' | 'compact';
