import { Suspense, useLayoutEffect, useRef } from 'react'
import './App.css'
import BackToTop from './components/ui/BackToTop'
import Footer from './components/ui/Footer'
import Navbar from './components/ui/Navbar'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import usePageTracking from './hooks/usePageTracking'

function App() {
    const { pathname } = useLocation()
    const redesigned = ['/', '/search', '/license-and-sources'].includes(pathname) || pathname.startsWith('/tutorials/')

    usePageTracking()

    // On a refresh ScrollRestoration shows the top for one frame before it scrolls back: stay where the page already is
    const startY = useRef(scrollY)
    useLayoutEffect(() => {
        if (startY.current) window.scrollTo(0, startY.current)
    }, [])

    // Runs after ScrollRestoration: going back to the home page starts at the top, while reloading it keeps the position
    const lastPath = useRef(pathname)
    useLayoutEffect(() => {
        if (pathname !== lastPath.current) document.documentElement.dataset.glide = ''
        if (pathname === '/' && lastPath.current !== '/') window.scrollTo(0, 0)
        lastPath.current = pathname
    }, [pathname])

    return (
        <div id="wrapper">
            <Navbar />
            <BackToTop />
            <div id="content-wrapper" className="d-flex flex-column cp-page">
                <Suspense>
                    {redesigned
                        ? <main className="cp-root"><Outlet /></main>
                        : <div id="content" className="cp-plain"><div className="container-fluid"><div className="row"><Outlet /></div></div></div>}
                    <Footer />
                    <ScrollRestoration />
                </Suspense>
            </div>
        </div>
    )
}

export default App
