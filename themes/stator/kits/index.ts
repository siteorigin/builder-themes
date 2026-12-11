/** Stator's site kits: four complete demo websites, one for each kind of software product it is made for. */
import type { SiteKit } from '@catalogue/content';
import { SAAS_PRODUCT_KIT } from './saas-product';
import { AI_PRODUCT_KIT } from './ai-product';
import { MOBILE_APP_KIT } from './mobile-app';
import { DEVELOPER_TOOL_KIT } from './developer-tool';

export const STATOR_KITS: SiteKit[] = [SAAS_PRODUCT_KIT, AI_PRODUCT_KIT, MOBILE_APP_KIT, DEVELOPER_TOOL_KIT];
