import { Link } from "react-router-dom"

function Footer() {
    return (
        <footer className="cp-end cp-pad">
            <span>Copyright &copy; CPUcademy. All rights reserved.</span>
            <Link className="cp-nv" to="/license-and-sources">License &amp; Sources</Link>
            <Link className="cp-nv" to="/about-me">Made by Tymoteusz Kołodziejczyk</Link>
        </footer>
    )
}

export default Footer
