## Using the burst

Copy `CelebrationBurst.svelte` into `src/lib/components/celebration-burst-01/`. Wrap the control that completes the action, keep a counter in state, and add one to it after your request succeeds. Each change to `trigger` plays one burst; the value the component mounts with never does.

### Pair it with a confirmation

The burst is decoration for a success that is already on screen. The canvas is `aria-hidden`, nothing is announced, and when the visitor has asked for reduced motion the trigger is ignored outright. So the sequence is always: the server confirms, your success state or status message appears (a polite live region, or a component covering the success-state pattern), and then `trigger` changes. Never fire it optimistically, and never let it be the only sign that something worked.

### Origin and scope

`origin="element"` (the default) starts the burst at the top of the first element inside the wrapper, so confetti rises out of the button rather than through it. `origin="center"` starts from the middle of the scope. `{ x, y }` are fractions of the scope's width and height, which is the way to aim at a number or a headline.

`scope="viewport"` appends a fixed canvas to `document.body`, which keeps it clear of any ancestor with a transform. `scope="container"` makes the wrapper a positioned block and draws inside it, following the first child's `border-radius` so pieces stay inside a rounded card; wrap the card itself, not its contents.

### Rapid triggers

Triggers that land while a burst is playing join it: one canvas, one burst, removed at the end of the first one's `duration`. A double-submitted form or an effect that runs twice therefore produces one celebration, not two.

### Colours

The pieces cycle through `--celebration-burst-1` to `--celebration-burst-4`, read from the wrapper at the moment the burst starts, so set them on any ancestor. The `colors` prop replaces the tokens for one instance. Four steps of one hue reads as a brand; four unrelated hues reads as a party. Pick deliberately.

### Cleanup

The canvas is removed when the burst ends, when a hidden tab's timer fires, or when the component is destroyed, and the animation frame and timer go with it.
