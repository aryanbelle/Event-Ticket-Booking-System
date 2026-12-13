import { createApp } from '../server/src/app.js';
import { ensureDatabase } from '../server/src/middleware/ensureDatabase.js';

const app = createApp({ beforeRoutes: [ensureDatabase] });

export default app;
