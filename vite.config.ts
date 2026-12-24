import { copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import preact from '@preact/preset-vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages ne sert que des fichiers réels : on crée une page par adresse
// partageable, pour qu'un lien direct ne réponde plus 404.
function staticRoutes(routes: string[]): Plugin {
  let outDir = 'dist'
  return {
    name: 'static-routes',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      for (const route of routes) {
        mkdirSync(resolve(outDir, route), { recursive: true })
        copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, route, 'index.html'))
      }
    },
  }
}

export default defineConfig({
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'icons/*.svg'],
      manifest: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webp}'],
      },
    }),
    staticRoutes(['themes', 'partie', 'grades', 'quiz', 'result', 'devine', 'revision', 'fiche', 'progres', 'plus']),
  ],
  base: '/',
  // Les images restent des fichiers : intégrées au code, elles l'alourdiraient au démarrage.
  build: { assetsInlineLimit: file => (file.endsWith('.webp') ? false : undefined) },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test-setup.ts'],
  },
})
