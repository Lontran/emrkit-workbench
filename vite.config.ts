import { createRequire } from 'node:module'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

function assessmentModule(): Plugin {
  const moduleId = 'virtual:emrkit-assessment'
  const resolvedId = '\0' + moduleId
  const require = createRequire(import.meta.url)

  return {
    name: 'emrkit-assessment',
    resolveId: id => id === moduleId ? resolvedId : undefined,
    load(id) {
      if (id !== resolvedId) return
      try {
        require.resolve('emreditor/assessment-demo')
      } catch (error) {
        const code = (error as { code?: string }).code
        if (code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') throw error
        return 'export function createAssessmentPlugins() { return [] }'
      }
      return 'export { createAssessmentPlugins } from "emreditor/assessment-demo"'
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), assessmentModule()],
  resolve: { dedupe: ['react', 'react-dom'] },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  build: { sourcemap: false },
})
