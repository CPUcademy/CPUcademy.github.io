import { Link, useLocation, useNavigate, useParams, type NavigateFunction } from 'react-router-dom'
import { Suspense, use, useEffect, useRef, type MouseEvent, type RefObject } from 'react'
import { tutorialPages, getNextPage, getPreviousPage, findPage, preload, type TutorialPage } from '../../content'
import type { SearchAnchor } from '../../content/search'
import { sectionTitle } from '../../content/sections'
import courses from '../../content/websiteData/courses.json'
import './TutorialCategory.css'
import './TutorialLesson.css'

function scrollToAnchor(root: HTMLElement, anchor: SearchAnchor) {
  const normalize = (s: string) => s.replace(/\s+/g, '').toLowerCase()
  const positions: [Text, number][] = []
  let text = ''
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)

  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    for (let i = 0; i < node.data.length; i++) {
      if (/\s/.test(node.data[i])) continue
      text += node.data[i].toLowerCase()
      positions.push([node, i])
    }
  }

  const query = normalize(anchor.query)
  const before = normalize(anchor.before)
  const after = normalize(anchor.after)
  const candidates: [string, number][] = [[before + query + after, before.length], [query + after, 0], [before + query, before.length], [query, 0]]
  let start = -1

  for (const [needle, offset] of candidates) {
    const index = text.indexOf(needle)
    if (index !== -1) {
      start = index + offset
      break
    }
  }

  if (start === -1 || !query) return

  const [endNode, endOffset] = positions[start + query.length - 1]
  const range = document.createRange()
  range.setStart(...positions[start])
  range.setEnd(endNode, endOffset + 1)
  range.startContainer.parentElement?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  CSS.highlights?.set('search', new Highlight(range))
}

const arrow = <i aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></i>

function copyCode(e: MouseEvent) {
  const button = (e.target as Element).closest('[data-cp-copy]')
  const code = button?.closest('figure')?.querySelector('code')
  if (!button || !code) return
  const text = [...code.querySelectorAll('[data-line]')].map(line => line.textContent).join('\n')
  const copied = navigator.clipboard?.writeText(text) ?? Promise.reject()
  copied.then(() => {
    button.textContent = 'Copied'
    setTimeout(() => { button.textContent = 'Copy' }, 1500)
  }, () => getSelection()?.selectAllChildren(code))
}

// Through the router, which would otherwise answer the browser's own jump by restoring an old scroll position.
// Smooth only for this click: a permanent smooth scroll would also animate refreshes and page changes.
function smoothJump(e: MouseEvent, navigate: NavigateFunction) {
  const hash = (e.target as Element).closest('a[href^="#"]')?.getAttribute('href')
  if (!hash || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  const { style } = document.documentElement
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) style.scrollBehavior = 'smooth'
  Promise.resolve(navigate({ hash }, { flushSync: true })).finally(() => style.removeProperty('scroll-behavior'))
}

function SearchJump({ root }: { root: RefObject<HTMLElement | null> }) {
  const location = useLocation()

  useEffect(() => {
    CSS.highlights?.delete('search')
    const anchor = location.state as SearchAnchor | null
    if (anchor?.query && root.current) scrollToAnchor(root.current, anchor)
  }, [location.key, root])

  return null
}

function LessonContent({ page }: { page: TutorialPage }) {
  const { default: Content } = use(page.load())
  return <Content />
}

const bySortOrder = (a: TutorialPage, b: TutorialPage) => a.order - b.order

function TutorialLesson() {
  const { category, topic, slug } = useParams<{ category: string; topic?: string; slug: string }>()
  const navigate = useNavigate()
  const contentRef = useRef<HTMLElement>(null)

  const page = findPage(category, topic, slug)

  useEffect(() => {
    if (page) document.title = page.title
  }, [page])

  const next = page && (topic ? tutorialPages.filter(p => p.category === category && p.section === page.section && p.order > page.order).sort(bySortOrder)[0] ?? null : getNextPage(page))
  const previous = page && (topic ? tutorialPages.filter(p => p.category === category && p.section === page.section && p.order < page.order).sort(bySortOrder).at(-1) ?? null : getPreviousPage(page))

  useEffect(() => {
    next?.load()
    previous?.load()
  }, [next, previous])

  if (!page || !category) return <section className="cp-pad cp-lesson cp-missing"><p>Lesson not found.</p></section>

  const parent = topic ? tutorialPages.find(p => p.category === category && p.slug === topic) : undefined
  const subLessons = topic ? [] : tutorialPages.filter(p => p.category === category && p.section === page.slug).sort(bySortOrder)
  const siblings = tutorialPages.filter(p => p.category === category && p.section === page.section).sort(bySortOrder)
  const base = `/tutorials/${category}${topic ? `/${topic}` : ''}`
  const courseTitle = courses.find(course => course.slug === category)?.title ?? sectionTitle(category)

  return (
    <>
      <section className="cp-hero cp-intro cp-slim cp-pad">
        <div>
          <nav className="cp-crumb" aria-label="Breadcrumb">
            <Link className="cp-nv" to={`/tutorials/${category}`}>{courseTitle}</Link>
            <span aria-hidden="true">/</span>
            <span>{sectionTitle(parent?.section ?? page.section)}</span>
            {parent && <><span aria-hidden="true">/</span><Link className="cp-nv" to={`/tutorials/${category}/${parent.slug}`}>{parent.title}</Link></>}
          </nav>
          <h1 className="cp-h1">{page.title}</h1>
        </div>
      </section>
      <Suspense fallback={<div className="cp-wait" />} key={`${category}/${topic}/${slug}`}>
      <section className="cp-pad cp-lesson">
        <aside className="cp-side">
          <h2>{parent?.title ?? sectionTitle(page.section)}</h2>
          <ol>
            {siblings.map(p => <li key={p.slug}><Link to={`${base}/${p.slug}`} {...preload(p)} aria-current={p.slug === page.slug ? 'page' : undefined}>{p.title}</Link></li>)}
          </ol>
        </aside>
        <div>
          <article className="cp-text" ref={contentRef} onClick={e => { copyCode(e); smoothJump(e, navigate) }}><LessonContent page={page} /><SearchJump root={contentRef} /></article>
          {subLessons.length > 0 && (
            <section className="cp-part cp-sub">
              <div>
                <h2>Lessons</h2>
                <span className="cp-count">{subLessons.length} lessons</span>
              </div>
              <ol className="cp-list">
                {subLessons.map(sub => <li key={sub.slug}><Link to={`/tutorials/${category}/${page.slug}/${sub.slug}`} {...preload(sub)}>{sub.title}</Link></li>)}
              </ol>
            </section>
          )}
          {(previous || next) && (
            <nav className="cp-turn" aria-label="Lessons">
              {previous && <Link className="cp-prev" to={`${base}/${previous.slug}`}>{arrow}<span>Previous lesson</span><b>{previous.title}</b></Link>}
              {next && <Link className="cp-next" to={`${base}/${next.slug}`}><span>Next lesson</span>{arrow}<b>{next.title}</b></Link>}
            </nav>
          )}
        </div>
      </section>
      </Suspense>
    </>
  )
}

export default TutorialLesson
