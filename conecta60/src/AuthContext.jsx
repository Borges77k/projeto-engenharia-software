import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [recuperandoSenha, setRecuperandoSenha] = useState(false)

  async function sair() {
    await supabase.auth.signOut()
  }

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      (evento, session) => {
        setUsuario(session?.user ?? null)

        if (evento === 'PASSWORD_RECOVERY') {
          setRecuperandoSenha(true)
        }

        if (evento === 'SIGNED_OUT') {
          setRecuperandoSenha(false)
        }
      }
    )

    async function verificarUsuario() {
      const url = new URL(window.location.href)

      if (url.searchParams.get('confirmacao') === '1') {
        await supabase.auth.signOut()
        window.history.replaceState({}, document.title, url.pathname)
        setUsuario(null)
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
    <AuthContext.Provider
      value={{ usuario, carregando, recuperandoSenha, sair }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
