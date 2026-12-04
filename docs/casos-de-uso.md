
# Diagrama de Casos de Uso — Conecta60+

## 1. Ator principal

- Pessoa usuária (60+).

## 2. Casos de uso

- Acessar a plataforma.
- Visualizar a agenda.
- Cadastrar compromisso.
- Consultar compromissos.
- Excluir compromisso.
- Visualizar lembretes.
- Cadastrar lembrete.
- Consultar lembretes.
- Excluir lembrete.
- Visualizar contatos importantes.
- Cadastrar contato.
- Consultar contatos.
- Excluir contato.
- Iniciar ligação para um contato.

## 3. Descrição

O diagrama representa as principais interações da pessoa usuária com o Conecta60+, permitindo organizar compromissos, criar lembretes e manter contatos importantes em uma interface simples e acessível.

## 4. Diagrama

```mermaid
flowchart TD
    U["Pessoa usuária (60+)"]

    subgraph CONECTA["Sistema Conecta60+"]
        A["Cadastrar-se e fazer login"]

        subgraph COMP["Compromissos"]
            B["Cadastrar compromisso"]
            C["Consultar compromissos"]
            D["Excluir compromisso"]
        end

        subgraph LEM["Lembretes"]
            E["Cadastrar lembrete"]
            F["Consultar lembretes"]
            G["Excluir lembrete"]
        end

        subgraph CONT["Contatos"]
            H["Cadastrar contato"]
            I["Consultar contatos"]
            J["Excluir contato"]
            K["Iniciar ligação"]
        end
    end

    U --> A
    U --> B
    U --> C
    U --> D
    U --> E
    U --> F
    U --> G
    U --> H
    U --> I
    U --> J
    U --> K
```
