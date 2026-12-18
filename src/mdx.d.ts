declare module '*.mdx' {
  import type { ComponentType } from 'react'
  export const frontmatter: Record<string, unknown>
  const MDXComponent: ComponentType
  export default MDXComponent
}

declare module 'virtual:lesson-meta' {
  const meta: Record<string, { title: string, order: number }>
  export default meta
}
