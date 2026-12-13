import { createApp } from '../server/src/app';
import { ensureDatabase } from '../server/src/middleware/ensureDatabase';

const app = createApp({ beforeRoutes: [ensureDatabase] });

export default app;
