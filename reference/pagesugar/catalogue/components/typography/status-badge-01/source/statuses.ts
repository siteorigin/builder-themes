/** The five tones a status can take. Each one has its own colour token and default shape. */
export type StatusTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

/**
 * The indicator drawn before the label. Every name is a different silhouette, so two statuses
 * never differ by colour alone: a filled disc with a check, a clock ring, a triangle, a
 * rounded square with a cross, and a hollow ring.
 */
export type StatusIcon = 'dot' | 'check' | 'clock' | 'alert' | 'cross';

/** How one status key renders. */
export interface StatusDefinition {
	/** The visible label, such as "Operational". */
	label: string;
	/** Colour role. */
	tone: StatusTone;
	/** Indicator shape. Omitted, the tone's default shape from TONE_ICONS is used. */
	icon?: StatusIcon;
}

/** A map from the status keys in your data to how each one renders. */
export type StatusMap = Record<string, StatusDefinition>;

/** The default shape for each tone. No two tones share one. */
export const TONE_ICONS: Record<StatusTone, StatusIcon> = {
	neutral: 'dot',
	info: 'clock',
	success: 'check',
	warning: 'alert',
	danger: 'cross'
};

/**
 * Keys that cover a status page and a simple job or order lifecycle. Passing `statuses`
 * replaces this map rather than merging with it; spread it in to extend it:
 * `{ ...DEFAULT_STATUSES, refunded: { label: 'Refunded', tone: 'neutral' } }`.
 */
export const DEFAULT_STATUSES: StatusMap = {
	operational: { label: 'Operational', tone: 'success' },
	degraded: { label: 'Degraded', tone: 'warning' },
	outage: { label: 'Outage', tone: 'danger' },
	maintenance: { label: 'Maintenance', tone: 'info' },
	pending: { label: 'Pending', tone: 'info' },
	active: { label: 'Active', tone: 'success' },
	complete: { label: 'Complete', tone: 'success' },
	failed: { label: 'Failed', tone: 'danger' },
	cancelled: { label: 'Cancelled', tone: 'neutral' },
	draft: { label: 'Draft', tone: 'neutral' }
};
