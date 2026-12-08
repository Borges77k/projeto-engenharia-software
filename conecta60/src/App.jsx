
import { useState, useEffect, useRef } from 'react'
import './App.css'
import { supabase } from './supabase'
import { useAuth } from './AuthContext'
function App() {
  const { usuario, sair } = useAuth()
  const notificacoesEnviadas = useRef(
  JSON.parse(localStorage.getItem('notificacoesEnviadas') || '[]')
)
const alarmesLembretesEnviados = useRef(
  JSON.parse(localStorage.getItem('alarmesLembretesEnviados') || '[]')
)
 // Permissão para notificações
const [permissaoNotificacao, setPermissaoNotificacao] = useState(
  typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
)
async function solicitarPermissaoNotificacao() {
  if (!('Notification' in window)) {
    alert('Seu navegador não suporta notificações.')
    return
  }

  const permissao = await Notification.requestPermission()
  setPermissaoNotificacao(permissao)

  if (permissao === 'granted') {
    new Notification('Conecta60+', {
      body: 'Notificações ativadas com sucesso! 💚'
    })
  } else {
    alert('As notificações não foram autorizadas.')
  }
}
  // Controla qual tela está aberta
  const [tela, setTela] = useState('inicio')
  // Estados da Assistente Conecta60+
const [mensagemUsuario, setMensagemUsuario] = useState('')

const [mensagensAssistente, setMensagensAssistente] = useState([
  {
    tipo: 'assistente',
    texto: 'Olá! 😊 Sou a Assistente Conecta60+. Posso ajudar você a usar sua agenda, seus lembretes e seus contatos.'
  }
])

function enviarMensagem(e) {
  e.preventDefault()

  if (!mensagemUsuario.trim()) return

  const pergunta = mensagemUsuario
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

  let resposta = ''
  let linkLocalizacao = ''

  // Identifica perguntas sobre localização e rotas
  const querLocalizacao =
  /\b(onde fica|onde e|como chegar|como chego|como faco para chegar|me leve|me mostra o mapa|mostrar o mapa|localizacao|endereco|mapa|rota|direcoes)\b/.test(pergunta)
  // Identifica o nome do lugar informado
  let local = ''

  if (querLocalizacao) {
    const termosParaRemover =
      /\b(onde fica|onde e|como chegar(?: ao| a| no| na| em)?|como faco para chegar(?: ao| a| no| na| em)?|me leve(?: ate| ao| a| no| na)?|me mostra(?: o mapa)?(?: de| do| da)?|mostrar o mapa(?: de| do| da)?|localizacao(?: de| do| da)?|endereco(?: de| do| da)?|mapa(?: de| do| da)?|rota(?: para| ate| ao| a)?|direcoes(?: para| ate)?|por favor)\b/gi

    local = mensagemUsuario
      .replace(termosParaRemover, '')
      .replace(/[?.!,]/g, '')
      .trim()
      .replace(/^(o|a|os|as)\s+/i, '')
  }

  if (querLocalizacao && local) {
    resposta = `Claro! 😊 Vou ajudar você a encontrar ${local}. Toque no link abaixo para abrir a rota no Google Maps.`
    linkLocalizacao = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(local)}`
  } else if (pergunta.includes('agenda') || pergunta.includes('compromisso')) {
    resposta = 'Para organizar seus compromissos, acesse Minha agenda. Lá você pode cadastrar, visualizar e excluir seus compromissos. 😊'
  } else if (pergunta.includes('lembrete')) {
    resposta = 'Para criar um lembrete, acesse a opção Lembretes na tela inicial. Você poderá informar o nome, a data e o horário. 🔔'
  } else if (pergunta.includes('contato') || pergunta.includes('telefone') || pergunta.includes('ligar')) {
    resposta = 'Na opção Contatos, você pode cadastrar pessoas importantes e utilizar o botão Ligar para iniciar uma chamada pelo dispositivo. 📞'
  } else if (pergunta.includes('ajuda') || pergunta.includes('fazer')) {
    resposta = 'Claro! Posso explicar como usar a agenda, os lembretes e os contatos. Sobre qual deles você gostaria de saber? 💚'
  } else if (
    pergunta.includes('oi') ||
    pergunta.includes('ola') ||
    pergunta.includes('bom dia')
  ) {
    resposta = 'Olá! 😊 Que bom ter você aqui. Como posso ajudar hoje?'
  } else {
    resposta = 'Ainda não sei responder a essa pergunta. Posso ajudar com a agenda, os lembretes, os contatos e a localização de lugares pelo Google Maps. 💚'
  }

  setMensagensAssistente((mensagens) => [
    ...mensagens,
    { tipo: 'usuario', texto: mensagemUsuario },
    { tipo: 'assistente', texto: resposta, link: linkLocalizacao }
  ])

  setMensagemUsuario('')
}

  // Campos dos lembretes
const [lembretes, setLembretes] = useState(() => {
  const dadosSalvos = localStorage.getItem('lembretes')
  return dadosSalvos ? JSON.parse(dadosSalvos) : []
})

const [nomeLembrete, setNomeLembrete] = useState('')
const [dataLembrete, setDataLembrete] = useState('')
const [horarioLembrete, setHorarioLembrete] = useState('')
// Campos dos contatos
const [contatos, setContatos] = useState(() => {
  const dadosSalvos = localStorage.getItem('contatos')
  return dadosSalvos ? JSON.parse(dadosSalvos) : []
})

const [nomeContato, setNomeContato] = useState('')
const [telefoneContato, setTelefoneContato] = useState('')
  // Recupera os compromissos salvos no navegador
  const [compromissos, setCompromissos] = useState(() => {
    const dadosSalvos = localStorage.getItem('compromissos')

    return dadosSalvos ? JSON.parse(dadosSalvos) : []
  })

  // Campos do formulário
  const [nome, setNome] = useState('')
  const [data, setData] = useState('')
  const [horario, setHorario] = useState('')

  // Salva os compromissos automaticamente
 // Carrega os compromissos do Supabase ao entrar

useEffect(() => {
  if (!usuario?.id) return

  let ativo = true

  async function verificarCompromissos() {
    const { data, error } = await supabase
      .from('compromissos')
      .select('*')
      .eq('user_id', usuario.id)

    if (error) {
      console.error('Erro ao carregar compromissos:', error)
      return
    }

    if (!ativo) return

    setCompromissos(data || [])

    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)

    const amanha = new Date(hoje)
    amanha.setDate(hoje.getDate() + 1)

    data?.forEach((compromisso) => {
      const dataCompromisso = new Date(
        compromisso.data + 'T00:00:00'
      )

      if (dataCompromisso.getTime() === amanha.getTime()) {
        const idNotificacao = `${compromisso.id}-${compromisso.data}`

        if (
          !notificacoesEnviadas.current.includes(idNotificacao) &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          new Notification('Compromisso amanhã! 📅', {
            body: `${compromisso.nome} às ${compromisso.horario}`,
          })

          notificacoesEnviadas.current.push(idNotificacao)

          localStorage.setItem(
            'notificacoesEnviadas',
            JSON.stringify(notificacoesEnviadas.current)
          )
        }
      }
    })
  }

  verificarCompromissos()

  const intervalo = setInterval(verificarCompromissos, 60000)

  return () => {
    ativo = false
    clearInterval(intervalo)
  }
}, [usuario?.id])

  useEffect(() => {
    localStorage.setItem(
      'compromissos',
      JSON.stringify(compromissos)
    )
  }, [compromissos])
  useEffect(() => {
  localStorage.setItem(
    'lembretes',
    JSON.stringify(lembretes)
  )
}, [lembretes])

// Carrega os lembretes do Supabase
useEffect(() => {
  async function buscarLembretes() {
    const { data, error } = await supabase
      .from('lembretes')
      .select('*')
      .eq('user_id', usuario.id)

    if (error) {
      console.error('Erro ao carregar lembretes:', error)
      return
    }

    setLembretes(data || [])
  }

  if (usuario?.id) {
    buscarLembretes()
  }
}, [usuario?.id])
// Salva os contatos automaticamente
useEffect(() => {
  localStorage.setItem(
    'contatos',
    JSON.stringify(contatos)
  )
}, [contatos])

// Carrega os contatos do Supabase
useEffect(() => {
  async function buscarContatos() {
    const { data, error } = await supabase
      .from('contatos')
      .select('*')
      .eq('user_id', usuario.id)

    if (error) {
      console.error('Erro ao carregar contatos:', error)
      return
    }

    setContatos(data || [])
  }

  if (usuario?.id) {
    buscarContatos()
  }
}, [usuario?.id])
// Verifica os lembretes e dispara o alarme na data e horário
useEffect(() => {
  const verificarAlarmes = () => {
    const agora = new Date()

    lembretes.forEach((lembrete) => {
      const dataHoraLembrete = new Date(
        `${lembrete.data}T${lembrete.horario}`
      )

      const idAlarme = `${lembrete.id}-${lembrete.data}-${lembrete.horario}`

      if (
        agora >= dataHoraLembrete &&
        agora.getTime() - dataHoraLembrete.getTime() < 60000 &&
        !alarmesLembretesEnviados.current.includes(idAlarme) &&
        Notification.permission === 'granted'
      ) {
        new Notification('⏰ Hora do lembrete!', {
          body: lembrete.nome,
        })

        alarmesLembretesEnviados.current.push(idAlarme)

        localStorage.setItem(
          'alarmesLembretesEnviados',
          JSON.stringify(alarmesLembretesEnviados.current)
        )
      }
    })
  }

  verificarAlarmes()

  const intervalo = setInterval(verificarAlarmes, 10000)

  return () => clearInterval(intervalo)
}, [lembretes])
  // Adiciona um compromisso
  async function adicionarCompromisso (event) {
  event.preventDefault()

  if (!nome.trim() || !data || !horario) {
    alert('Preencha todos os campos!')
    return
  }

  if (!usuario) {
    alert('Você precisa estar logado!')
    return
  }

  const { data: novoCompromisso, error } = await supabase
    .from('compromissos')
    .insert({
      user_id: usuario.id,
      nome: nome.trim(),
      data: data,
      horario: horario
    })
    .select()
    .single()

  if (error) {
  console.error('Erro ao salvar compromisso:', error)
  alert('Erro ao salvar: ' + error.message)
  return
  }

  setCompromissos((listaAtual) => [
    ...listaAtual,
    novoCompromisso
  ])

  setNome('')
  setData('')
  setHorario('')

  alert('Compromisso salvo com sucesso!')
}

  // Exclui um compromisso
  async function excluirCompromisso(id) {
  const confirmar = window.confirm(
    'Deseja realmente excluir este compromisso?'
  )

  if (confirmar) {
    const { error } = await supabase
      .from('compromissos')
      .delete()
      .eq('id', id)
      .eq('user_id', usuario.id)

    if (error) {
      console.error('Erro ao excluir compromisso:', error)
      alert('Não foi possível excluir o compromisso.')
      return
    }

    setCompromissos((listaAtual) =>
      listaAtual.filter((item) => item.id !== id)
    )
  }
}

  // Formata a data para o padrão brasileiro
  function formatarData(data) {
    const [ano, mes, dia] = data.split('-')
    return `${dia}/${mes}/${ano}`
  }
  // Adiciona um lembrete
async function adicionarLembrete(event) {
  event.preventDefault()

  if (!nomeLembrete.trim() || !dataLembrete || !horarioLembrete) {
    alert('Preencha todos os campos!')
    return
  }

  if (!usuario) {
    alert('Você precisa estar logado!')
    return
  }

  const { data: novoLembrete, error } = await supabase
    .from('lembretes')
    .insert({
      user_id: usuario.id,
      nome: nomeLembrete.trim(),
      data: dataLembrete,
      horario: horarioLembrete
    })
    .select()
    .single()

  if (error) {
    console.error('Erro ao salvar lembrete:', error)
    alert('Erro ao salvar lembrete!')
    return
  }

  setLembretes((listaAtual) => [...listaAtual, novoLembrete])

  setNomeLembrete('')
  setDataLembrete('')
  setHorarioLembrete('')

  alert('Lembrete salvo com sucesso!')
}
  // Adiciona um contato
  async function adicionarContato(event) {
  event.preventDefault()

  if (!nomeContato.trim() || !telefoneContato.trim()) {
    alert('Preencha todos os campos!')
    return
  }

  if (!usuario) {
    alert('Você precisa estar logado!')
    return
  }

  const { data: novoContato, error } = await supabase
    .from('contatos')
    .insert({
      user_id: usuario.id,
      nome: nomeContato.trim(),
      telefone: telefoneContato.trim()
    })
    .select()
    .single()

  if (error) {
    console.error('Erro ao salvar contato:', error)
    alert('Erro ao salvar contato!')
    return
  }

  setContatos((listaAtual) => [...listaAtual, novoContato])

  setNomeContato('')
  setTelefoneContato('')

  alert('Contato salvo com sucesso!')
}

  // Exclui um contato
async function excluirContato(id) {
  const confirmar = window.confirm(
    'Deseja realmente excluir este contato?'
  )

  if (!confirmar) return

  const { error } = await supabase
    .from('contatos')
    .delete()
    .eq('id', id)
    .eq('user_id', usuario.id)

  if (error) {
    console.error('Erro ao excluir contato:', error)
    alert('Não foi possível excluir o contato.')
    return
  }

  setContatos((listaAtual) =>
    listaAtual.filter((item) => item.id !== id)
  )
}

  // Exclui um lembrete
async function excluirLembrete(id) {
  const confirmar = window.confirm(
    'Deseja realmente excluir este lembrete?'
  )

  if (!confirmar) return

  const { error } = await supabase
    .from('lembretes')
    .delete()
    .eq('id', id)
    .eq('user_id', usuario.id)

  if (error) {
    console.error('Erro ao excluir lembrete:', error)
    alert('Não foi possível excluir o lembrete.')
    return
  }

  setLembretes((listaAtual) =>
    listaAtual.filter((item) => item.id !== id)
  )
}
  return (
    <main className="pagina">

      {/* Cabeçalho */}
      <header className="cabecalho">
        <div className="logo">
          Conecta<span>60+</span>
        </div>

        <p>
          Tecnologia mais simples, vida mais conectada.
          <button className="botao-sair" onClick={sair}>
  Sair
</button>
        </p>
      </header>

      {/* Página inicial */}
      {tela === 'inicio' && (
        <>
          <section className="boas-vindas">
            <h1>Olá! Seja bem-vindo(a)!</h1>

            <p>
              Estamos aqui para facilitar o seu dia.
              O que você gostaria de fazer?
            </p>
          </section>

          <section className="acessos">

            <button
              className="cartao"
              onClick={() => setTela('agenda')}
            >
              <span className="icone">📅</span>
              <span>Minha agenda</span>
              <small>Consulte seus compromissos</small>
            </button>

            <button
  className="cartao"
  onClick={() => setTela('lembretes')}
>
  <span className="icone">🔔</span>
  <span>Lembretes</span>
  <small>Veja seus lembretes</small>
</button>

            <button
  className="cartao"
  onClick={() => setTela('contatos')}
>
  <span className="icone">📞</span>
  <span>Contatos</span>
  <small>Acesse seus contatos importantes</small>
</button>

            <button
  className="cartao"
  onClick={() => setTela('assistente')}
>
              <span className="icone">💬</span>
              <span>Assistente</span>
              <small>Precisa de ajuda? Estamos aqui!</small>
            </button>

          </section>
          <section className="notificacoes">
  <button
    type="button"
    onClick={solicitarPermissaoNotificacao}
    disabled={permissaoNotificacao === 'granted'}
  >
    🔔 {permissaoNotificacao === 'granted'
      ? 'Notificações ativadas'
      : 'Ativar notificações'}
  </button>

  <small>
    Receba avisos importantes sobre seus compromissos.
  </small>
</section>
        </>
      )}

      {/* Página da agenda */}
      {tela === 'agenda' && (
        <section className="agenda">

          <button
            className="voltar"
            onClick={() => setTela('inicio')}
          >
            ← Voltar ao início
          </button>

          <h1>Minha agenda 📅</h1>

          <p>
            Cadastre e organize seus compromissos.
          </p>

          {/* Formulário */}
          <form onSubmit={adicionarCompromisso}>

            <label htmlFor="nome">
              Nome do compromisso
            </label>

            <input
              id="nome"
              type="text"
              placeholder="Ex.: Consulta médica"
              value={nome}
              onChange={(event) => setNome(event.target.value)}
              required
            />

            <label htmlFor="data">
              Data
            </label>

            <input
              id="data"
              type="date"
              value={data}
              onChange={(event) => setData(event.target.value)}
              required
            />

            <label htmlFor="horario">
              Horário
            </label>

            <input
              id="horario"
              type="time"
              value={horario}
              onChange={(event) => setHorario(event.target.value)}
              required
            />

            <button
              className="adicionar"
              type="submit"
            >
              + Adicionar compromisso
            </button>

          </form>

          {/* Lista de compromissos */}
          <h2>Meus compromissos</h2>

          {compromissos.length === 0 ? (

            <p>
              Você ainda não possui compromissos cadastrados.
            </p>

          ) : (

            <div className="lista-compromissos">

              {compromissos
                .slice()
                .sort((a, b) =>
                  `${a.data}T${a.horario}`.localeCompare(
                    `${b.data}T${b.horario}`
                  )
                )
                .map((item) => (

                  <article
                    className="compromisso"
                    key={item.id}
                  >

                    <div>
                      <h3>{item.nome}</h3>

                      <p>
                        Data: {formatarData(item.data)}
                        {' | '}
                        Horário: {item.horario}
                      </p>
                    </div>

                    <button
                      className="excluir"
                      onClick={() => excluirCompromisso(item.id)}
                    >
                      Excluir
                    </button>

                  </article>

                ))}

            </div>

          )}

        </section>
      )}

      {/* Página de lembretes */}
      {tela === 'lembretes' && (
        <section className="agenda">

          <button
            className="voltar"
            onClick={() => setTela('inicio')}
          >
            ← Voltar ao início
          </button>

          <h1>Meus lembretes 🔔</h1>

          <p>
            Cadastre suas tarefas e lembretes importantes.
          </p>

          <form onSubmit={adicionarLembrete}>

            <label htmlFor="nomeLembrete">
              Nome do lembrete
            </label>

            <input
              id="nomeLembrete"
              type="text"
              placeholder="Ex.: Tomar medicamento"
              value={nomeLembrete}
              onChange={(event) =>
                setNomeLembrete(event.target.value)
              }
              required
            />

            <label htmlFor="dataLembrete">
              Data
            </label>

            <input
              id="dataLembrete"
              type="date"
              value={dataLembrete}
              onChange={(event) =>
                setDataLembrete(event.target.value)
              }
              required
            />

            <label htmlFor="horarioLembrete">
              Horário
            </label>

            <input
              id="horarioLembrete"
              type="time"
              value={horarioLembrete}
              onChange={(event) =>
                setHorarioLembrete(event.target.value)
              }
              required
            />

            <button
              className="adicionar"
              type="submit"
            >
              + Adicionar lembrete
            </button>

          </form>

          <h2>Meus lembretes cadastrados</h2>

          {lembretes.length === 0 ? (

            <p>
              Você ainda não possui lembretes cadastrados.
            </p>

          ) : (

            <div className="lista-compromissos">

              {lembretes
                .slice()
                .sort((a, b) =>
                  `${a.data}T${a.horario}`.localeCompare(
                    `${b.data}T${b.horario}`
                  )
                )
                .map((item) => (

                  <article
                    className="compromisso"
                    key={item.id}
                  >

                    <div>
                      <h3>{item.nome}</h3>

                      <p>
                        Data: {formatarData(item.data)}
                        {' | '}
                        Horário: {item.horario}
                      </p>
                    </div>

                    <button
                      className="excluir"
                      onClick={() => excluirLembrete(item.id)}
                    >
                      Excluir
                    </button>

                  </article>

                ))}

            </div>

          )}

        </section>
      )}
            {/* Página do Assistente */}
      {tela === 'assistente' && (
  <section className="agenda">
    <button
      className="voltar"
      onClick={() => setTela('inicio')}
    >
      ← Voltar ao início
    </button>

    <h1>Assistente Conecta60+ 💬</h1>

    <p>
      Olá! Estou aqui para ajudar você.
      Pode me perguntar sobre a agenda, os lembretes e os contatos.
    </p>

    <div className="assistente-chat">
      {mensagensAssistente.map((mensagem, index) => (
        <div
          key={index}
          className={
            mensagem.tipo === 'usuario'
              ? 'mensagem-usuario'
              : 'mensagem-assistente'
          }
        >
        <>
  {mensagem.texto}

  {mensagem.link && (
    <a
      href={mensagem.link}
      target="_blank"
      rel="noopener noreferrer"
      className="link-localizacao"
    >
      📍 Abrir localização no Google Maps
    </a>
  )}
</>
        </div>
      ))}
    </div>

    <form onSubmit={enviarMensagem} className="assistente-form">
      <input
        type="text"
        value={mensagemUsuario}
        onChange={(e) => setMensagemUsuario(e.target.value)}
        placeholder="Digite sua pergunta..."
        aria-label="Digite sua pergunta para a assistente"
      />

      <button type="submit">
        Enviar
      </button>
    </form>
  </section>
)}
      {/* Página de contatos */}
      {tela === 'contatos' && (
        <section className="agenda">

          <button
            className="voltar"
            onClick={() => setTela('inicio')}
            
          >
            ← Voltar ao início
          </button>

          <h1>Contatos importantes 📞</h1>

          <p>
            Cadastre pessoas importantes para facilitar o contato.
          </p>

          <form onSubmit={adicionarContato}>

            <label htmlFor="nomeContato">
              Nome da pessoa
            </label>

            <input
              id="nomeContato"
              type="text"
              placeholder="Ex.: Maria"
              value={nomeContato}
              onChange={(event) =>
                setNomeContato(event.target.value)
              }
              required
            />

            <label htmlFor="telefoneContato">
              Telefone
            </label>

            <input
              id="telefoneContato"
              type="tel"
              placeholder="Ex.: (11) 99999-9999"
              value={telefoneContato}
              onChange={(event) =>
                setTelefoneContato(event.target.value)
              }
              required
            />

            <button
              className="adicionar"
              type="submit"
            >
              + Adicionar contato
            </button>

          </form>

          <h2>Meus contatos cadastrados</h2>

          {contatos.length === 0 ? (

            <p>
              Você ainda não possui contatos cadastrados.
            </p>

          ) : (

            <div className="lista-compromissos">

              {contatos.map((item) => (

                <article
                  className="compromisso"
                  key={item.id}
                >

                  <div>
                    <h3>{item.nome}</h3>
                    <p>Telefone: {item.telefone}</p>

                    <a href={`tel:${item.telefone}`}>
                      📞 Ligar
                    </a>
                  </div>

                  <button
                    className="excluir"
                    type="button"
                    onClick={() => excluirContato(item.id)}
                  >
                    Excluir
                  </button>

                </article>

              ))}

            </div>

          )}

        </section>
      )}
      {/* Rodapé */}
      <footer>
        <p>
          Conecta60+ — Mais autonomia para o seu dia a dia.
        </p>
           </footer>

    </main>
  )
}

export default App
