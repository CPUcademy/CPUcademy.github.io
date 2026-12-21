import { defineConfig, type Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { globSync, readFileSync, readdirSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeRaw from 'rehype-raw'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { languageCategoryTransformer } from './src/keyword-colors.js'

const publicPrecache = [
  '/manifest.webmanifest',
  '/favicon.png',
  '/icons/main/logo.png',
  '/icons/main/app-icon-192.png',
  '/icons/main/app-icon-512.png',
  '/css/fontello.css',
  '/font/css/all.min.css',
  '/font/fontello.woff2',
  ...readdirSync('public/font/webfonts').filter(file => file.endsWith('.woff2')).map(file => `/font/webfonts/${file}`),
]

// Lesson titles and order without pulling every lesson body into the main bundle.
function lessonMeta(): Plugin {
  const id = 'virtual:lesson-meta'
  return {
    name: 'lesson-meta',
    resolveId: source => source === id ? `\0${id}` : undefined,
    load(loaded) {
      if (loaded !== `\0${id}`) return
      const meta = Object.fromEntries(globSync('**/*.mdx', { cwd: 'src/content' }).map(file => {
        const frontmatter = readFileSync(`src/content/${file}`, 'utf-8').match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? ''
        const title = frontmatter.match(/^title:\s*"?(.*?)"?\s*$/m)?.[1]
        if (!title) this.error(`Missing title in ${file}`)
        return [`./${file.replaceAll('\\', '/')}`, { title, order: Number(frontmatter.match(/^order:\s*(.+)$/m)?.[1] ?? 0) }]
      }))
      return `export default ${JSON.stringify(meta)}`
    },
    hotUpdate({ type, file, modules }) {
      const meta = this.environment.moduleGraph.getModuleById(`\0${id}`)
      if (meta && type !== 'update' && file.endsWith('.mdx')) return [...modules, meta]
    },
  }
}

function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const bundleFiles = Object.keys(bundle).filter(file => file !== 'index.html')
      const precache = ['/index.html', ...publicPrecache, ...bundleFiles.map(file => `/${file}`)]
      const hash = createHash('sha256')
      for (const file of bundleFiles) hash.update(file)
      hash.update(readFileSync('index.html'))
      for (const file of publicPrecache) hash.update(readFileSync(`public${file}`))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('src/sw.js', 'utf-8').replace('__CACHE__', `cpucademy-${hash.digest('hex').slice(0, 12)}`).replace('__PRECACHE__', JSON.stringify(precache)) })
    },
  }
}

export default defineConfig({
  base: '/',

  plugins: [
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter],
        rehypePlugins: [
          [
            rehypeRaw,
            {
              passThrough: [
                'mdxjsEsm',
                'mdxJsxFlowElement',
                'mdxJsxTextElement',
                'mdxFlowExpression',
                'mdxTextExpression',
              ],
            },
          ],
          [rehypePrettyCode, { theme: 'github-dark', transformers: [languageCategoryTransformer] }],
        ],
      }),
    },
    react({ include: /\.(jsx|js|tsx|ts)$/ }),
    lessonMeta(),
    serviceWorker(),
  ],
})