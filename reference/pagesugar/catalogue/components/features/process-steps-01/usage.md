# Process steps

A "How it works" section: numbered steps in an ordered list, with a one-pixel rule running from
each marker to the next. Two to five steps sit in a row from 1024 px; below that, and for one
step, six or more, or `orientation="vertical"`, the steps run down a rail, beside the
introduction on wide screens.

## Icons in the markers

Pass `numbering="icons"` and give each step an `icon` snippet holding a 16 px SVG drawn with
`currentColor`. A step without an icon shows its number, so a mixed list still reads in order.

```svelte
{#snippet calendar()}
	<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><!-- … --></svg>
{/snippet}

<ProcessSteps numbering="icons" steps={[{ title: 'Book online', icon: calendar }]} />
```

## Retoning for a dark band

```svelte
<div
	class="bg-zinc-950"
	style="--process-steps-ink:#fafafa; --process-steps-muted:#a1a1aa; --process-steps-subtle:#a1a1aa; --process-steps-hairline:rgb(255 255 255 / 0.16); --process-steps-accent:#fafafa; --process-steps-on-accent:#18181b;"
>
	<ProcessSteps {steps} title="How it works" />
</div>
```

## What it does not do

It is not a stepper. There is no current step, no progress and no navigation between steps;
the action is a plain link.
