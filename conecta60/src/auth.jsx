
import { useState, useEffect } from 'react'
import { supabase } from './supabase'

export default function Auth() {
  const [modo, setModo] = useState('login')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [confirmarSenha, setConfirmarSenha] = useState('')
  const [loading, setLoading] = useState(false)
  useEffect(() => {
  async function verificarSessao() {
    const { data } = await supabase.auth.getSession()

    if (data.session) {
      window.location.href = '/'
    }
  }

  verificarSessao()
}, [])

  async function handleSubmit(e) {
    e.preventDefault()

    if (modo === 'cadastro' && senha !== confirmarSenha) {
      alert('As senhas não coincidem!')
      return
    }

    setLoading(true)

    try {
      if (modo === 'cadastro') {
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

        alert('Cadastro realizado! Verifique seu e-mail para confirmar a conta.')
        setModo('login')
setNome('')
setSenha('')
setConfirmarSenha('')
      } else {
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

      {modo === 'login' ? (
        <h2>Entrar na sua conta</h2>
      ) : (
        <h2>Criar sua conta</h2>
      )}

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

        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          minLength={6}
        />

        {modo === 'cadastro' && (
          <input
            type="password"
            placeholder="Confirmar senha"
            value={confirmarSenha}
            onChange={(e) => setConfirmarSenha(e.target.value)}
            required
          />
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? 'Aguarde...'
            : modo === 'login'
            ? 'Entrar'
            : 'Criar conta'}
        </button>
      </form>

      <p>
        {modo === 'login'
          ? 'Ainda não possui uma conta?'
          : 'Já possui uma conta?'}
      </p>

      <button
        type="button"
        onClick={() => {
          setModo(modo === 'login' ? 'cadastro' : 'login')
          setNome('')
          setEmail('')
          setSenha('')
          setConfirmarSenha('')
        }}
      >
        {modo === 'login'
          ? 'Criar conta'
          : 'Voltar para login'}
      </button>
    </div>
  )
}
