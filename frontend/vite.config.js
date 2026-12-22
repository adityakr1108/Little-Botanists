import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const { VITE_API_BASE_URL, VITE_ASSET_BASE_URL } = loadEnv(mode, process.cwd(), 'VITE_')
  const assetBase = VITE_ASSET_BASE_URL?.trim()
  const isGitHubPages = mode === 'github-pages'

  if (isGitHubPages && !VITE_API_BASE_URL?.startsWith('https://')) {
    throw new Error('Set the VITE_API_BASE_URL repository variable to the Render HTTPS URL before building for GitHub Pages')
  }

  if (assetBase) {
    const url = new URL(assetBase)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      throw new Error('VITE_ASSET_BASE_URL must be a public HTTP(S) URL without credentials or query parameters')
    }
  }

  return {
    base: isGitHubPages ? `${(process.env.PAGES_BASE_PATH ?? '').replace(/\/+$/, '')}/` : '/',
    plugins: [
      react(),
      assetBase && {
        name: 'publish-crawler-files',
        apply: 'build',
        generateBundle() {
          // External garden assets disable Vite's public directory copy.
          for (const fileName of ['robots.txt', 'sitemap.xml']) {
            const source = readFileSync(new URL(`./public/${fileName}`, import.meta.url))
            this.emitFile({ type: 'asset', fileName, source })
          }
        },
      },
    ],
    build: { copyPublicDir: !assetBase },
  }
})
