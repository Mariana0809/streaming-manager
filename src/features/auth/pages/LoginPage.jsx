import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthProvider'
import { useTheme } from '../../../components/ThemeProvider'
import { supabase } from '../../../lib/supabaseClient'
import Field from '../../../components/Field'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import Spinner from '../../../components/Spinner'
import { IconMail, IconLock } from '../../../components/icons'
import { getFriendlyError } from '../../../utils/errors'
import mstreamLogo from '../../../assets/mstream-logo.svg'

// Franja de color en diagonal detrás de la tarjeta, con los mismos tonos
// del logo (en vez del rosa liso del diseño de referencia). El color de base
// no puede ir por Tailwind (es un `style` inline), así que hay una versión
// para cada tema y se elige según `theme`.
const diagonalPatternLight = {
  clipPath: 'polygon(0 0, 58% 0, 42% 100%, 0 100%)',
  backgroundColor: '#F3F4F6',
  backgroundImage:
    'repeating-linear-gradient(45deg, rgba(17,24,39,0.05) 0, rgba(17,24,39,0.05) 1px, transparent 1px, transparent 14px)',
}

const diagonalPatternDark = {
  clipPath: 'polygon(0 0, 58% 0, 42% 100%, 0 100%)',
  backgroundColor: '#0B0F19',
  backgroundImage:
    'repeating-linear-gradient(45deg, rgba(255,255,255,0.04) 0, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 14px)',
}

const diagonalPatternColor = {
  clipPath: 'polygon(58% 0, 100% 0, 100% 100%, 42% 100%)',
  backgroundImage:
    'linear-gradient(135deg, #FF2FD5 0%, #B52CFF 34%, #425BFF 68%, #11D9FF 100%), repeating-linear-gradient(45deg, rgba(255,255,255,0.08) 0, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 14px)',
  backgroundBlendMode: 'overlay',
}

function LoginPage() {
  const { user } = useAuth()
  const { theme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  if (user) {
    return <Navigate to={location.state?.from ?? '/dashboard'} replace />
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    setIsSubmitting(false)
    if (error) {
      // Credenciales mal cargadas y "no hay servidor" se ven igual desde acá,
      // pero el consejo para el usuario es distinto en cada caso.
      setError(error.status === 400 ? 'Email o contraseña incorrectos.' : getFriendlyError(error))
      return
    }

    navigate(location.state?.from ?? '/dashboard', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gray-100 px-4 dark:bg-gray-950">
      <div className="absolute inset-0" style={theme === 'dark' ? diagonalPatternDark : diagonalPatternLight} aria-hidden="true" />
      <div className="absolute inset-0" style={diagonalPatternColor} aria-hidden="true" />

      <div className="relative w-full max-w-md">
        <div className="relative rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-900">
          <div className="flex justify-center">
            <img src={mstreamLogo} alt="MStream" className="mx-auto h-16 w-auto" />
          </div>

          <h1 className="mt-6 text-center text-xl font-bold text-gray-900 dark:text-gray-50">¡Bienvenido!</h1>
          <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">Inicie sesión para continuar.</p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <Field label="Email">
              <IconInput
                icon={IconMail}
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                placeholder="nombre@email.com"
              />
            </Field>

            <Field label="Contraseña">
              <IconInput
                icon={IconLock}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                placeholder="Contraseña"
              />
            </Field>

            {error && <p className="text-sm text-red-500 dark:text-red-400">{error}</p>}

            <Button type="submit" disabled={isSubmitting} className="mt-2">
              {isSubmitting && <Spinner />}
              {isSubmitting ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
