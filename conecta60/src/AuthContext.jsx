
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
    async function verificarUsuario() {
      const { data } = await supabase.auth.getSession()

      setUsuario(data.session?.user ?? null)
      setCarregando(false)
    }

    verificarUsuario()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_evento, session) => {
        setUsuario(session?.user ?? null)
      }
    )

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
