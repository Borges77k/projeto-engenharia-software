# Conecta60+ — Tecnologia mais simples, vida mais conectada

## Sobre o projeto

O Conecta60+ é uma plataforma web desenvolvida com o objetivo de facilitar o acesso à tecnologia para pessoas com 60 anos ou mais, promovendo autonomia, praticidade e inclusão digital.

A proposta é oferecer uma interface simples, intuitiva e acessível, permitindo que os usuários organizem atividades do cotidiano e mantenham informações importantes em um só lugar.
## Acesso ao sistema

Acesse a versão publicada do Conecta60+:

[**Acessar o Conecta60+**](https://projeto-engenharia-software-one.vercel.app/)
## Objetivo

Desenvolver uma aplicação que contribua para a inclusão digital da população idosa, oferecendo ferramentas que facilitem a organização pessoal e o acesso a informações importantes.

## Funcionalidades

- **Cadastro e login:** permite o acesso individual dos usuários à plataforma.
- **Agenda:** permite cadastrar, visualizar e excluir compromissos.
- **Lembretes:** permite cadastrar, visualizar e excluir lembretes importantes.
- **Contatos importantes:** permite cadastrar, visualizar e excluir contatos, além de iniciar uma ligação pelo dispositivo.
- **Assistente Conecta60+:** possui uma interface inicial de apresentação, ainda sem integração com inteligência artificial.

## Tecnologias utilizadas

- React
- JavaScript
- HTML
- CSS
- Vite
- Supabase
- PostgreSQL
- Git e GitHub

## Acessibilidade

A aplicação busca proporcionar uma experiência simples e acessível, utilizando:

- Textos com tamanho confortável para leitura.
- Botões grandes e de fácil identificação.
- Contraste entre texto e plano de fundo.
- Navegação intuitiva.
- Interface adaptável a dispositivos móveis.

## Armazenamento e autenticação

O sistema utiliza o Supabase para autenticação dos usuários e armazenamento dos dados no banco de dados PostgreSQL.

Os registros são associados à conta do usuário, permitindo o acesso individual às informações cadastradas.

## Limitações do MVP

- A verificação automática dos lembretes depende de a aplicação estar aberta.
- A realização de ligações depende dos recursos disponíveis no dispositivo.
- O assistente possui uma interface inicial, mas ainda não conta com integração de inteligência artificial.

## Documentação

A documentação técnica do projeto está disponível na pasta `docs`, contendo:

- Requisitos do sistema.
- Regras de negócio.
- Diagrama de arquitetura.
- Diagrama de casos de uso.

## Como executar o projeto

É necessário ter o Node.js e o npm instalados.

**1. Clone o repositório:**

```bash
git clone https://github.com/Borges77k/projeto-engenharia-software.git
```

**2. Entre na pasta da aplicação:**

```bash
cd projeto-engenharia-software/conecta60
```

**3. Instale as dependências:**

```bash
npm install
```

**4. Configure o Supabase:**

Crie um arquivo `.env` dentro da pasta `conecta60` e configure as variáveis:

```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_publica_do_supabase
```

**5. Inicie a aplicação:**

```bash
npm run dev
```

**6.** Acesse o endereço disponibilizado pelo Vite no navegador.

## Contexto acadêmico

Projeto desenvolvido para a disciplina de Engenharia de Software, com foco em impacto social, inclusão digital e desenvolvimento de uma solução tecnológica acessível.

## Desenvolvedores

Projeto acadêmico desenvolvido pela equipe responsável pelo Conecta60+.