import { Link, useLocation } from 'react-router-dom'
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import './Layout.css'

type InstallPromptEvent = Event & { prompt: () => Promise<void> }

const tutorialLinks = [
    ['/tutorials/python', 'Python'],
    ['/tutorials/java', 'Java'],
    ['/tutorials/cpp', 'C++'],
    ['/tutorials/web', 'Web'],
    ['/tutorials/databases', 'Databases'],
    ['/tutorials/electronics-and-it-basics', 'Electronics & IT'],
]

function Navbar() {
    const { pathname } = useLocation()
    const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
    const [open, setOpen] = useState(false)
    const [hot, setHot] = useState('')
    const barRef = useRef<HTMLElement>(null)
    const twinRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const handlePrompt = (e: Event) => { e.preventDefault(); setInstallPrompt(e as InstallPromptEvent) }
        const handleInstalled = () => setInstallPrompt(null)
        window.addEventListener('beforeinstallprompt', handlePrompt)
        window.addEventListener('appinstalled', handleInstalled)
        return () => {
            window.removeEventListener('beforeinstallprompt', handlePrompt)
            window.removeEventListener('appinstalled', handleInstalled)
        }
    }, [])

    // Close without animation, in the same frame the new page appears, so the old page never shows through.
    const close = () => {
        const bar = barRef.current
        if (!bar?.matches('.cp-open, [data-hidden]')) return
        bar.dataset.snap = ''
        bar.removeAttribute('data-hidden')
        requestAnimationFrame(() => requestAnimationFrame(() => delete bar.dataset.snap))
        setOpen(false)
    }
    const leave = (e: MouseEvent<HTMLAnchorElement>) => { if (e.currentTarget.pathname === pathname) close() }

    useLayoutEffect(() => {
        const bar = barRef.current
        const twin = twinRef.current
        if (!bar || !twin) return
        // While the edge between two sections runs through the bar, the twin in the colours of the lower one covers the part below the edge.
        const update = () => {
            const bottom = bar.offsetHeight
            const heroEnd = document.querySelector('.cp-hero')?.getBoundingClientRect().bottom ?? -Infinity
            const footerStart = document.querySelector('.cp-end')?.getBoundingClientRect().top ?? Infinity
            const toneAt = (y: number) => footerStart <= y ? 'dark' : heroEnd > y ? 'green' : 'light'
            const edge = [heroEnd, footerStart].find(y => y > 0 && y < bottom)
            bar.dataset.tone = toneAt(0)
            twin.hidden = edge === undefined
            if (edge === undefined) return
            twin.dataset.tone = toneAt(edge)
            twin.style.clipPath = `inset(${edge}px 0 0 0)`
        }
        let turnY = scrollY
        const narrow = matchMedia('(max-width: 1060px)')
        const scroll = () => {
            update()
            if (Math.abs(scrollY - turnY) < 8) return
            bar.toggleAttribute('data-hidden', narrow.matches && scrollY > turnY && scrollY > bar.offsetHeight)
            turnY = scrollY
        }
        close()
        update()
        queueMicrotask(update)
        const observer = new ResizeObserver(update)
        observer.observe(document.body)
        window.addEventListener('scroll', scroll, { passive: true })
        return () => {
            observer.disconnect()
            window.removeEventListener('scroll', scroll)
        }
    }, [pathname])

    useEffect(() => {
        if (!open) return
        const close = () => setOpen(false)
        const handlePointer = (e: PointerEvent) => { if (!barRef.current?.contains(e.target as Node)) close() }
        const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); buttonRef.current?.focus() } }
        document.addEventListener('pointerdown', handlePointer)
        document.addEventListener('keydown', handleKey)
        window.addEventListener('scroll', close, { passive: true })
        return () => {
            document.removeEventListener('pointerdown', handlePointer)
            document.removeEventListener('keydown', handleKey)
            window.removeEventListener('scroll', close)
        }
    }, [open])

    const logo = <><span><img src="/icons/main/logo.png" alt="" /></span>CPUcademy</>
    const current = (to: string) => pathname === to || pathname.startsWith(`${to}/`) ? 'page' : undefined
    const linkClass = (to: string) => `cp-nv${hot === to ? ' cp-hot' : ''}`

    return (
        <>
        <header ref={barRef} className={`cp-bar cp-pad${open ? ' cp-open' : ''}`} data-tone="light">
            <Link className="cp-logo" to="/" onClick={leave} aria-label="CPUcademy home">{logo}</Link>
            <button ref={buttonRef} className="cp-open-menu" type="button" aria-expanded={open} aria-controls="courses-menu" aria-label="Courses menu" onClick={() => setOpen(!open)}><i></i><i></i></button>
            <nav id="courses-menu" aria-label="Courses">
                {tutorialLinks.map(([to, label]) => (
                    <Link key={to} className={linkClass(to)} to={to} aria-current={current(to)} onClick={leave} onPointerEnter={e => { if (e.pointerType === 'mouse') setHot(to) }} onPointerLeave={() => setHot('')}>{label}</Link>
                ))}
                {installPrompt && <button className="cp-nv cp-install" type="button" onClick={() => { setOpen(false); installPrompt.prompt().then(() => setInstallPrompt(null)) }}>Install app</button>}
            </nav>
        </header>
        <div ref={twinRef} className="cp-bar cp-pad cp-twin" aria-hidden="true" inert hidden>
            <span className="cp-logo">{logo}</span>
            <span className="cp-open-menu"><i></i><i></i></span>
            <nav>{tutorialLinks.map(([to, label]) => <a key={to} className={linkClass(to)} aria-current={current(to)}>{label}</a>)}</nav>
        </div>
        </>
    )
}

export default Navbar
