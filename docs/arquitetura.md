# Diagrama de Arquitetura — Conecta60+

## 1. Visão geral

O Conecta60+ é uma aplicação web desenvolvida com React, JavaScript e Vite. A plataforma utiliza o Supabase como serviço de autenticação e banco de dados, permitindo que os usuários acessem suas informações de forma individual.

## 2. Representação da arquitetura

```mermaid
flowchart TD
    U["Pessoa usuária (60+)"]
    B["Navegador"]

    subgraph APP["Aplicação Conecta60+"]
        R["React"]
        C["Componentes e funcionalidades"]
        S["Gerenciamento de estado e funções"]
        CSS["CSS: aparência e acessibilidade"]
    end

    subgraph SB["Supabase"]
        AUTH["Autenticação de usuários"]
        DB["Banco de dados PostgreSQL"]
    end

    U --> B
    B --> R
    R --> C
    C --> S
    R --> CSS
    S <--> AUTH
    S <--> DB
```

## 3. Descrição dos componentes

- **Pessoa usuária:** público-alvo da plataforma, composto por pessoas com 60 anos ou mais.
- **Navegador:** ambiente utilizado para acessar a aplicação.
- **React:** biblioteca utilizada para construir a interface.
- **Componentes e funcionalidades:** organizam as telas de compromissos, lembretes, contatos e assistente.
- **Gerenciamento de estado e funções:** controla as ações e operações realizadas na aplicação.
- **CSS:** responsável pela aparência, organização visual e acessibilidade da interface.
- **Supabase Auth:** responsável pela autenticação dos usuários.
- **PostgreSQL:** banco de dados utilizado para armazenar as informações.

## 4. Fluxo de funcionamento

O usuário acessa a plataforma pelo navegador e interage com a interface desenvolvida em React. As operações de autenticação e armazenamento de informações são realizadas por meio da integração com o Supabase.

## 5. Tecnologias utilizadas

- React
- JavaScript
- Vite
- CSS
- Supabase
- PostgreSQL