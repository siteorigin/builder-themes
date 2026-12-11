/** Pavilion's components, read from `components/` (see shared/components.ts). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { PAVILION } from './pack';

export const { loadComponent, loadComponents } = componentLoader(PAVILION, join(dirname(fileURLToPath(import.meta.url)), 'components'));
