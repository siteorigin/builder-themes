/** Purlin's components, read from `components/` (see shared/components.ts). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { PURLIN } from './pack';

export const { loadComponent, loadComponents } = componentLoader(PURLIN, join(dirname(fileURLToPath(import.meta.url)), 'components'));
