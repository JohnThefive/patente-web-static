# Patente_web — Gerador de Minutas e Assistente de Registro de Software (INPI)

O **Patente_web** é uma aplicação web estática (**SPA em React 19 + Vite**, hospedada no **GitHub Pages**) desenvolvida como ferramenta independente de apoio à redação e organização de minutas `.docx` de patentes (`PI`, `MU` e `CII`) e ao fluxo de Registro de Programa de Computador (`e-RPC`) com cálculo local de hash **SHA-512**.

> **Aviso importante:** Esta ferramenta não é o INPI, não é escritório de propriedade intelectual e não substitui advogado ou agente de propriedade industrial. Valores, códigos de GRU e normas citados (como IN PR nº 30/2013, Portaria nº 14/2024, Resolução nº 158/2016, Lei nº 9.279/96 e Lei nº 9.609/98) podem sofrer alterações — confirme sempre no portal oficial do INPI.

---

## 🏗️ Arquitetura Local-First (100% no Navegador)

* **Sem backend nesta versão:** toda a geração das minutas `.docx` e o cálculo de hash SHA-512 acontecem localmente no navegador do usuário.
* **Único `fetch` na mesma origem:** utilizado apenas para carregar os templates `.docx` estáticos da própria aplicação.
* **Content Security Policy (CSP):** `connect-src 'self' blob:`, restringindo chamadas de rede externas.
* **Persistência local (IndexedDB):** o rascunho é salvo automaticamente na chave `patente_draft_v1` (debounce de 600 ms). O armazenamento é persistente no dispositivo e **não é criptografado**.
* **Backup `.json`:** exporta e importa apenas textos e metadados (não inclui imagens em base64).
* **Sem cookies nem analytics:** a aplicação não instala cookies nem scripts de rastreamento. A hospedagem no GitHub Pages pode registrar IP e logs técnicos de acesso conforme a Política de Privacidade do GitHub.

---

## 📦 Documentos Gerados no Pacote (.zip)

Para as modalidades de patente (`PI`, `MU` e `CII_SOFTWARE`), o sistema compila localmente no navegador um pacote `.zip` com as 4 minutas em formato `.docx`:

1. `01_Relatorio_Descritivo.docx`: Relatório descritivo estruturado conforme a modalidade selecionada (`PI`, `MU` ou `CII`).
2. `02_Quadro_Reivindicatorio.docx`: Reivindicações numeradas com expressão *"caracterizado por"* e ponto final único.
3. `03_Desenhos.docx`: Figuras técnicas anexadas (PNG/JPEG, recodificadas via `<canvas>` para remoção de metadados EXIF).
4. `04_Resumo.docx`: Resumo técnico em parágrafo único com contador auxiliar de palavras.

---

## 🛠️ Tecnologias Utilizadas

* **React 19** + **TypeScript** + **Vite 6**
* **IndexedDB (`idb-keyval`)** — persistência local com autosave e debounce de 600 ms
* **`docxtemplater` + `pizzip` + `jszip` + `file-saver`** — geração local de `.docx` e empacotamento `.zip` no navegador
* **Web Crypto API (`crypto.subtle.digest`)** — cálculo local de hash **SHA-512**
* **Lucide React** — ícones da interface
* **Vitest** — testes automatizados

---

## 🧭 Fluxos do Assistente

### Fluxo A — Patentes (`PI`, `MU` e `CII_SOFTWARE` — 6 Etapas)
1. **Modalidade & Triagem:** seleção orientativa entre `PI`, `MU` e `Software` (triagem entre `e-RPC` e `CII`), com aviso de novidade prévia ao depósito.
2. **Relatório Descritivo:** campos dinâmicos por modalidade (incluindo *Efeito Técnico Alcançado* e *Arquitetura de Execução* para `CII`), com alerta sobre publicação futura e dados pessoais de terceiros.
3. **Quadro Reivindicatório:** reivindicações independentes e dependentes com pré-visualização da formatação final.
4. **Desenhos Técnicos:** upload de PNG/JPEG (até 5 MB por imagem, até 20 figuras) com remoção local de metadados EXIF via `<canvas>`.
5. **Resumo Formal:** editor com contagem auxiliar de palavras (faixa de referência: 50 a 200 palavras).
6. **Exportação:** resumo de pendências, confirmação obrigatória de revisão final e geração local do `.zip` com os arquivos `.docx`.

### Fluxo B — Registro de Programa de Computador (`RPC` / e-RPC — 3 Etapas)
1. **Modalidade, Triagem & Dicas:** orientação inicial sobre `e-RPC` (Lei nº 9.609/98) e referência de taxa/GRU (confirmar valores vigentes no portal do INPI).
2. **Gerador e Validador de Hash SHA-512:** cálculo local via Web Crypto API, validação de 128 caracteres hexadecimais e alerta de cadeia de custódia.
3. **Checklist de Registro no INPI:** acompanhamento das etapas (GRU, pagamento prévio, assinatura via Gov.br, protocolo e-RPC e acompanhamento na RPI) com alerta sobre área de transferência e atualização de taxas.

---

## 🚀 Como Executar Localmente

### Desenvolvimento (Node.js + Vite)

```bash
# 1. Clonar o repositório
git clone https://github.com/JohnThefive/patente-web-static.git
cd patente-web-static/frontend

# 2. Instalar dependências
npm install

# 3. Iniciar servidor de desenvolvimento
npm run dev
```

### Build de Produção e Testes

```bash
cd frontend
npm test        # Executa a suíte Vitest
npm run build   # Compila TypeScript e gera bundle estático em frontend/dist/
npm run preview # Pré-visualiza o build estático localmente
```

### Servir Estático com Docker (Opcional)

```bash
cd frontend
docker build -t patente-web-static .
docker run -p 8080:80 patente-web-static
```

---

![Tela inicial do Patente_web](docs/assets/tela_inicial_patenweb.png)

---

## 🏛️ Decisões de Arquitetura (ADRs)

* **[ADR 001](docs/adr/001-arquitetura-local-first-zero-storage.md):** Arquitetura Estática Local-First (IndexedDB e Geração Local de `.docx`).
* **[ADR 002](docs/adr/002-rotas-da-api.md):** Referência histórica de contratos/payloads de versões anteriores com backend.
* **[ADR 003](docs/adr/003%20-%20guia-registro-software-e-hash.md):** Guia do Registro de Software (`e-RPC`), Hash SHA-512 e Requisitos Não-Funcionais.
* **[ADR 004](docs/adr/004-blindagem-seguranca-e-conteinerizacao-docker.md):** Medidas de Segurança no Navegador (CSP, Sanitização, EXIF) e Empacotamento Estático.

---

## 📂 Estrutura de Diretórios

```text
patente-web-static/
├── .github/workflows/
│   └── deploy.yml                  # Deploy automático da SPA no GitHub Pages
├── docs/
│   ├── adr/                        # Registros de Decisão de Arquitetura
│   └── assets/                     # Imagens da documentação
├── frontend/
│   ├── public/templates/           # Templates Word (.docx) servidos same-origin
│   ├── src/
│   │   ├── components/ui/          # Modais acessíveis, StepNotice e rodapé legal
│   │   ├── data/                   # Textos centralizados de avisos e versão (avisos.ts)
│   │   ├── features/patentes/      # Etapas do wizard, validações e tipos
│   │   ├── hooks/                  # usePatenteDraft (IndexedDB) e useDebounce
│   │   ├── services/               # Geradores .docx locais e hash SHA-512
│   │   ├── utils/                  # Persistência de storage, sanitização EXIF e guard
│   │   ├── app.tsx                 # Orquestrador principal do Wizard
│   │   └── main.tsx                # Ponto de entrada React
│   ├── Dockerfile                  # Build estático opcional com Nginx
│   ├── index.html                  # HTML raiz com CSP restritiva
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

---

## 📄 Licença

Recomenda-se adicionar um arquivo `LICENSE` na raiz do repositório (ex.: MIT ou Apache-2.0) para formalizar os termos de uso e redistribuição do código-fonte.