# Products and portfolios

[Research index](README.md) · [Creating a theme](../CREATION.md) · [Art direction](../IMAGES.md)

A visitor might be trying to buy a garment, understand software, judge a studio or select a print. Decide
whether the picture is evidence, a way to choose, or the thing on offer. That determines what can be cropped,
which information must remain live and what to offer if the asset is gone. The pairs show Home at 1280 and 360 px.

## Barrow

**Let the shopper judge the product.** In Alder Thread the scarf gives a horizontal photograph its direction.
The phone keeps the wearer, moves the action under the picture and gets straight to a comparison of fabrics.

![Alder Thread. A red scarf crosses a dark campaign image. A phone gives the headline a separate band above a comparison of garments.](images/barrow.webp)

- The first four shops had shared a product page. The redesign changed the buying information and
  arrangement by trade ([`e51181cb0`](https://github.com/siteorigin/builder-themes/commit/e51181cb07e09365f987eae09ecb3d4c48f1f0d3)). [Product details](../../themes/barrow/components/shop.product-details/)
  and [the clothing kit](../../themes/barrow/kits/alder-thread.ts) show how the merchant can choose an
  arrangement. Read the empty search, cart and sold-out changes together ([`b30648813`](https://github.com/siteorigin/builder-themes/commit/b30648813e5a390a593e63e6ed4360af3d6c5f62)).
- For furniture, two different questions deserve two different pictures. “Which pieces are in this room?”
  led to a [numbered key](../../themes/barrow/components/shop.lookbook/ShopLookbook.svelte)
  used in [rooms](../../themes/barrow/kits/form-and-grain.ts) and patterns ([`0d0a2e085`](https://github.com/siteorigin/builder-themes/commit/0d0a2e0856c815e62eb6a11f86866a42b87440ca), [`6e3a93fad`](https://github.com/siteorigin/builder-themes/commit/6e3a93fada057e1133d11578635ce5d9ec476df8)).
  “How large are they relative to each other?” led to [cutouts at a common scale](../../themes/barrow/components/shop.lineup/)
  and a keyboard-accessible measurement list ([`88f781a06`](https://github.com/siteorigin/builder-themes/commit/88f781a06b94438e31121da149e824a4a4395fa5), [`952166fc8`](https://github.com/siteorigin/builder-themes/commit/952166fc8df2a1d36b4f7b88cdcaa705e8586ccc)).
- In the [coffee shop](../../themes/barrow/kits/ember-parcel.ts), the guide gained a working recipe scale
  ([`8fb7a2a2b`](https://github.com/siteorigin/builder-themes/commit/8fb7a2a2b41d2fe7de28353a1f67a23b3dc1b5c9), [`7fba12be3`](https://github.com/siteorigin/builder-themes/commit/7fba12be37f3b1e751a232b406e089f185f21a52)). A selling point can be a tool someone would keep using after purchase.

**Try it.** Open the same kit without a store and with sample stock (`audit` with and without
`--shop-samples`). Then check what happens when a product disappears, an option sells out or a price wraps.
A [sample handle](../../themes/barrow/components/shop.lookbook/ShopLookbook.svelte) is for the sample
catalogue. An unavailable live choice must never silently turn into the example item.

## Stator

**Show the action that explains the software.** Taskline moves a single task between columns. On the phone,
the middle of the board and the moving task remain legible even though the outer columns fall away.

![Taskline. One blue task crosses a board from This week to In review. The phone concentrates on those two columns.](images/stator.webp)

- Five unrelated product screens used different projects, chrome and scales. Small type failed in cards.
  The [screen renderer](../../themes/stator/media/screens/render.ts) draws one fictional workspace at
  several distances ([`a8f782f4f`](https://github.com/siteorigin/builder-themes/commit/a8f782f4fbe992e4cb8efc3ca0cf21fb7e0d4af8)). The later board runs across the window ([`4e749a422`](https://github.com/siteorigin/builder-themes/commit/4e749a422097b46f766e204f93c6da3a95d1056c)).
  [The kit](../../themes/stator/kits/saas-product.ts) gives the phone its own asset.
- The developer tool went the other way. Its terminal output became selectable text drawn from
  [one example project](../../themes/stator/kits/branchkit-samples.ts) ([`e57eb416e`](https://github.com/siteorigin/builder-themes/commit/e57eb416eabb121bddc7e46f7ddb5ca1000b343b)).
  A guide's code still overflowed because the generated entry styles came later ([`17c0cff0f`](https://github.com/siteorigin/builder-themes/commit/17c0cff0fd27b07561e243b59635da2ec9aecb7a)).
  Check the final site as well as the isolated block.
- A [command reference](../../themes/stator/components/docs.reference/) supports comparison and copying
  ([`6fea38549`](https://github.com/siteorigin/builder-themes/commit/6fea38549d9c1db2cf8f28a2d7fc54dc7d93ad3b)). A [local draft](../../themes/stator/components/demo.revision/) lets readers review
  suggestions ([`91d15bd4f`](https://github.com/siteorigin/builder-themes/commit/91d15bd4ffc32d6a1afd56ab149d5395b9ee8301)). These are different promises from a picture of a product.

**Try it.** Trace the same task, dates and names through the wide screen and close-ups. Read the phone
asset at its rendered size. Select and copy a command with the keyboard. Keep essential instructions in
live copy. Label a local example as such and verify that resetting it does what the label promises.

## Rondo

**Take a mark from sketch to use.** The stair of marks ends with the same letter on a paper bag. The
layout shows how this studio works before the reader opens a case study.

![Form and Signal. Four marks climb towards a bag carrying the last mark. The phone keeps the stepped baseline.](images/rondo.webp)

- The same fictional client had to look like the same client on every object. Kettle & Fold and Tern & Co.
  each got one mark across pictures, captions, alt text and cases ([`a82f3c196`](https://github.com/siteorigin/builder-themes/commit/a82f3c196969c2f9c3c338b7af4c72a2d1e7dd76)). The
  [case studies](../../themes/rondo/collections/branding-agency.ts) use size to show how a mark travels
  ([`2d794a6cd`](https://github.com/siteorigin/builder-themes/commit/2d794a6cd07b2215bfdae356ed86a43669abec5b)). The [opening](../../themes/rondo/components/hero.marks/) had to hold together with
  one to five linked pictures ([`e2f9d739a`](https://github.com/siteorigin/builder-themes/commit/e2f9d739a8caa5924327cf8f38d2e4f708d36185)).
- A [comparison](../../themes/rondo/components/media.compare/) puts two aligned versions under one
  keyboard and touch control ([`5275c2f93`](https://github.com/siteorigin/builder-themes/commit/5275c2f933b69b7e9c2bfbe54b9df63e6edb95c9)). The [colour strip](../../themes/rondo/components/portfolio.palette/)
  makes hex and RGB references selectable ([`5d03677c7`](https://github.com/siteorigin/builder-themes/commit/5d03677c70e71872d9084d2085d583713c07f1ef)). The
  [identity guide](../../themes/rondo/kits/branding-agency.ts), a layout and a pattern now give those
  controls a purpose ([`8a4ce4070`](https://github.com/siteorigin/builder-themes/commit/8a4ce407045e68c0e956cd6722b33f83762638df)).
- The same attention belongs on ordinary controls. [Tabs](../../themes/rondo/components/tabs.showcase/TabsShowcase.svelte)
  needed focus and panel semantics to change together ([`90969be43`](https://github.com/siteorigin/builder-themes/commit/90969be43ce3c3d37ffe00cbaaf7ab4173ea1aca)).

**Try it.** Remove the middle and final marks, swap two items and follow the remaining links. For a reveal,
line up a fixed point on both originals. At each extreme the subject should hold position. Check that
keyboard input changes the visible result, the announced state and the correct panel together.

## Mullion

**Decide what must stay whole.** Three faces fill the photographer's opening. The title takes a corner of
the ground on desktop. On a phone the title steps beneath the picture, keeping the three faces together.
A print for sale has a different requirement. It must show its edges.

![Mira Field. Three swimmers fill a photograph around a cut-out title panel. On a phone the caption and title follow the picture.](images/mullion.webp)

- A panorama filling a square needed much more source width than the width of the slot suggested
  ([`74a47ffc6`](https://github.com/siteorigin/builder-themes/commit/74a47ffc6c10275b2708c5ef881d22f77a0184ce)). For a work opening at full size, a small derivative could be worse than using the
  original ([`7907222b9`](https://github.com/siteorigin/builder-themes/commit/7907222b9395ffe8535c3ade1983cef341081924)). Inspect [Gallery](../../themes/mullion/components/media.gallery/) and the
  [art direction guide](../IMAGES.md#choose-the-crop). Check the actual file the browser chose.
- [Finishes](../../themes/mullion/components/media.finishes/) holds the material names when photos are
  missing ([`e0597cefe`](https://github.com/siteorigin/builder-themes/commit/e0597cefe8334c8d677f23bf847305ff71e6cd5e)). [Editions](../../themes/mullion/components/pricing.editions/) compares whole
  prints at one scale with numbered phone captions ([`95737bbe2`](https://github.com/siteorigin/builder-themes/commit/95737bbe256df74fcb8ae4969df2186487e0e062)). The
  [artist kit](../../themes/mullion/kits/artist.ts) keeps prices connected to the work archive
  ([`2856d762c`](https://github.com/siteorigin/builder-themes/commit/2856d762cea204522f4c5658186a28d840fdcdd7)).
- On the [proof sheet](../../themes/mullion/components/media.proofs/MediaProofs.svelte) opening a frame
  and selecting one are distinct actions. A visitor can copy the marked references in frame order, even
  after choosing them out of sequence ([`61ec015ee`](https://github.com/siteorigin/builder-themes/commit/61ec015ee125ae6f2175d72592b2ac1f94d1c909)). Selection stays on the page.

**Try it.** Put a square, an extremely wide landscape and a tall portrait side by side. Test full view,
a missing frame, an empty selection and a long translated credit. Read alt text without the caption,
then the caption without the alt text. The [fixture corrections](https://github.com/siteorigin/builder-themes/commit/737f020fedcb356307115a09b62c91047688fa8c)
give a useful distinction between an image description and its editorial context.
