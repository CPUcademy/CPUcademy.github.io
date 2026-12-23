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
    const barRef = useRef<HTMLElement>(null)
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
        if (!bar?.classList.contains('cp-open')) return
        bar.dataset.snap = ''
        requestAnimationFrame(() => requestAnimationFrame(() => delete bar.dataset.snap))
        setOpen(false)
    }
    const leave = (e: MouseEvent<HTMLAnchorElement>) => { if (e.currentTarget.pathname === pathname) close() }

    useLayoutEffect(() => {
        const bar = barRef.current
        if (!bar) return
        let live = true
        const update = () => {
            const bottom = bar.offsetHeight
            const hero = document.querySelector('.cp-hero')?.getBoundingClientRect()
            const footer = document.querySelector('.cp-end')?.getBoundingClientRect()
            bar.dataset.tone = footer && footer.top < bottom ? 'dark' : hero && hero.bottom > bottom ? 'green' : 'light'
        }
        const jump = () => {
            if (!live) return
            bar.style.transition = 'none'
            update()
            void getComputedStyle(bar).backgroundColor
            bar.style.removeProperty('transition')
        }
        let lastY = scrollY
        let turnY = scrollY
        const start = performance.now()
        const narrow = matchMedia('(max-width: 1060px)')
        const scroll = () => {
            if (performance.now() - start < 600 || Math.abs(scrollY - lastY) > innerHeight / 2) jump()
            else update()
            lastY = scrollY
            if (Math.abs(scrollY - turnY) < 8) return
            bar.toggleAttribute('data-hidden', narrow.matches && scrollY > turnY && scrollY > bar.offsetHeight)
            turnY = scrollY
        }
        bar.removeAttribute('data-hidden')
        close()
        jump()
        queueMicrotask(jump)
        const observer = new ResizeObserver(jump)
        observer.observe(document.body)
        window.addEventListener('scroll', scroll, { passive: true })
        return () => {
            live = false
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


    return (
        <header ref={barRef} className={`cp-bar cp-pad${open ? ' cp-open' : ''}`} data-tone="light">
            <Link className="cp-logo" to="/" onClick={leave} aria-label="CPUcademy home"><span><img src="/icons/main/logo.png" alt="" /></span>CPUcademy</Link>
            <button ref={buttonRef} className="cp-open-menu" type="button" aria-expanded={open} aria-controls="courses-menu" aria-label="Courses menu" onClick={() => setOpen(!open)}><i></i><i></i></button>
            <nav id="courses-menu" aria-label="Courses">
                {tutorialLinks.map(([to, label]) => (
                    <Link key={to} className="cp-nv" to={to} aria-current={pathname === to || pathname.startsWith(`${to}/`) ? 'page' : undefined} onClick={leave}>{label}</Link>
                ))}
                {installPrompt && <button className="cp-nv cp-install" type="button" onClick={() => { setOpen(false); installPrompt.prompt().then(() => setInstallPrompt(null)) }}>Install app</button>}
            </nav>
        </header>
    )
}

export default Navbar
