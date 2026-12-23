import type { ComponentType } from 'react'

export type Lesson = { default: ComponentType }
type CachedLoad = Promise<Lesson> & { status?: string; value?: Lesson }

// status/value let React's use() read an already loaded lesson without suspending
export function cached(load: () => Promise<Lesson>) {
  let promise: CachedLoad | undefined
  return () => {
    if (!promise) {
      const current: CachedLoad = load()
      promise = current
      current.then(value => Object.assign(current, { status: 'fulfilled', value }), () => { promise = undefined })
    }
    return promise
  }
}

const ProgrammingBasics = { load: cached(() => import('./shared/programming-basics.mdx')) }
const MySQLDatabaseAccess = { load: cached(() => import('./shared/mysql-database-access-in-php.mdx')) }
const DesignPatternsSummary = { load: cached(() => import('./shared/design-patterns-summary.mdx')) }

type SharedPlacement = {
  category: string
  section: string
  slug: string
  order: number
  title: string
  load: () => Promise<Lesson>
}

export const sharedLessons: SharedPlacement[] = [
  { category: 'python', section: 'basic', slug: 'programming-basics', order: 1, title: 'Programming basics', ...ProgrammingBasics },
  { category: 'cpp', section: 'basic', slug: 'programming-basics', order: 1, title: 'Programming basics', ...ProgrammingBasics },
  { category: 'java', section: 'basic', slug: 'programming-basics', order: 1, title: 'Programming basics', ...ProgrammingBasics },
  { category: 'web', section: 'JavaScript', slug: 'programming-basics', order: 1, title: 'Programming basics', ...ProgrammingBasics },
  { category: 'electronics-and-it-basics', section: 'programming-and-operating-systems', slug: 'programming-basics', order: 1, title: 'Programming basics', ...ProgrammingBasics },
  { category: 'databases', section: 'MySQL', slug: 'mysql-database-access-in-php', order: 15, title: 'Database access in PHP', ...MySQLDatabaseAccess },
  { category: 'web', section: 'PHP', slug: 'mysql-database-access-in-php', order: 3, title: 'MySQL database access', ...MySQLDatabaseAccess },
  { category: 'java', section: 'design-patterns', slug: 'java-design-patterns-summary', order: 5, title: 'Design patterns summary', ...DesignPatternsSummary },
  { category: 'python', section: 'design-patterns', slug: 'python-design-patterns-summary', order: 5, title: 'Design patterns summary', ...DesignPatternsSummary },
]