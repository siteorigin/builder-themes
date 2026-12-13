# Service businesses

[Research index](README.md) · [Creating a theme](../CREATION.md) · [Art direction](../IMAGES.md)

What do I get, who will I deal with, and what happens when I ask? Each of these themes makes a different
one of those questions visible first. The pairs show the same Home at 1280 and 360 px. Follow a commit link
to see an intermediate decision, then the file link to see what survived.

## Foundation

**Demonstrate the promise at two scales.** Business lets someone try a room before building it. Take the hand
and the cut edges out of the shot and the kitchen could be a finished interior. The smaller screen needs *more*
of the model in view, even at the cost of showing less detail in the stools.

![Millbrook Interiors. A hand positions a stool inside a card model. On the phone the walls of the model remain visible and the action takes its own line.](images/foundation.webp)

- Early work established a way to rewrite a component without changing its appearance. The FAQ moved to
  hand-written Svelte with simple selectors so the editor could override them ([`fbd348490`](https://github.com/siteorigin/builder-themes/commit/fbd34849099b39f0d1fac232d37fdb9e220de316)). That's still a
  useful way to separate a contract problem from a design problem.
- The three sites acquired separate openings and inner pages ([`14b778e6f`](https://github.com/siteorigin/builder-themes/commit/14b778e6f09a2537283056df5a05308de7f98058)). The Business phone crop was
  then changed to show where the model ends ([`bf4749f63`](https://github.com/siteorigin/builder-themes/commit/bf4749f63fa883a2432cc29ca16535904eec1240)). Later work made the composition adjustable in
  the inspector ([`23a29ea6a`](https://github.com/siteorigin/builder-themes/commit/23a29ea6a474dd74e6a0df6c4bce60eada90b81e)) and turned panorama, framing and reading order into
  [reusable hero choices](../../themes/foundation/components/hero.split/component.json) ([`d6448e29c`](https://github.com/siteorigin/builder-themes/commit/d6448e29c0398ed7f1b940ac25e2be3de8f32c99)).
  The focal point still belongs to [this photograph in Business](../../themes/foundation/kits/business.ts).
- Follow **One room** from the price list. The two table positions explain the service.
  [Studio](../../themes/foundation/kits/studio.ts) compares hours of daylight instead.
  [Journal](../../themes/foundation/kits/journal.ts) uses a drawing and a second thought. These are three
  ways to tell a story with the same materials.

**Try it.** Put a portrait into the panorama, lengthen the title and change the order in the editor.
Check the empty version too. A crop that is right only for the model belongs on its placement.
A framing option a second site can use belongs in the component.

## Bramwell

**Make the problem visible.** “Operations advice” becomes a queue of people waiting for one person to
approve a quote. The next view of the same door shows the effect of changing that process.

![Northline Advisory. A queue reaches a yellow door marked Owner. A narrow screen shows the consequence in the next panel.](images/bramwell.webp)

- Seven firms initially shared an evidence column and a family of openings ([`c7f93d88a`](https://github.com/siteorigin/builder-themes/commit/c7f93d88a013dcc0b04ea6f8a804f423d6eba49b)).
  The consultant's bottleneck was first drawn as lines stopping at an Owner block ([`f817e669c`](https://github.com/siteorigin/builder-themes/commit/f817e669cbe2b7c4347d94bd7695d26e640cd6fe)).
  The later photographs carry the painted wall up behind the heading ([`cc77f5b25`](https://github.com/siteorigin/builder-themes/commit/cc77f5b252b041890a908f520f8f4902193e46d2)).
  The [kit](../../themes/bramwell/kits/consultant.ts) names the wall, heading, action and door lettering as
  separate elements. The words remain editable. A recognisable incident earns that special construction.
- Without the wall, the writing still needs a ground. Losing the photograph also has to give its space back
  to the text ([`137f5438e`](https://github.com/siteorigin/builder-themes/commit/137f5438e169b8b008ebce3e3739d1a1d9c9fa88), [`56ec242ea`](https://github.com/siteorigin/builder-themes/commit/56ec242ea8a983467c461985bf57e52a6ec57dd1)). These are two different failures. Check both colour and geometry.
- Compare the [engineering enquiry](../../themes/bramwell/kits/engineering.ts). The useful evidence there is
  a drawing, technical notes and a checklist for getting a quote ([`a7b7f8359`](https://github.com/siteorigin/builder-themes/commit/a7b7f8359211af95124891d03aec2993e609b65b)). A picture of the consultant's
  queue would explain nothing about that job.

**Try it.** Name one incident the prospect would recognise. Sketch the before and after using the same
viewpoint. Cover both images and see whether the live heading, explanation and route still make sense.
If the incident belongs to just one page, try kit elements before adding an option to every hero.

## Tenure

**Give the visitor a way to check the claim.** The planner's opening uses pairs of shoes as stages along a
path. The links do the work of naming the decisions. On a phone the path and the list separate so the labels
have room to wrap.

![Harrow and Lane Planning. Shoes on a rising stone path sit beside four decisions on desktop and above the list on a phone.](images/tenure.webp)

- The [path](../../themes/tenure/components/hero.routes/HeroRoutes.svelte) and the broker's
  [year of cover](../../themes/tenure/components/hero.year/) came from two different ways to explain time
  ([`faf9df649`](https://github.com/siteorigin/builder-themes/commit/faf9df649307427e5cf6229314493808575290b5)). Longer route labels exposed collisions on the path ([`4656ab29e`](https://github.com/siteorigin/builder-themes/commit/4656ab29e4b110b5668e9a24cde0b600b0c01771)). On a claims page the
  direct call came *before* the steps on a phone ([`a26358dc2`](https://github.com/siteorigin/builder-themes/commit/a26358dc2f45130c0cf6ee61face81527a0c2ae6)). Choose order by urgency.
- The fees work started with a schedule, an example bill and exclusions ([`0cdb00679`](https://github.com/siteorigin/builder-themes/commit/0cdb00679bef0f8e52450ef47c94cee31bfb6d1b)). It led to an
  [itemised statement](../../themes/tenure/components/pricing.statement/PricingStatement.svelte) with its
  own fields for the amounts, qualifications and total ([`add0ab984`](https://github.com/siteorigin/builder-themes/commit/add0ab9841202f42f1324a1be9f9a30a20b7a836)). The
  [planner](../../themes/tenure/kits/planner.ts) and [estate practice](../../themes/tenure/kits/estate-practice.ts)
  used it to name the charge and recipient ([`d139c0ce7`](https://github.com/siteorigin/builder-themes/commit/d139c0ce7008e6b9532248d9a5a3ae8b2dafabe0)).

**Try it.** Change one charge and reconcile the example, total, units and exclusions by hand. This component
displays authored amounts. It cannot certify the arithmetic. Read the statement in print, then ask someone to
locate the fee and the person they can contact without using the opening picture.

## Solway

**Pair a specific reassurance with the practical facts.** Willow Counselling opens between two faces.
On a phone the silhouettes move above the words, leaving a solid ground for the introduction, portrait,
session length, fee and first call.

![Willow Counselling. A sentence between two profiles leads to a portrait and a request for a first call. On the phone the profiles sit above the words.](images/solway.webp)

- The first common solution was a visit card joining facts and an appointment action to a picture
  ([`296d5a92a`](https://github.com/siteorigin/builder-themes/commit/296d5a92a58287148e45dfb5bcf79b1081ef78a8)). Four practices then gained openings based on something only that practice would say
  ([`66fbdf6de`](https://github.com/siteorigin/builder-themes/commit/66fbdf6de4945fd30a3fe383a05b781f92fb7eab)). The next correction restored the counsellor's portrait and the dental practice's access
  information ([`afd51dd6d`](https://github.com/siteorigin/builder-themes/commit/afd51dd6d58d63b72aba16faefcdd50a2104e9cb)). Inspect [the introduction](../../themes/solway/components/hero.between/)
  beside [the dental opening](../../themes/solway/components/hero.hand/).
- The team brought a way to ask onto the first phone screen of the booking pages ([`c3e69c7ad`](https://github.com/siteorigin/builder-themes/commit/c3e69c7ad5637dd187906faff1cb4c5c1a487e89)).
  [The first call](../../themes/solway/kits/therapist.ts) can be explored or requested. The site never
  implies a confirmed appointment.
- The [salon menu](../../themes/solway/kits/salon-data.ts) supplies prices and appointment lengths
  ([`c9a9f793c`](https://github.com/siteorigin/builder-themes/commit/c9a9f793cd180848cef277319f9a673fd319021c)). Contact details and the enquiry route were reconciled across indexes and kits
  ([`6e66e7495`](https://github.com/siteorigin/builder-themes/commit/6e66e7495ccd701787b0d37d4796a34e6a6c2633)). Even the coloured ground needed a fallback on another site's palette ([`50be50783`](https://github.com/siteorigin/builder-themes/commit/50be50783817bab218150ae3de22e54482885dac)).

**Try it.** Hide the portrait, change a price, reorder two services and remove the first team member. Check
the opening, directory, individual entries and form choices. Separate what a shared authoring helper keeps
consistent at creation from what a connected list will still update in a project.

## Purlin

**Make the graphic carry navigation.** On the plumber's site a pipe turns under the heading and feeds four
services. On the phone it turns again and feeds a list. The call action keeps its prominence in both.

![Harbour Plumbing. A yellow pipe branches to four service links. On a phone it runs down the left of the same links.](images/purlin.webp)

- The [request page](../../themes/purlin/kits/request-page.ts) started with a direct call, a short form and
  what happens next ([`f9a65a19b`](https://github.com/siteorigin/builder-themes/commit/f9a65a19bf89791a19f47eb6e9c41e148ae55f02)). The phone pipe later placed service choices ahead of the photograph
  ([`998a093be`](https://github.com/siteorigin/builder-themes/commit/998a093be4b9205542398659f6bbffa58f9d4f72)). The [Harbour site](../../themes/purlin/kits/harbour-plumbing.ts) carries a repair from
  that call through a visit record ([`82e1e89b1`](https://github.com/siteorigin/builder-themes/commit/82e1e89b11f433290050c9361c878142fb72f893)).
- The [hero](../../themes/purlin/components/hero.split/HeroSplit.svelte) keeps the service names as actual
  links. Work on readability and tap areas touched the source, manifest and fixtures ([`dcd33208f`](https://github.com/siteorigin/builder-themes/commit/dcd33208f3bc1cbd4634ed8c6eb674cf75ae91cb)).
  In a 360 px capture the “Leaks and taps” anchor measured 140 × 24. Its absolutely positioned
  `::after` extends over the service. In the built kit the row measured about 328 × 72. Touches on the
  label, below it and 8 px inside the far edge all opened `/service/leaking-taps-and-pipes/`. A point
  8 px below the row belonged to “Blocked drains”. Record this evidence against the particular case
  before deciding whether to change the CSS.
- A different failure surfaced off the native site. Initials needed a fallback to a core ink
  ([`017b86ca8`](https://github.com/siteorigin/builder-themes/commit/017b86ca838456fedda62aefe54f3570cba8ac4e)). Inspect [the testimonial block](../../themes/purlin/components/block.testimonial/)
  when a detail disappears in a mixed page.

**Try it.** Tap the name, the note and the edge of the row. Check the destination and the neighbouring
row, then tab through them. Remove a middle service, add a long one, reverse the reading direction and
try the layout on a second theme. The branches should follow the content and the focus ring should
describe the target.
