/** Bramwell's collection layouts: none yet (docs/CONTENT.md). */
import type { CollectionLayout } from '@catalogue/content';
import { CONSULTANT_COLLECTION_LAYOUTS } from './consultant';
import { ACCOUNTANT_COLLECTION_LAYOUTS } from './accountant';
import { ENGINEERING_COLLECTION_LAYOUTS } from './engineering';
import { LAW_FIRM_COLLECTION_LAYOUTS } from './law-firm';
import { RECRUITMENT_COLLECTION_LAYOUTS } from './recruitment';
import { IT_SERVICES_COLLECTION_LAYOUTS } from './it-services';
import { FINANCIAL_ADVISER_COLLECTION_LAYOUTS } from './financial-adviser';

export const BRAMWELL_COLLECTION_LAYOUTS: CollectionLayout[] = [...CONSULTANT_COLLECTION_LAYOUTS, ...ACCOUNTANT_COLLECTION_LAYOUTS, ...LAW_FIRM_COLLECTION_LAYOUTS, ...RECRUITMENT_COLLECTION_LAYOUTS, ...ENGINEERING_COLLECTION_LAYOUTS, ...FINANCIAL_ADVISER_COLLECTION_LAYOUTS, ...IT_SERVICES_COLLECTION_LAYOUTS];
