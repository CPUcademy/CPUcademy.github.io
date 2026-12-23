import { Link } from "react-router-dom"

function Footer() {
    return (
        <footer className="cp-end cp-pad">
            <span>Copyright &copy; CPUcademy. All rights reserved.</span>
            <Link className="cp-nv" to="/license-and-sources">License &amp; Sources</Link>
            <span>Made by Tymoteusz Kołodziejczyk</span>
        </footer>
    )
}

export default Footer
