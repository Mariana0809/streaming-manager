import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthProvider'
import { supabase } from '../../../lib/supabaseClient'
import Field from '../../../components/Field'
import Button from '../../../components/Button'
import IconInput from '../../../components/IconInput'
import PasswordInput from '../../../components/PasswordInput'
import Spinner from '../../../components/Spinner'
import { IconMail } from '../../../components/icons'
import { getFriendlyError } from '../../../utils/errors'
import mstreamLogo from '../../../assets/mstream-logo.svg'

// Retardo de entrada de cada bloque de la tarjeta, para que aparezcan en cascada.
const delays = { logo: { animationDelay: '100ms' }, title: { animationDelay: '200ms' }, form: { animationDelay: '300ms' } }

function LoginPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState(null)

  if (user) {
    return <Navigate to="/dashboard" replace />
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

    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-linear-to-br from-amber-50 via-orange-50 to-rose-100 px-4 dark:from-neutral-900 dark:via-stone-900 dark:to-violet-950">
      {/* Dos manchas cálidas y suaves, flotando despacio */}
      <span aria-hidden="true" className="absolute -left-24 -top-24 h-96 w-96 animate-float rounded-full bg-rose-300/30 blur-3xl motion-reduce:animate-none dark:bg-rose-400/10" />
      <span aria-hidden="true" className="absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-float rounded-full bg-amber-200/50 blur-3xl motion-reduce:animate-none dark:bg-amber-400/10" style={{ animationDelay: '-4s' }} />

      <div className="relative w-full max-w-md animate-fade-up motion-reduce:animate-none">
        <div className="relative rounded-[2rem] border border-white/60 bg-white/80 p-10 shadow-2xl shadow-violet-600/20 backdrop-blur-xl dark:border-violet-500/20 dark:bg-gray-900/80">
          <div className="flex justify-center animate-fade-up motion-reduce:animate-none" style={delays.logo}>
            <img src={mstreamLogo} alt="MStream" className="mx-auto h-16 w-auto" />
          </div>

          <div className="animate-fade-up motion-reduce:animate-none" style={delays.title}>
            <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-gray-50">¡Bienvenido!</h1>
            <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">Inicie sesión para continuar.</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 flex animate-fade-up flex-col gap-5 motion-reduce:animate-none" style={delays.form}>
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
              <PasswordInput
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                placeholder="Contraseña"
              />
            </Field>

            {error && (
              <p role="alert" className="animate-fade-up rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600 ring-1 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/20">
                {error}
              </p>
            )}

            <Button type="submit" disabled={isSubmitting} className="mt-2 py-3 hover:-translate-y-0.5">
              {isSubmitting && <Spinner />}
              {isSubmitting ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-gray-400 dark:text-gray-500">Acceso privado y protegido.</p>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
