/** Barrow's components, read from `components/` (see shared/components.ts). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { BARROW } from './pack';

export const { loadComponent, loadComponents } = componentLoader(BARROW, join(dirname(fileURLToPath(import.meta.url)), 'components'));
