/** Waypost's components, read from `components/` (see shared/components.ts). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { WAYPOST } from './pack';

export const { loadComponent, loadComponents } = componentLoader(WAYPOST, join(dirname(fileURLToPath(import.meta.url)), 'components'));
