## Adding the files

Install the declared Bits UI dependency and copy both files into `src/lib/components/content-tabs-01/`, keeping these relative paths:

```text
ContentTabs.svelte
types.ts
```

Import `ContentTab` from `types.ts` when you build the tabs array outside the markup.

### Panels

Each tab's `content` is a snippet, and it can hold anything: text, a form, a table, an image. Every panel is rendered on the server and in the browser, and all of them share one grid cell, so the component is as tall as its tallest panel and switching tabs never moves what is below it. Only the selected panel is visible or reachable; the others are hidden from assistive technology.

A panel whose first content is text gets `tabindex="0"`, so a keyboard user can Tab from the tab list into it and scroll it. A panel that opens with a link, button or field is left out of the Tab order, and that control takes focus instead. One that opens with text keeps its own stop even when controls follow.

Tabs switch views of related content on one page. For route changes, use links (the `primary-nav-01` component), not tabs.

### Selection

`value` is the selected id. When it is missing or names a disabled or unknown tab, the first enabled tab is shown and a bound `value` is corrected to match. That correction does not call `onValueChange`, which only reports choices the visitor made.

`activationMode="manual"` keeps the panel in place while the arrow keys move focus; Enter, Space or a click selects. Use it when drawing a panel is expensive, such as a chart.

### Orientation

`orientation="vertical"` sets the tabs in a 13rem rail beside the panel. In a container narrower than 42rem the rail becomes a row above the panel that scrolls sideways, and the arrow keys switch from Up and Down to Left and Right with it. The component measures its own container, not the viewport, so it behaves the same in a sidebar or a full-width page.

### Badges and icons

`badge` is short visible text after the label. On the selected tab it takes the accent. Add `badgeLabel` so a screen reader hears "Activity, 12 updates" rather than "Activity 12". `icon` is a 16 px snippet before the label; draw it with `currentColor`.

### Retoning

Set the `--content-tabs-*` variables on the component or any ancestor. The sidecar's customisation guide has a worked retone for a cream page. Dark values apply under a `.dark` ancestor.
