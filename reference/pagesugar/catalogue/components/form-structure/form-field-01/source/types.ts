/** Attributes the field hands to its control snippet. Spread them onto the input, select or textarea. */
export interface FormFieldControlAttributes {
	/** The control's id; the label's `for` points at it. */
	id: string;
	/** Hint, then error, then the character limit, listing only the parts that render. */
	'aria-describedby': string | undefined;
	/** Present only while there is an error. */
	'aria-invalid': 'true' | undefined;
	/** Native required, from the field's `required` prop. */
	required: boolean;
	/** The field's control styling. Leave it off to style the control yourself. */
	class: string;
}

/** Characters typed so far and the limit, for the count under a textarea. */
export interface FormFieldCount {
	value: number;
	max: number;
}

/** The count's wording, so it can be translated. Each receives a whole number of characters. */
export interface FormFieldCountMessages {
	/** Read to assistive technology with the control, e.g. "You can enter up to 280 characters". */
	limit: (max: number) => string;
	/** Shown under the limit, e.g. "You have 68 characters remaining". */
	remaining: (remaining: number) => string;
	/** Shown over the limit, e.g. "You have 12 characters too many". */
	over: (over: number) => string;
}

export type FormFieldSize = 'default' | 'compact';
