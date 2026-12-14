import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const archive = fileURLToPath(new URL('../.local/emreditor.tgz', import.meta.url))
const requiredExports = ['.', './styles.css']
const requiredApi = [
  'createDefaultDocumentData',
  'createLocalDocumentRepository',
  'DocumentOutline',
  'EditorToolbar',
  'EmrConfigProvider',
  'EmrEditor',
  'EmrEditorProvider',
  'AddProgressNoteDialog',
  'EmrTree',
  'EmrTreeContextMenu',
  'LoadDocumentDialog',
  'QualityControlPanel',
  'ROLE_OPTIONS',
  'SaveDocumentDialog',
  'TemplateSelectorDialog',
  'useCurrentUser',
  'useEmrRecordTree',
  'useWorkMode',
  'WORK_MODE_OPTIONS',
]

function tar(...args) {
  const result = spawnSync('tar', [...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  if (result.error || result.status !== 0) {
    throw new Error('无法读取安装包。请确认文件是有效的 npm .tgz，且系统可以运行 tar。')
  }
  return result.stdout
}

try {
  if (!existsSync(archive)) {
    throw new Error('将获得授权的 emreditor 安装包保存为 .local/emreditor.tgz，再运行 pnpm run setup。')
  }

  const files = tar('-tf', archive).split(/\r?\n/).filter(Boolean)
  const exposedFiles = files.some(file => /(?:^|\/)(?:src|sources|vendor)\/|\.map$/i.test(file) ||
    (/\.(?:[cm]?ts|tsx|jsx)$/i.test(file) && !/\.d\.[cm]?ts$/i.test(file)))
  if (exposedFiles) {
    throw new Error('安装包含源码或独立 Source Map，请向授权渠道获取已清理的分发包。')
  }

  const manifest = JSON.parse(tar('-xOf', archive, 'package/package.json'))
  if (manifest.name !== 'emreditor' || !requiredExports.every(key => manifest.exports?.[key])) {
    throw new Error('安装包与工作台不兼容。需要包含主入口和样式入口的 emreditor 分发包。')
  }

  const assets = files.filter(file => /\.(?:[cm]?js|css)$/i.test(file))
  if (assets.length && /sourceMappingURL\s*=\s*data:/i.test(tar('-xOf', archive, ...assets))) {
    throw new Error('安装包含内联 Source Map，请向授权渠道获取已清理的分发包。')
  }

  if (process.argv.includes('--installed')) {
    const require = createRequire(import.meta.url)
    let declaration
    try {
      const installedManifest = require.resolve('emreditor/package.json')
      const installed = JSON.parse(readFileSync(installedManifest, 'utf8'))
      const types = installed.exports['.'].types ?? installed.types
      declaration = readFileSync(resolve(dirname(installedManifest), types), 'utf8')
      require.resolve('emreditor/styles.css')
    } catch {
      throw new Error('找不到组件的类型或样式。请先运行 pnpm run setup 安装兼容的分发包。')
    }
    const missingApi = requiredApi.filter(name => !new RegExp(`\\b${name}\\b`).test(declaration))
    if (missingApi.length) {
      throw new Error(`当前组件包缺少工作台所需接口：${missingApi.join('、')}。请更换兼容的分发包并运行 pnpm run setup。`)
    }
  }
} catch (error) {
  console.error(`[EMRKit] ${error.message}`)
  process.exitCode = 1
}
