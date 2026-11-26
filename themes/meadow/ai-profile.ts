/**
 * What the assistant is told about Meadow: how its design reads and how to write for it. Meadow's components are
 * Foundation's contracts, and Foundation's worked examples (a small studio, a trade, a clinic) already read in the
 * plain, specific voice of a local business, so they are Meadow's examples too.
 */
import type { AiExample } from '@catalogue/pack';
import { FOUNDATION_EXAMPLES } from '../foundation/ai-examples';

export const MEADOW_GUIDANCE: string[] = [
  'Meadow is warm and calm, for local businesses people visit in person: cafés, bakeries, florists, clinics, trades and studios. Lora sets the headings and the small section labels above them, Plus Jakarta Sans the text, on a linen page with terracotta actions.',
  'Write each eyebrow as a short label in sentence case (two to four words, such as "Fresh every morning" or "Visit us"): Meadow sets it in the heading face, not in capitals, so it reads as a written sign.',
  'Open the home page with the split hero and a real photograph of the place, its people or its work: Meadow frames that picture in an arch, so a portrait-shaped photo suits it best. Open inner pages with a Page introduction, and close most pages with a Call to action.',
  'Alternate the tone axis for rhythm: mostly the default linen, the Soft background tone (muted) for testimonials, pricing or questions, and at most one Dark section (inverse) a page, for statistics or opening hours. Never put two Dark sections in a row.',
  'Write like the owner talking to a neighbour: plain, friendly and specific. Name what you make or do, where, and when (opening hours, prices, how long a job takes) rather than adjectives; one light turn of phrase a page is enough.',
  'Keep headings under ten words and supporting text to one or two sentences. Never invent reviews, ratings, awards or customer counts.',
  'Prefer site tokens (color.*, space.*, text.*) over literal values so that brand changes stay consistent. Brand (terracotta) is for the main action, links and labels; keep secondary actions quiet.'
];

export const MEADOW_EXAMPLES: AiExample[] = FOUNDATION_EXAMPLES;
