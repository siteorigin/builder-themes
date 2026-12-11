/** Tenure's components, read from `components/` (see shared/components.ts). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { TENURE } from './pack';

export const { loadComponent, loadComponents } = componentLoader(TENURE, join(dirname(fileURLToPath(import.meta.url)), 'components'));
