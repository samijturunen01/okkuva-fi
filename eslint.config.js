import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

/**
 * ESLint + moduulirajat (ARCHITECTURE.md §4):
 *  domain/   ei Reactia, DOMia, selaintallennusta, Node-API:a, Date.now:ia eikä Intl:iä
 *  state/    ei features/ eikä ui/
 *  content/  ei React-komponentteja
 *  ui/       ei domain/, state/ eikä features/
 *  features/ ei toisia featureita suoraan (poikkeus: features/references)
 * Lisäksi: ei dangerouslySetInnerHTML:ia (XSS, SECURITY_PRIVACY.md T8).
 */
const noDangerousHtml = {
  selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
  message: 'dangerouslySetInnerHTML on kielletty (SECURITY_PRIVACY.md T8).',
}

export default tseslint.config(
  {
    ignores: ['dist', 'dist-*', '.ssr', 'node_modules', 'playwright-report', 'test-results', 'coverage', 'media-src', 'apps-script/*.js', 'apps-script/generated', 'docs/wireframes/tools'],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-restricted-syntax': ['error', noDangerousHtml],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' }],
    },
  },
  {
    files: ['src/domain/**/*.ts'],
    ignores: ['src/domain/**/*.test.ts', 'src/domain/test-helpers.ts'],
    languageOptions: { globals: {} },
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['react', 'react-dom', 'react-router'],
          patterns: [{ group: ['**/state/**', '**/features/**', '**/ui/**', '**/core/**', '**/content/**', 'node:*'], message: 'domain/ on puhdasta TypeScriptiä (ARCHITECTURE.md §4).' }],
        },
      ],
      'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'Intl', 'fetch', 'process', 'URL', 'URLSearchParams'],
      'no-restricted-syntax': [
        'error',
        noDangerousHtml,
        { selector: "MemberExpression[object.name='Date'][property.name='now']", message: 'Aika annetaan parametrina (BOOKING_REQUEST.md §3).' },
        { selector: "NewExpression[callee.name='Date'][arguments.length=0]", message: 'Aika annetaan parametrina (BOOKING_REQUEST.md §3).' },
      ],
    },
  },
  {
    // codec.ts saa jäsentää URLSearchParams-olion, jonka kutsuja antaa (ei käytetä Apps Scriptissä).
    files: ['src/domain/selection/codec.ts'],
    rules: { 'no-restricted-globals': ['error', 'window', 'document', 'localStorage', 'sessionStorage', 'navigator', 'Intl', 'fetch', 'process', 'URL'] },
  },
  {
    files: ['src/state/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [{ group: ['**/features/**', '**/ui/**'], message: 'state/ ei saa riippua features/- eikä ui/-kerroksesta.' }] }] },
  },
  {
    files: ['src/content/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { paths: ['react', 'react-dom'], patterns: [{ group: ['**/features/**', '**/ui/**', '**/state/**'], message: 'content/ on dataa.' }] }] },
  },
  {
    files: ['src/ui/**/*.{ts,tsx}'],
    rules: { 'no-restricted-imports': ['error', { patterns: [{ group: ['**/domain/**', '**/state/**', '**/features/**'], message: 'ui/ on teemasta riippumaton komponenttikirjasto.' }] }] },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['../*/**', '!../references/**', '!../shared/**', '!../booking/**', '!../../**'], message: 'Featuret eivät tuo toisiaan suoraan (yhteiset osat ui/:hin tai features/shared/:iin; poikkeus features/references).' }] },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs', '*.config.{js,ts}', 'tests/**/*.ts', '**/*.test.{ts,tsx,mjs}', 'apps-script/**/*.ts'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['scripts/**/*.mjs'],
    extends: [js.configs.recommended],
  },
)
