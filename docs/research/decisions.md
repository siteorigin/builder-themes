# Turning references into decisions

[Research index](README.md) · [Write a spec](../CREATION.md#write-the-spec) · [Brief template](../../.agents/skills/new-theme/references/brief.md)

A reference can show how another designer solved a problem. It takes another step to decide whether the
solution belongs here. Write down the problem, the benefit, the cost to the owner, what the Builder can
actually deliver and the case that will settle it. Keep the choices you passed over. They often answer
the next reviewer's first question.

## What earlier briefs kept and declined

The links here describe design intent at the time of the brief. Check today's code before assuming a
capability or limitation still applies. The [case studies](README.md) show how much changed after that point.

| Reference question | What happened | How to reuse the reasoning |
| --- | --- | --- |
| Should a phone always carry a fixed booking control? | [Cruet](../../themes/cruet/BRIEF.md) kept the visit strip and header action in flow. [Waypost](../../themes/waypost/BRIEF.md) kept its phone header action and declined another fixed bar | Start at the decision, scroll into the form, open the keyboard and a banner. Can you find the action without covering content, the focused field or consent controls? Measure what a second action buys. |
| How much expression belongs after the opening? | [Solway](../../themes/solway/BRIEF.md) reserved large type and an authored drawing for a few sentences and kept the timetable still. [Barrow](../../themes/barrow/BRIEF.md) led with a campaign then made merchandise comparable | Compare Home, the most repetitive list and the decision page. Carry over the distinguishing detail that improves recognition and give comparison rows a steady alignment. |
| Is live information a design feature or a data promise? | [Cruet](../../themes/cruet/BRIEF.md) described a food truck's usual week and gave an empty schedule useful words. Its authoring plan distinguished editing and republishing from “open now” | Set the demo clock forward. Remove every event and disconnect any provider. If the claim becomes false, change the query, label or promised behaviour. |
| What is the difference between two themes in adjacent markets? | [Tenure](../../themes/tenure/BRIEF.md) spells out what must remain in greyscale. [Solway](../../themes/solway/BRIEF.md) names the evidence that would make each comparison fail. [Waypost](../../themes/waypost/BRIEF.md) takes responsibility for its own distinction | Keep the neighbour unchanged. Replace the proposed palette and remove the pictures. State what is still different on the first screen, in an inner page and in a list. |
| Is polish making the task harder? | [Stator](../../themes/stator/BRIEF.md) picked one legible product action. [Mullion](../../themes/mullion/BRIEF.md) made the presentation serve the work. [Pavilion](../../themes/pavilion/BRIEF.md) put the practical details in the composition | Describe what the person must see to decide. Try less chrome, a larger working detail or a different reading order. Use the smallest view and a full replacement to choose. |

## A small research method

1. **Turn the vague direction into competing questions.** For “make it feel premium”, separate
   generosity of space from clarity of the offer. On a hotel detail page can a reader see who fits,
   whether the rate is per person or per room, and how to ask? Where does a larger picture help?
2. **Compare the same job.** Start with two existing themes and their relevant history. For a new
   market, add direct examples from that market and the conventions or requirements for the specific
   control. Search using generic task descriptions. Keep unpublished specs, artwork and user details
   private. Record source, date, viewport, state and what was actually observed in the working notes.
   Distinguish a requirement, a recurring convention and one person's preference.
3. **Observe relationships.** Compare a heading with its standfirst, an item with its neighbour, the
   first usable action with the space occupied by the shell. Check the actual face, line count, content
   length and width. A pixel width taken out of context is weak evidence. For unresolved owner feedback
   follow [reference synthesis](../../.agents/skills/new-theme/references/owner-review.md#step-4-reference-synthesis).
4. **Make a choice the owner can test.** Adopt, adapt, try, defer or decline each material idea. List
   the cost and a failure case. Give a deferred capability a condition for re-opening it. A speculative
   provider or a perfect photo collection is a poor dependency for a reusable theme.
5. **Test two plausible answers with the same content.** Keep the route, state, viewport and look fixed.
   Change the decision under review. Compare at thumbnail size and reading size, with an ordinary owner
   edit and on a different page. Describe the gain and what got worse. Keep the stronger solution.
6. **Make it findable.** Record the governing decision and how to check it in the theme. Keep dated
   history, raw comparison notes and transient examples separate. If the code has moved past the brief,
   preserve the reason and update the current guidance. A decision belongs to that theme until adopted
   as a house rule.

### Example decision record

A proposal for the fictional print workshop in [CREATION](../CREATION.md).

| Field | Entry |
| --- | --- |
| Question | Should the price stay fixed at the bottom of a phone while the reader compares dates? |
| Candidate benefit | The cost and enquiry link stay close at hand |
| Evidence against | Sessions can have different fees. A fixed amount could look like the price for every row and cover the last date |
| Proposed decision | Keep the price in each row next to duration. Put the enquiry link beside the selected session's facts |
| Proof to collect | Two different prices, one long date, one fee missing, a direct visit to the session, scrolled form with keyboard open |
| Reopen if | A real selection model can name the session being quoted and a trial shows people losing their place without it |

This is a hypothesis until it has been rendered. A decision record should say which version the author saw,
what they chose, and what the recheck found. [Broadsheet](../../themes/broadsheet/REVIEW.md) gives a
worked history of observations, measurements, decisions and later revisions.
