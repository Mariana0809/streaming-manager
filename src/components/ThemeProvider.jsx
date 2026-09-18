import { createContext, useContext, useEffect, useState } from 'react'

const ThemeContext = createContext(null)

function getStoredTheme() {
  try {
    return localStorage.getItem('theme') === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

// Envuelve toda la app, afuera de AuthProvider: así el modo oscuro también se
// ve en /login, antes de iniciar sesión. Es manual (la usuaria lo elige con
// el botón de AdminLayout), no sigue la preferencia del sistema operativo.
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getStoredTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // localStorage puede fallar en modo privado del navegador; no es crítico
    }
  }, [theme])

  function toggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
  }

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme debe usarse dentro de <ThemeProvider>')
  }
  return context
}
