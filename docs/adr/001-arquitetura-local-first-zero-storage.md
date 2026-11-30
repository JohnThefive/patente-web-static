# ADR 001: Arquitetura Estática Local-First (IndexedDB e Geração Local no Navegador)

* **Status:** Aceito (Atualizado para arquitetura estática)
* **Data:** Novembro de 2026

## Contexto e Problema
Relatórios descritivos de patentes contêm informações técnicas inéditas. Antes do depósito oficial no INPI, a divulgação indevida pode comprometer o requisito legal de **novidade** (Lei nº 9.279/96, arts. 11 e 12). Manter um servidor backend e banco de dados centralizado para rascunhos aumenta a superfície de ataque, exige gestão de infraestrutura e cria responsabilidades adicionais de armazenamento de dados confidenciais.

## Decisão Arquitetural
1. **SPA Estática sem Backend (React 19 + Vite + GitHub Pages):** A aplicação é distribuída como arquivos estáticos. Não há backend de aplicação nem banco de dados centralizado nesta versão.
2. **Persistência Local no Navegador (IndexedDB):** O rascunho é salvo automaticamente na chave `patente_draft_v1` (com debounce de 600 ms) via `idb-keyval`, contendo textos, imagens em base64, hash SHA-512, número da GRU e número do protocolo. O armazenamento é persistente no dispositivo e **não é criptografado em repouso**.
3. **Geração Local de Minutas `.docx` e Hash SHA-512:**
   * A renderização dos 4 documentos `.docx` e o empacotamento `.zip` ocorrem integralmente no navegador com `docxtemplater`, `pizzip`, `jszip` e `file-saver`.
   * O único `fetch` realizado é *same-origin* para carregar os arquivos de template `.docx` em `public/templates/`.
   * O hash SHA-512 para registro de software (`e-RPC`) é calculado localmente via `window.crypto.subtle.digest`.
4. **Backup Manual em `.json`:** O usuário pode exportar e importar rascunhos em texto puro (`.json`, sem imagens) para portabilidade e cópia de segurança.

## Consequências
* **Positivas:**
  * O conteúdo da invenção e os arquivos de código-fonte não são enviados a servidores do projeto.
  * Custo zero de operação de backend e possibilidade de hospedagem estática (GitHub Pages) com CSP restritiva (`connect-src 'self' blob:`).
* **Limitações e Mitigações:**
  * **Sem criptografia em repouso:** os dados ficam no IndexedDB e os arquivos baixados ficam no disco do usuário sem criptografia — mitigado por avisos explícitos (modal inicial, tooltip de salvamento e página "Como funciona e segurança") desencorajando o uso em computadores públicos ou compartilhados.
  * **Perda local de dados:** limpar dados do site, usar modo privado ou trocar de dispositivo apaga/não sincroniza o rascunho — mitigado pelo botão "Baixar Rascunho (.json)" e detecção de `navigator.storage.persist()` / modo privado.
  * **Sem conversão automática para `.pdf` no navegador:** a versão estática entrega minutas `.docx` editáveis para revisão final do usuário.