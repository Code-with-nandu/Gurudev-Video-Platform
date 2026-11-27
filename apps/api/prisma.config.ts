import 'dotenv/config';
// prisma.config.ts
import { defineConfig } from '@prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  // optionally set output dirs or other future configs
  // e.g. output: { client: './node_modules/@prisma/client' }
});
