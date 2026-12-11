/** Broadsheet's components, read from `components/` (see shared/components.ts). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { BROADSHEET } from './pack';

export const { loadComponent, loadComponents } = componentLoader(BROADSHEET, join(dirname(fileURLToPath(import.meta.url)), 'components'));
