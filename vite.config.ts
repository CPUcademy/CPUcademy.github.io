import { defineConfig, type Plugin } from 'vite'
import { createHash } from 'node:crypto'
import { globSync, readFileSync, readdirSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import mdx from '@mdx-js/rollup'
import rehypePrettyCode from 'rehype-pretty-code'
import rehypeRaw from 'rehype-raw'
import remarkFrontmatter from 'remark-frontmatter'
import remarkMdxFrontmatter from 'remark-mdx-frontmatter'
import { languageCategoryTransformer, lightThemeTransformer } from './src/keyword-colors.js'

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

const codeLanguages: Record<string, [string, string?]> = {
  python: ['Python', 'python'], java: ['Java', 'java'], cpp: ['C++', 'cpp'], sql: ['SQL', 'mysql'], mysql: ['MySQL', 'mysql'],
  javascript: ['JavaScript', 'javascript'], typescript: ['TypeScript', 'typescript'], css: ['CSS', 'css'], php: ['PHP'], html: ['HTML', 'html'],
  kotlin: ['Kotlin', 'kotlin'], json: ['JSON'], xml: ['XML'], text: ['Text'], plaintext: ['Text'], txt: ['Text'],
}

type HastNode = { type: string, tagName?: string, value?: string, properties?: Record<string, unknown>, children?: HastNode[] }
const element = (tagName: string, properties: Record<string, unknown>, children: HastNode[] = []): HastNode => ({ type: 'element', tagName, properties, children })

// Title bar with icon, language name and a Copy button above every highlighted block; TutorialLesson handles the clicks.
function codeTitleBar() {
  const visit = (node: HastNode) => node.children?.forEach(child => {
    if (child.tagName !== 'figure' || !child.properties || !('data-rehype-pretty-code-figure' in child.properties)) return visit(child)
    const pre = child.children?.find(c => c.tagName === 'pre')
    if (!pre?.properties) return
    const language = String(pre.properties['data-language'] ?? pre.properties.dataLanguage ?? 'text')
    const [name, icon] = codeLanguages[language] ?? [language.toUpperCase()]
    delete pre.properties.style
    child.properties.className = ['cp-code']
    child.children?.unshift(element('figcaption', {}, [
      ...(icon ? [element('img', { src: `/icons/skills/${icon}-icon.png`, alt: '' })] : []),
      { type: 'text', value: name },
      element('button', { type: 'button', dataCpCopy: '' }, [{ type: 'text', value: 'Copy' }]),
    ]))
  })
  return visit
}

function serviceWorker(): Plugin {
  return {
    name: 'service-worker',
    apply: 'build',
    generateBundle(_, bundle) {
      const bundleFiles = Object.keys(bundle).filter(file => file !== 'index.html')
      const shell = bundleFiles.filter(file => { const output = bundle[file]; return output.type === 'asset' || !output.isDynamicEntry })
      const precache = ['/index.html', ...publicPrecache, ...shell.map(file => `/${file}`)]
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

  server: {warmup: {clientFiles: ['./src/content/**/*.mdx']}},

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
          [rehypePrettyCode, { theme: 'github-dark', transformers: [languageCategoryTransformer, lightThemeTransformer] }],
          codeTitleBar,
        ],
      }),
    },
    react({ include: /\.(jsx|js|tsx|ts)$/ }),
    lessonMeta(),
    serviceWorker(),
  ],
})