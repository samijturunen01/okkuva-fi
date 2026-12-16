import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { defineConstants, resolveBuild } from './src/config/build.ts'

// Pieni asemakirjain työhakemistossa (c:\ vs C:\) saa Windows-työkalut lataamaan kaksi
// React-kopiota ("Invalid hook call"). Normalisoidaan ennen kuin Vite ratkaisee mitään (Starter S2).
if (process.platform === 'win32' && /^[a-z]:/.test(process.cwd())) {
  process.chdir(process.cwd()[0].toUpperCase() + process.cwd().slice(1))
}

export default defineConfig(({ command, mode }) => {
  // .env-tiedostot voivat ohittaa site.config.ts:n; oikeat ympäristömuuttujat voittavat .env:n.
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }
  const build = resolveBuild(env, command === 'serve' ? 'development' : undefined)
  return {
    root: process.cwd(),
    base: build.basePath,
    plugins: [react()],
    define: defineConstants(build),
    build: {
      target: 'es2022',
      outDir: build.outDir,
      assetsInlineLimit: 0,
      // Prerender lukee manifestista reittikohtaiset CSS- ja JS-tiedostot (poistetaan dististä).
      manifest: true,
    },
    server: { host: '127.0.0.1' },
    preview: { host: '127.0.0.1' },
  }
})
