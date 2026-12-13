/**
 * Sample pictures for the Open Hands Initiative kit: original, fictional, public domain (NOTICE.md). Community
 * garden days, a shared-meal table, a repair workshop, volunteer hands and a community hall, in soft overcast light
 * with a cool shadow, no readable text and no close faces. Landscape pictures are 3:2; the portrait is 1:1.
 */
import { fileURLToPath } from 'node:url';
import type { PackMediaSource } from '@catalogue/pack';

/** Public domain (NOTICE.md): the only licence the Builder accepts for a first-party theme's sample picture. */
const LICENSE = 'CC0-1.0';

const photo = (id: string, file: string, name: string, alt: string): PackMediaSource => ({ id, src: fileURLToPath(new URL(`./charity/${file}`, import.meta.url)), name, alt, license: LICENSE });

export const CHARITY_MEDIA: PackMediaSource[] = [
  photo('charity-hero', 'harvest.jpg', 'Sharing the harvest', 'Four neighbours passing carrots, kale and beetroot across a table in a community hall'),
  photo('charity-planting', 'hero.jpg', 'Garden day', 'Volunteers planting vegetable seedlings in raised beds beside a community hall'),
  photo('charity-garden', 'garden.jpg', 'Raised bed', 'A raised bed of young lettuces and kale with a watering can and a trowel'),
  photo('charity-meal', 'meal.jpg', 'Shared meal', 'Four neighbours at a long table in a community hall, one ladling soup into another’s bowl while two pass the bread'),
  photo('charity-repair', 'repair.jpg', 'Repair workshop', 'A volunteer opening up a toaster at a workbench with screwdrivers and a bicycle wheel beside it'),
  photo('charity-hands', 'hands.jpg', 'Passing a crate', 'Two volunteers passing a wooden crate of vegetables across a folding table'),
  photo('charity-hall', 'hall.jpg', 'Community hall', 'A community hall with folding tables, chairs and a tea urn, set up for a session'),
  photo('charity-seeds', 'seeds.jpg', 'Seed swap', 'A wooden tray of seed envelopes on a hall table with seedlings in terracotta pots'),
  photo('charity-bench', 'bench.jpg', 'Repair bench', 'A repair bench with a lamp, a chair leg being glued and jars of screws'),
  photo('charity-portrait', 'portrait.jpg', 'Volunteer coordinator', 'Portrait of Mara Ellison, the volunteer coordinator, in a community garden'),
  photo('charity-supplies', 'supplies.jpg', 'What the programmes use', 'Seed packets, seedlings, a trowel, onions, carrots, an enamel pot, screwdrivers and an opened toaster laid out on a dark workbench')
];
