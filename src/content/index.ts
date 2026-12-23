import lessonMeta from 'virtual:lesson-meta'
import { SECTION_ORDER } from './sections'
import { cached, sharedLessons, type Lesson } from './sharedLessons'

export type TutorialPage = {
  category: string
  section: string
  slug: string
  title: string
  order: number
  load: () => Promise<Lesson>
}

const modules = import.meta.glob<Lesson>('./**/*.mdx')

export const tutorialPages: TutorialPage[] = [Object.entries(modules).map(([path, load]) => {
  const [, category, section, filename] = path.replace('.mdx', '').split('/')
  return { category, section, slug: filename, ...lessonMeta[path], load: cached(load) }
}), ...sharedLessons].flat()

export function findPage(category?: string, topic?: string, slug?: string) {
  return topic
    ? tutorialPages.find(p => p.category === category && p.section === topic && p.slug === slug)
    : tutorialPages.find(p => p.category === category && p.slug === slug)
}

export const preload = (page: TutorialPage) => ({ onPointerEnter: page.load, onFocus: page.load })

export function preloadCourse(category?: string) {
  const timer = setTimeout(() => tutorialPages.forEach(p => { if (p.category === category) p.load() }), 300)
  return () => clearTimeout(timer)
}

export function getCategorySequence(category: string): TutorialPage[] {
  const sectionsForCategory = SECTION_ORDER[category] ?? []
  const pagesInCategory = tutorialPages.filter(p => p.category === category)

  const sequence: TutorialPage[] = []
  for (const section of sectionsForCategory) {
    const items = pagesInCategory
      .filter(p => p.section === section)
      .sort((a, b) => a.order - b.order)
    sequence.push(...items)
  }
  return sequence
}

export function getNextPage(current: TutorialPage): TutorialPage | null {
  const sequence = getCategorySequence(current.category)
  const currentIndex = sequence.findIndex(p => p.slug === current.slug)
  if (currentIndex === -1 || currentIndex === sequence.length - 1) return null
  return sequence[currentIndex + 1]
}

export function getPreviousPage(current: TutorialPage): TutorialPage | null {
  const sequence = getCategorySequence(current.category)
  const currentIndex = sequence.findIndex(p => p.slug === current.slug)
  if (currentIndex <= 0) return null
  return sequence[currentIndex - 1]
}