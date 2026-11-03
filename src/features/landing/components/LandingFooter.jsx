import { Link } from 'react-router-dom'
import mstreamLogo from '../../../assets/mstream-logo.svg'

function LandingFooter() {
  return (
    <footer className="mt-10 border-t border-gray-200/70 dark:border-violet-500/15">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
        <img src={mstreamLogo} alt="MStream" className="h-8 w-auto" />
        <p className="text-sm text-gray-500 dark:text-gray-400">
          © {new Date().getFullYear()} MStream. Todos los derechos reservados.
        </p>
        <Link
          to="/login"
          className="text-sm font-semibold text-gray-500 transition hover:text-violet-700 dark:text-gray-400 dark:hover:text-violet-300"
        >
          Acceso administrativo
        </Link>
      </div>
    </footer>
  )
}

export default LandingFooter
