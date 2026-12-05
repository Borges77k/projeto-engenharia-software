

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  async function sair() {
    await supabase.auth.signOut()
  }

  useEffect(() => {
    let ignorarEvento = false

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_evento, session) => {
        if (!ignorarEvento) {
          setUsuario(session?.user ?? null)
        }
      }
    )

    async function verificarUsuario() {
      const url = new URL(window.location.href)

      if (url.searchParams.get('confirmacao') === '1') {
        ignorarEvento = true
        await supabase.auth.signOut()

        window.history.replaceState({}, document.title, url.pathname)

        setUsuario(null)
        setCarregando(false)
        ignorarEvento = false
        return
      }

      if (url.searchParams.get('redefinir') === '1') {
        const { data } = await supabase.auth.getSession()

        setUsuario(data.session?.user ?? null)
        setCarregando(false)
        return
      }

      const { data } = await supabase.auth.getSession()

      setUsuario(data.session?.user ?? null)
      setCarregando(false)
    }

    verificarUsuario()

    return () => listener.subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ usuario, carregando, sair }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
