import { defineConfig } from 'vitest/config'
import { defineConstants, resolveBuild } from './src/config/build.ts'

/**
 * Yksikkö- ja integraatiotestit Node-ympäristössä (ei selainta): domain-ydin, tila, reitit, SEO,
 * referenssit, skriptit ja Apps Script (vm-hiekkalaatikko). Selainkäyttäytyminen: Playwright (tests/).
 * Aja `npm test` (scripts/vitest.mjs korjaa Windowsin asemakirjainongelman).
 */
export default defineConfig({
  define: defineConstants(resolveBuild({ SITE_MODE: 'preview' })),
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.{ts,mjs}', 'apps-script/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/domain/**/*.ts'],
      exclude: ['src/domain/**/*.test.ts', 'src/domain/test-helpers.ts', 'src/domain/index.ts', 'src/domain/**/types.ts'],
      reporter: ['text-summary', 'text'],
      thresholds: { 'src/domain/**/*.ts': { branches: 100, statements: 100, functions: 100, lines: 100 } },
    },
  },
})
