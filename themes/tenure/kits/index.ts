/**
 * Tenure's site kits: four fictional private-client firms, each a complete website with its route plan at the top of
 * its file. The planner is the flagship and the kit New project selects first.
 */
import type { SiteKit } from '@catalogue/content';
import { ESTATE_PRACTICE_KIT } from './estate-practice';
import { PLANNER_KIT } from './planner';
import { PRIVATE_OFFICE_KIT } from './private-office';
import { RISK_BROKER_KIT } from './risk-broker';

export const TENURE_KITS: SiteKit[] = [PLANNER_KIT, PRIVATE_OFFICE_KIT, RISK_BROKER_KIT, ESTATE_PRACTICE_KIT];
