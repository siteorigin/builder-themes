# What the Builder still needs

Foundation's components are Svelte 5 components (`docs/SVELTE.md`). SiteOrigin Builder already places, previews,
exports and theme-switches them: they load as code components, their parts take the styles a site owner sets through
`so_o`, and slots arrive as `slot_<name>` snippets. What a component can look like is no longer limited by the Builder:
anything Svelte and CSS can do, a component can do.

What is limited is **editing parity** with the managed components the theme used to be made of. These are open on
`siteorigin/builder`, under [#1071](https://github.com/siteorigin/builder/issues/1071):

| Issue | What a Svelte component can't do in the editor yet |
| --- | --- |
| [#1074](https://github.com/siteorigin/builder/issues/1074) | Have its text edited by clicking and typing on the canvas (today: in the inspector's fields) |
| [#1075](https://github.com/siteorigin/builder/issues/1075) | Have one list item's parts styled on their own (one card of several) |
| [#1073](https://github.com/siteorigin/builder/issues/1073) | Declare which prop each variant axis arrives in (today the generator guesses from the source text, and also passes the first axis as `variant`) |
| [#1077](https://github.com/siteorigin/builder/issues/1077) | Be checked for slot content a theme switch would drop |
| [#1076](https://github.com/siteorigin/builder/issues/1076) | Have the editor's part markers stripped from a published site (today only a project's own code components are) |
| [#1078](https://github.com/siteorigin/builder/issues/1078) | Be changed by the assistant (today it may edit only project-owned code) |
| [#1079](https://github.com/siteorigin/builder/issues/1079) | Be checked for `--so-*` tokens the theme doesn't define |
| [#1080](https://github.com/siteorigin/builder/issues/1080) | Be checked for a manifest that disagrees with its source |
| [#1072](https://github.com/siteorigin/builder/issues/1072) | Be described as the main kind of component in the spec |

Theme-level needs, open on their own:

- [#1006](https://github.com/siteorigin/builder/issues/1006): the built-in fonts ship no italic faces, so italics are
  synthesised. Don't set an italic in a component's CSS until it lands.
- [#1016](https://github.com/siteorigin/builder/issues/1016): the palette has no error colour, so a form marks a wrong
  field with a heavier edge and a mark in the text colour, never colour alone.

When something new turns up, check the Builder really can't do it, open an issue on `siteorigin/builder` under #1071,
and add it here.

## Things to know while those are open

- A placement passes a code component every declared property, resolved (links, images, and rich text as blocks when
  the property sets `"codeForm": "blocks"`), plus `variant_<axis>`, `so_o`, `so_id` and `class`.
- The editor's part-style classes weigh one class more than a component's own scoped rule, which is why every rule in a
  component weighs exactly one class (`docs/SVELTE.md`, "Styles").
- The theme hides content a component's state switches off (`so-state-off`) while scripts run. The generator used to
  emit that rule only for managed components, so it now lives in the theme's stylesheet.
