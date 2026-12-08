
import { useState, useEffect } from 'react'
import { supabase } from './supabase'
import { useAuth } from './AuthContext'

export default function Auth() {
  const { recuperandoSenha } = useAuth()

  const parametros = new URLSearchParams(window.location.search)
  const hash = new URLSearchParams(window.location.hash.substring(1))

  const [modo, setModo] = useState(
    parametros.get('redefinir') === '1' ||
    hash.get('type') === 'recovery'
      ? 'redefinir'
      : 'login'
  )

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const linkRecuperacao =
      new URLSearchParams(window.location.search).get('redefinir') === '1' ||
      new URLSearchParams(window.location.hash.substring(1)).get('type') === 'recovery'

    if (linkRecuperacao || recuperandoSenha) {
      setModo('redefinir')
    }
  }, [recuperandoSenha])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    try {
      if (modo === 'recuperar') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/?redefinir=1`
        })

        if (error) throw error

        alert('Enviamos um link para seu e-mail. Verifique sua caixa de entrada e o spam.')

        setModo('login')
        setSenha('')
      }

      else if (modo === 'redefinir') {
        if (senha !== confirmarSenha) {
          throw new Error('As senhas não coincidem!')
        }

        const { error } = await supabase.auth.updateUser({
          password: senha
        })

        if (error) throw error

        await supabase.auth.signOut()

        alert('Senha alterada com sucesso! Entre com sua nova senha.')

        window.history.replaceState({}, document.title, '/')

        setModo('login')
        setEmail('')
        setSenha('')
        setConfirmarSenha('')
      }

      else if (modo === 'cadastro') {
        if (senha !== confirmarSenha) {
          throw new Error('As senhas não coincidem!')
        }

        const { error } = await supabase.auth.signUp({
          email,
          password: senha,
          options: {
            emailRedirectTo: `${window.location.origin}/?confirmacao=1`,
            data: {
              nome_completo: nome
            }
          }
        })

        if (error) throw error

        alert('Cadastro realizado com sucesso! Enviamos um link de confirmação para seu e-mail. Verifique sua caixa de entrada e o spam antes de fazer login.')

        setModo('login')
        setNome('')
        setEmail('')
        setSenha('')
        setConfirmarSenha('')
      }

      else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: senha
        })

        if (error) throw error

        alert('Login realizado com sucesso!')
        window.location.href = '/'
      }

    } catch (error) {
      alert(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <h1>Conecta60+</h1>

      <h2>
        {modo === 'cadastro'
          ? 'Criar sua conta'
          : modo === 'recuperar'
          ? 'Recuperar senha'
          : modo === 'redefinir'
          ? 'Criar nova senha'
          : 'Entrar na sua conta'}
      </h2>

      <form onSubmit={handleSubmit}>
        {modo === 'cadastro' && (
          <input
            type="text"
            placeholder="Nome completo"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            required
          />
        )}

        {modo !== 'redefinir' && (
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        )}

        {modo !== 'recuperar' && (
          <input
            type="password"
            placeholder={modo === 'redefinir' ? 'Nova senha' : 'Senha'}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            minLength={6}
          />
        )}

        {(modo === 'cadastro' || modo === 'redefinir') && (
          <input
            type="password"
            placeholder="Confirmar senha"
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            required
            minLength={6}
          />
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Aguarde...'
            : modo === 'cadastro'
            ? 'Criar conta'
            : modo === 'recuperar'
            ? 'Enviar link de recuperação'
            : modo === 'redefinir'
            ? 'Salvar nova senha'
            : 'Entrar'}
        </button>
      </form>

      {modo === 'login' && (
        <p>
          <button
            type="button"
            onClick={() => setModo('recuperar')}
          >
            Esqueci minha senha
          </button>
        </p>
      )}

      {modo === 'login' ? (
        <p>
          Ainda não possui uma conta?{' '}
          <button
            type="button"
            onClick={() => setModo('cadastro')}
          >
            Criar conta
          </button>
        </p>
      ) : (
        <p>
          Já possui uma conta?{' '}
          <button
            type="button"
            onClick={() => setModo('login')}
          >
            Fazer login
          </button>
        </p>
      )}

    </div>
  )
}
