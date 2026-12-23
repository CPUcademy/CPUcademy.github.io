import { useParams, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { tutorialPages, preload, preloadCourse } from '../../content'
import courses from '../../content/websiteData/courses.json'
import { SECTION_ORDER, sectionTitle } from '../../content/sections'
import './TutorialCategory.css'

function TutorialCategory() {
  const { category } = useParams<{ category: string }>()
  const course = courses.find(course => course.slug === category)

  useEffect(() => {
    if (category) document.title = course?.title ?? sectionTitle(category)
  }, [category, course])

  useEffect(() => preloadCourse(category), [category])

  if (!category) return null

  const pagesInCategory = tutorialPages.filter(p => p.category === category)
  const sections = (SECTION_ORDER[category] ?? [])
    .map(section => ({ section, items: pagesInCategory.filter(p => p.section === section).sort((a, b) => a.order - b.order) }))
    .filter(({ items }) => items.length > 0)
  const lessonCount = sections.reduce((sum, { items }) => sum + items.length, 0)

  return (
    <>
      <section className="cp-hero cp-intro cp-pad">
        <div>
          <h1 className="cp-h1">{course?.title ?? sectionTitle(category)}</h1>
          <p className="cp-p">{lessonCount} lessons in {sections.length} sections</p>
        </div>
        {course && <span className="cp-tile"><img src={`/${course.folder}/${course.slug}-icon.png`} alt="" /></span>}
      </section>
      <section className="cp-pad cp-hold">
        <div className="cp-parts" key={category}>
          {sections.map(({ section, items }, i) => (
            <section className="cp-part" key={section} style={{ '--i': Math.min(i, 5) } as React.CSSProperties}>
              <div>
                <h2>{sectionTitle(section)}</h2>
                <span className="cp-count">{items.length} lessons</span>
              </div>
              <ol className="cp-list">
                {items.map(item => <li key={item.slug}><Link to={`/tutorials/${category}/${item.slug}`} {...preload(item)}>{item.title}</Link></li>)}
              </ol>
            </section>
          ))}
        </div>
      </section>
    </>
  )
}

export default TutorialCategory
