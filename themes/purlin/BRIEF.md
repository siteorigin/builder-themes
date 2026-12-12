# Purlin: brief

Purlin is a theme for local trades and service businesses: plumbers, electricians, heating and cooling, builders, landscapers, cleaners, garages and groomers. Id `purlin`, MIT-0.

## Design intent

The local trade sign. The first screen says what the business does, where it works and how to reach it, faster and more plainly than a visitor expects, and looks like something fixed to a wall or a van rather than a web page. Everything after it answers what the customer does next.

Signature moves (the things that make a Purlin site recognisable):

1. **A service sign above a job sheet.** `hero.split` is a full-width board of color (the sign) with a heavy headline that names the service and the place, joined to a photograph of the work, and closed by one continuous row of services to choose from (the job sheet). The whole of it fits a laptop's first screen. It has nine arrangements: photo at the end, photo first, wide photo under or over the copy, the sign fixed on the photo, services beside the copy, a framed photo, services in pictures, and a centered title over one photo. On a phone each keeps its own order. Harbour, whose customers have a problem now, makes the call the filled action.
2. **The number is part of the sign.** `shell.header` has six arrangements, and each puts the phone number somewhere a trade would: on a tab of the line above (Harbour) or below the bar (Northwind, Westside), as a block at the end of one bar (Circuit, Clear Day), beside the name on a plate (Oakline), under the name (Fieldline), or beside a centered name (Paw & Comb). On a phone each keeps its own form: a bar across the screen, a line under the bar, a block or a button with the handset, or the number in words. The footer puts the number first again.
3. **One line of the job sheet, everywhere.** A square marker or a squared icon key at the start, a strong name, a line of detail, the action at the end edge, a hairline between rows: the services row, `features.grid` as a list, `blog.posts`, steps, questions, contact lines and prices.
4. **The quotation board.** `cta.banner` is a full-width board of the brand color (or the highlight) that stands on the footer, with the action and the phone number at the end.
5. **Inner pages open the way their Home does.** `intro.page` has the same arrangements, shorter, and some pages open with no title band at all: the area board, the stages, the people, the packages or the projects carry the page title themselves, on the sign's ground, the highlight or the dark ground. No two kits arrange their request page alike (`kits/request-page.ts`): a plumber's is the phone number across the page, a builder's is the brief, a garage's is the address and the key drop.

## Type

**Archivo** for headlines, names, labels, buttons and figures, at 640 to 860, with its width as part of each look (62% to 114%, the tokens `container.display-lettering` and `container.label-lettering`). **Source Sans 3** for reading. Neighbourhood sets its headlines in **Libre Franklin**. Phone numbers, steps and prices use tabular figures.

## Color and looks

Own tokens beside the core: `color.sign`, `color.on-sign`, `color.sign-action`, `color.on-sign-action`, `color.sign-mark` (the opening board), `color.sheet`, `color.on-sheet`, `color.sheet-mark` (the services row), `color.call`, `color.on-call` (the phone tab), `color.brand-mark` and `color.on-accent`. Every component reads them with a core token as the fallback. Every pair in `contrast.ts` passes in every look.

| Look | Sign / contrast | Lettering | Kit |
|---|---|---|---|
| Purlin's own | evergreen `#174e40` / amber | condensed, 800 | Harbour Plumbing |
| Workshop | ink `#15182a` / solid amber sheet | more condensed, 820 | Circuit Electrical |
| Blue Service | blue `#124a86` / navy sheet | near normal width, 740 | Northwind Heating & Cooling |
| Site Board | concrete `#dcddd7` / orange | condensed capitals, very large | Oakline Build |
| Hedgerow | leaf `#c6dc82` / forest | normal width, 640 | Fieldline Gardens |
| Daylight | lemon `#ffe81f` / deep blue | wide, 760 | Clear Day Cleaning |
| Forecourt | red `#b8241a` / black | extra-condensed capitals, 860 | Westside Workshop |
| Neighbourhood | sandstone `#f3d8ba` / brick | Libre Franklin, 750 | Paw & Comb |

No two kits share a look or an opening arrangement, so a row of them reads as eight businesses.

## Shape and rhythm

Corners 0 to 4px (6px in Neighbourhood, up to 14px in Daylight), 1px rules, no shadows on sections, no gradients. Sections about 80px apart, rows compact and legible. Never two dark sections together except where the whole look is dark.

## Pictures

The job being done: hands, tools, materials, a person at work, or the finished result. Original, fictional, CC0 (`media/NOTICE.md`). Every page works without them: an opening keeps its full padding when its picture is gone, a section's words take the half the picture left, and a list of jobs becomes ruled rows.

## Keeping clear of its neighbours

- **Bramwell** (consultancy): Purlin shows a phone number and a job in progress, never credentials or evidence tables.
- **Pavilion** (community): Purlin's top line is area, hours and telephone, not notices or participation.
- **Rondo** (studio): Purlin's large type stays compact and sits on stable rows; no stepped statements or offset color.
- **Stator** (software): people and physical work, never screens or code.
- **Solway** (care): the service sign and the place first, not the consultation or the person.

## Content rules

No invented testimonials, ratings, awards, licences, certifications, insurance, years in business, customer counts, response times, urgent-service claims or prices presented as real. Fictional business names, places and (555-style) phone numbers only. Forms say plainly when they are not connected; a request is never called a booking.
