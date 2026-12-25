import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'

import { searchContent } from '../../content/search'
import type { SearchResult } from '../../content/search'
import { sharedLessons } from '../../content/sharedLessons'
import './Search.css'

function highlightKeyword(text: string, query: string) {
  if (!query.trim()) {
    return text
  }

  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

  const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'))

  return parts.map((part, index) => {
    if (part.toLowerCase() === query.toLowerCase()) {
      return (
        <strong key={index}>{part}</strong>
      )
    }

    return <span key={index}>{part}</span>
  })
}

const categoryLabels: Record<string, string> = {
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
  web: 'Web Development',
  databases: 'Databases',
  'electronics-and-it-basics': 'Electronics & IT Basics',
}

function getPlacement(result: SearchResult) {
  if (result.category !== 'shared') return result
  const placements = sharedLessons.filter(p => p.slug.endsWith(result.slug))
  return placements.find(p => p.category === 'electronics-and-it-basics') ?? placements[0] ?? result
}

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams()
  const queryFromUrl = searchParams.get('q') ?? ''

  const [searchInput, setSearchInput] = useState(queryFromUrl)
  const [results, setResults] = useState<SearchResult[]>(() => searchContent(queryFromUrl))

  useEffect(() => {
    document.title = 'Search Tutorials'
  }, [])

  useEffect(() => {
    setSearchInput(queryFromUrl)
    setResults(searchContent(queryFromUrl))
  }, [queryFromUrl])

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const query = searchInput.trim()

    if (!query) {
      setSearchParams({})
      return
    }

    setSearchParams({ q: query })
  }

  return (
    <>
      <section className="cp-hero cp-intro cp-slim cp-pad cp-search-hero">
        <h1 className="cp-h1">Search tutorials</h1>
        <form className="cp-find" role="search" onSubmit={handleSearch}>
          <input type="search" name="q" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search tutorials" aria-label="Search tutorials" />
          {searchInput && <button type="button" className="cp-find-clear" onClick={() => { setSearchInput(''); setSearchParams({}) }} aria-label="Clear search">×</button>}
          <button type="submit">Search</button>
        </form>
      </section>

      <section className="cp-pad cp-results">
        {queryFromUrl ? (
          <p className="cp-results-summary">
            <span>Results for <strong>"{queryFromUrl}"</strong></span>
            <span>{results.length} {results.length === 1 ? 'result' : 'results'}</span>
          </p>
        ) : (
          <p className="cp-results-message">No results found.</p>
        )}

        {queryFromUrl && results.length === 0 && (
          <p className="cp-results-message">No results found for <strong>"{queryFromUrl}"</strong>.</p>
        )}

        {results.length > 0 && (
          <div className="cp-results-list">
            {results.map((result, index) => (
              <Link key={`${result.path}-${result.type}-${index}`} to={`/tutorials/${getPlacement(result).category}/${getPlacement(result).slug}`} className="cp-result" state={result.anchor}>
                <span className="cp-result-pills">
                  <span className="cp-result-type">{result.type === 'title' ? 'Lesson' : result.type === 'heading' ? 'Header' : 'Content'}</span>
                  {result.category !== 'shared' && (
                    <span className={`cp-result-category cp-result-category-${result.category}`}>{categoryLabels[result.category]}</span>
                  )}
                </span>
                <h2>{result.title}</h2>
                {result.type != 'title' ? <p>{highlightKeyword(result.excerpt, queryFromUrl)}</p> : null}
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  )
}
