/** Solway's site kits, one file each (BRIEF.md, "Kits and routes"). */
import type { SiteKit } from '@catalogue/content';
import { THERAPIST_KIT } from './therapist';
import { PHYSIOTHERAPIST_KIT } from './physiotherapist';
import { DENTAL_KIT } from './dental';
import { YOGA_PILATES_KIT } from './yoga-pilates';
import { PERSONAL_TRAINER_KIT } from './personal-trainer';
import { SALON_KIT } from './salon';

export const SOLWAY_KITS: SiteKit[] = [THERAPIST_KIT, PHYSIOTHERAPIST_KIT, DENTAL_KIT, YOGA_PILATES_KIT, PERSONAL_TRAINER_KIT, SALON_KIT];
