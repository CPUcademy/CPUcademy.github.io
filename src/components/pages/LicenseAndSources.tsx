import { useEffect } from 'react'
import sources from '../../content/websiteData/sources.json'
import './LicenseAndSources.css'

type Source = { prefix?: string, label: string, url: string }
const sourcesTyped = sources as Source[]

function LicenseAndSources() {
  useEffect(() => {
    document.title = 'License & Sources'
  }, [])

  return (
    <>
      <section className="cp-hero cp-intro cp-slim cp-pad">
        <h1 className="cp-h1">License &amp; Sources</h1>
      </section>
      <section className="cp-pad cp-notes">
        <section className="cp-note">
          <h2>Terms &amp; Conditions</h2>
          <p>By using this website, you agree not to reproduce, duplicate, copy, sell, resell, or exploit any portion of the website's educational content. It shall be used only for educational purposes. Copying for profitable or commercial use is strictly forbidden. The website code itself is on the Apache License 2.0.</p>
        </section>
        <section className="cp-note">
          <h2>Sources</h2>
          <p>Some quotes, images, and icons come from different websites:</p>
          <ul>
            {sourcesTyped.map((source) => (
              <li key={source.url + source.label + (source.prefix ?? '')}>
                {source.prefix && `${source.prefix} `}
                <a href={source.url} target="_blank" rel="noreferrer">{source.label}</a>
              </li>
            ))}
          </ul>
        </section>
      </section>
    </>
  )
}

export default LicenseAndSources
