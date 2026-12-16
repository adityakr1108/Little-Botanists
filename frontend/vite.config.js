import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const { VITE_ASSET_BASE_URL } = loadEnv(mode, process.cwd(), 'VITE_')
  const assetBase = VITE_ASSET_BASE_URL?.trim()

  if (assetBase) {
    const url = new URL(assetBase)
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
      throw new Error('VITE_ASSET_BASE_URL must be a public HTTP(S) URL without credentials or query parameters')
    }
  }

  return {
    plugins: [react()],
    build: { copyPublicDir: !assetBase },
  }
})
