# Food, events and places

[Research index](README.md) · [Creating a theme](../CREATION.md) · [Authoring content](../CONTENT.md)

A menu, a programme and a place to stay share a practical problem. The one fact a visitor needs may change
after the site goes live. Keep it readable, give the owner one place to change it and follow it through to
the request. The pairs show Home at 1280 and 360 px.

## Cruet

**Make the opening useful at a glance.** A forkful of pappardelle enters from the edge. The dish and its
price share a line, with hours, address and phone below. On a phone the actions come to the top of that
strip and the fork sits above the words.

![Juniper Table. A fork extends over a priced menu item. On the phone, table requests and menus precede the restaurant details.](images/cruet.webp)

- The first change made [Menu](../../themes/cruet/components/pricing.menu/) read like a printed menu
  ([`fde669809`](https://github.com/siteorigin/builder-themes/commit/fde669809ea4647931a8ee7c7dc4495d757a3bf5)). Then the restaurant got a folio, the bakery a counter, the caterer a card per event and
  the truck a board with prices in a column ([`3cc4c2662`](https://github.com/siteorigin/builder-themes/commit/3cc4c26629b3fb3ec7f1a1589d94877a32dfbf69)). Compare the
  [restaurant](../../themes/cruet/kits/restaurant.ts) and [truck](../../themes/cruet/kits/foodtruck.ts).
  Decide which differences are layout options and which are actually different information.
- The [hero](../../themes/cruet/components/hero.split/HeroSplit.svelte) reserves space under the handle
  of a specific kind of cutout ([`9a70844b2`](https://github.com/siteorigin/builder-themes/commit/9a70844b2dd864438fc48ccb615918c6a3754cb4)). It has a safer arrangement for an ordinary photograph.
  For [Gather](../../themes/cruet/kits/caterer.ts), the same event needed separate wide and upright shots
  and a fix to show one table at a time ([`f1884762a`](https://github.com/siteorigin/builder-themes/commit/f1884762a9873313f07cdcbbfd542e4070bfcc5f)).
- The menu needed to keep visible prices in search and Markdown ([`04f9207ac`](https://github.com/siteorigin/builder-themes/commit/04f9207ac68a174e9699c2695ef26816697a7383)). A
  [schedule](../../themes/cruet/components/content.schedule/) needed named days and destinations in
  those outputs too ([`4e6b3bed0`](https://github.com/siteorigin/builder-themes/commit/4e6b3bed062e5d8640e7cb548aa4d07648c32cac)). This is where a beautiful page can lose its purpose in another form.

**Try it.** Replace the cutout with a phone photo. Add a long dish name and a second price, change a stop,
then read the generated text without the picture. Check which service, portion or day each number belongs
to. Keep the name, price and way to ask legible as a group on the narrowest screen.

## Pavilion

**Put the next visit on the page.** A visitor can choose to grow food, share meals or fix things. Each
option carries its own day and time. The photograph becomes a narrow strip on a phone so the three
choices fit together.

![Open Hands Initiative. Three colour bands pair activities with their opening times. The phone shows all three choices below the heading.](images/pavilion.webp)

- The [bands](../../themes/pavilion/components/hero.bands/) gave the charity a direct way into the
  programme ([`5307d613e`](https://github.com/siteorigin/builder-themes/commit/5307d613e8a5418e38f36de52edd749e9d9ca8e8)). The [programme entries](../../themes/pavilion/collections/charity.ts)
  went on to supply what to bring ([`2df485a84`](https://github.com/siteorigin/builder-themes/commit/2df485a84b768e1f90fe7397c870b9825b3fdabe)). The
  [community kit](../../themes/pavilion/kits/community-faith.ts) needed an entrance guide and connected
  meeting times ([`745688d24`](https://github.com/siteorigin/builder-themes/commit/745688d2426950fe17ca5529f36e00d2657450c7)). Read each as a first-time visitor coming through a particular door.
- The [schedule](../../themes/pavilion/components/content.schedule/) gained day filters and local times
  ([`081a0b08b`](https://github.com/siteorigin/builder-themes/commit/081a0b08b3ed29f2e36420cc717146aa39ed0d7a)). The [conference layouts](../../themes/pavilion/collections/conference.ts) let a session
  select its speakers once. The session and speaker views can then link in both directions
  ([`930cb1361`](https://github.com/siteorigin/builder-themes/commit/930cb1361605e7b877c714edcbef3c95fafd86b4)). See [the connection helper](../../themes/pavilion/connections.ts) for keeping example
  rows for previews while published entries supply live lists.
- A slide, a lanyard and a programme can all carry the same event. They have different reading orders.
  Start with the event on a session page, with the speaker on a profile and with time on the programme.

**Try it.** Give two speakers the same name, move one to a different session, then unpublish one. Check
links by entry identity. Follow a session from a filtered programme and back, and check the displayed
time zone and date. Clear every result for a day. The empty view needs an obvious next step.

### Move the keynote once

We made a disposable site from [Conference](../../themes/pavilion/kits/conference.ts) with sample images
in the [pinned Builder](https://github.com/siteorigin/builder/commit/e1977f9637ba997d76d75511ab215c828f57cc1a).
In **Content → Programme → Opening keynote** we changed **Starts** from 09:30 to 10:30. After saving,
closing and reopening, the project stored the new time. We exported the website and read the visible
text of all 18 routes at 390 px. The site as shipped has matching times. This is what happened **after
one owner edit**.

![Home after changing the keynote in the editor. The banner still says 9:30 and the schedule immediately below says 10:30 AM.](images/pavilion-time.webp)

| Where we looked | What the visitor saw | Why |
| --- | --- | --- |
| Home schedule, Programme index, Community practice category, keynote and Imani Adeyemi's page | 10:30 | The list, archive and detail read the session's start |
| Two other sessions in the same track | 10:30 under “More on community practice” | A related-items query reads the changed record too |
| Home, just above the schedule | “Opening keynote at 9:30” | The painted dates carry their own editable notes |
| Venue and Register | The original 9:30 start in hours and the registration pass | These ranges are authored separately. Decide whether they describe attendance hours or the first talk |

This is an editing risk even though the pristine site passed the click audit. When a fact is repeated,
mark every consumer as **connected**, **a copy made at creation** or **an independent promise**. If the
opening cannot bind to the first session, a stable label such as “Opening keynote” and a link to the
programme can be better than a second clock. If doors open earlier, say when **doors** open. Test with
a distinctive replacement and search for both values in visible text. A match inside a script or a hidden
panel does not tell you what the visitor read.

## Waypost

**Keep the thing being compared in view.** The chair, books and sloping floor tell the visitor something
about Alder House that a generic room shot could miss. The headline completes the observation. Room
listings, route drawings and floor plans each require a different way of looking.

![Alder House. A wide bedroom picture shows a chair propped on books. A phone keeps the chair beside the line about sloping floors.](images/waypost.webp)

- The [panorama](../../themes/waypost/components/hero.panorama/) established a relationship between a
  picture, solid title panel and facts ([`4f3d9c0f9`](https://github.com/siteorigin/builder-themes/commit/4f3d9c0f9d7a5abb2bd3388b734207eca4b5ef6a)). For [Stonewater](../../themes/waypost/kits/stonewater.ts),
  a visitor needed to compare four homes. The [plan selector](../../themes/waypost/components/hero.plans/)
  puts them at the same scale ([`59d7a7fbb`](https://github.com/siteorigin/builder-themes/commit/59d7a7fbb17e783f30922dd5d5579fb2f66f9175)), with zoom and print treatment added later ([`5e60d65aa`](https://github.com/siteorigin/builder-themes/commit/5e60d65aafa2426acb8b20c9cc758bdd5b2e968e)).
  For a room or tour, price and the request had to be within the first phone screen ([`bcbf44b2b`](https://github.com/siteorigin/builder-themes/commit/bcbf44b2b3d36d9772d2e7f13339ec090bbf5571)).
- Status marks differed across cards, detail and notices ([`47dc01bf0`](https://github.com/siteorigin/builder-themes/commit/47dc01bf09945c44e6ac36b5d1f6554374556d5d)). Availability became a separate
  statement from price and its basis ([`f97c630fa`](https://github.com/siteorigin/builder-themes/commit/f97c630fa63c3a7e20996f72a08ad2650ff3bf4f)). Trace [the entry](../../themes/waypost/collections/index.ts)
  into [the notice](../../themes/waypost/components/notice.status/) and
  [the request](../../themes/waypost/components/booking.panel/). A request does not reserve a place.
- The [access guide](../../themes/waypost/components/place.access/) pairs measurements with uncropped
  pictures ([`49faac245`](https://github.com/siteorigin/builder-themes/commit/49faac24594877c251e893ded4648c1d0a770818)). For that job, losing the edge of a step or the width of a doorway would
  remove information.

**Try it.** Switch between sites with a room, a tour and a property. State what a price buys on each.
Change availability, remove a plan, then open, enlarge and print the others. Confirm the numbers,
direction and scale still correspond to the drawing. A visitor should be able to decide what to ask
before using the contact form.
