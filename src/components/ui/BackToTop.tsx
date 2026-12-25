import { useEffect, useState } from 'react'

const scrolledDown = () => scrollY > innerHeight * .6

function BackToTop() {
    const [shown, setShown] = useState(scrolledDown)

    useEffect(() => {
        const update = () => setShown(scrolledDown())
        window.addEventListener('scroll', update, { passive: true })
        return () => window.removeEventListener('scroll', update)
    }, [])

    const scrollUp = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })

    return (
        <button className={`cp-up${shown ? ' cp-on' : ''}`} type="button" onClick={scrollUp} aria-label="Back to the top">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
        </button>
    )
}

export default BackToTop
