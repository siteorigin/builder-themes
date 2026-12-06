## Adding the complete file set

Install the declared Bits UI dependency and copy all three files into `src/lib/components/feature-tabs-01/`, keeping these relative paths:

```text
FeatureTabs.svelte
parts/FeaturePanel.svelte
types.ts
```

Copying the entry component alone is not enough. The quick-start example shows how to import `FeatureTab`, give a tab media and bind the selected value.

### Media

Each feature can carry a `media` snippet. It renders in the panel's wider column inside a raised hairline frame: 16px outer corners, 8px of padding and 8px inner corners, with the section's one shadow. Anything works inside it: a screenshot with `width`, `height` and `alt`, a muted looping video, or a product surface drawn in markup. The frame clips its content, so a full-bleed image needs only `class="block h-auto w-full"`.

A feature without media shows its points in that column instead. A feature with both shows the points under its description.

### Selection

`value` is the selected feature. If it is missing, or names no feature (a typo, or the selected feature was removed from the list), the first feature is shown and a bound `value` is corrected to match. That correction does not call `onValueChange`, which only reports choices the visitor made. With an empty list the section renders its introduction and nothing else.

### Retoning

Set the `--feature-tabs-*` variables on the section or any ancestor. The customisation guide in the sidecar has a full dark-page retone.

### Extending a panel

For richer panel content, edit `parts/FeaturePanel.svelte` and extend `FeatureTab` in `types.ts` together. Keep each tab value unique and check that headings fit the surrounding page. For manual activation, add `activationMode="manual"` to `Tabs.Root`; verify keyboard behaviour after the change.
