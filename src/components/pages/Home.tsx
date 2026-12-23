import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import courses from "../../content/websiteData/courses.json"
import { getCategorySequence } from "../../content"
import { SECTION_ORDER, sectionTitle } from "../../content/sections"
import "./Home.css"

function Home() {
    const navigate = useNavigate()
    const [query, setQuery] = useState('')

    useEffect(() => {
        document.title = 'CPUcademy'
    }, [])

    const search = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const q = query.trim()
        navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
    }

    return (
        <>
            <section className="cp-hero cp-lead cp-pad">
                <div>
                    <h1 className="cp-h1">CPUcademy</h1>
                    <p className="cp-p">Free, self-made tutorials and notes on Python, Java, C++, web development, databases and overall IT.</p>
                </div>
                <form className="cp-find" role="search" onSubmit={search}>
                    <input type="search" name="q" placeholder="Search tutorials" aria-label="Search tutorials" value={query} onChange={e => setQuery(e.target.value)} />
                    {query && <button type="button" className="cp-find-clear" onClick={() => setQuery('')} aria-label="Clear search">×</button>}
                    <button type="submit">Search</button>
                </form>
            </section>
            <section className="cp-pad cp-hold">
                <div className="cp-shelf">
                    {courses.map((course, i) => (
                        <Link className="cp-course" to={`/tutorials/${course.slug}`} style={{ '--cp-tone': course.tone, '--i': i } as React.CSSProperties} key={course.slug}>
                            <div className="cp-course-row">
                                <img src={`/${course.folder}/${course.slug}-icon.png`} alt="" />
                                <span className="cp-count">{getCategorySequence(course.slug).length} lessons</span>
                            </div>
                            <h2>{course.title}</h2>
                            <p>{SECTION_ORDER[course.slug].map(sectionTitle).join(', ')}</p>
                        </Link>
                    ))}
                </div>
            </section>
        </>
    )
}

export default Home
