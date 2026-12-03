/** Foundation's components, read from `components/` (see shared/components.ts for the folder's layout). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { FOUNDATION } from './pack';

export const { loadComponent, loadComponents } = componentLoader(FOUNDATION, join(dirname(fileURLToPath(import.meta.url)), 'components'));
