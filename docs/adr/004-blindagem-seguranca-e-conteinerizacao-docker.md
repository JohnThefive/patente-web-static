# ADR 004: Segurança no Navegador, Remoção de EXIF e Empacotamento Estático

* **Status:** Aceito (Atualizado para arquitetura estática)
* **Data:** Novembro de 2026

## Contexto e Problema
Com a migração do **Patente_web** para uma SPA estática hospedada no GitHub Pages (sem backend Python/FastAPI nem conversão PDF via LibreOffice), o modelo de ameaças passou a concentrar-se integralmente no ambiente do navegador e nos arquivos manipulados localmente:

1. **Exfiltração de dados por scripts ou conexões indevidas:** necessidade de restringir conexões de saída para que o conteúdo da invenção não seja enviado a servidores externos.
2. **Metadados EXIF em imagens técnicas:** fotos tiradas por celulares ou câmeras podem conter localização GPS, modelo do dispositivo e data/hora.
3. **Abuso de memória no navegador:** envio de arquivos muito grandes ou dezenas de imagens em base64 no IndexedDB pode causar travamento ou erro de cota.
4. **Riscos operacionais do dispositivo do usuário:** ausência de criptografia em repouso no IndexedDB, modo privado, histórico da área de transferência e uso em máquinas compartilhadas.
5. **Ações destrutivas acidentais:** substituição do rascunho ao preencher exemplo, importar `.json` ou limpar dados sem confirmação clara.

---

## Decisões Arquiteturais

### 1. Medidas de Segurança na Camada Frontend
* **Content Security Policy (CSP) em `frontend/index.html`:** política declarada no `<head>` restringindo conexões a `connect-src 'self' blob:`, `object-src 'none'` e `base-uri 'self'`.
* **Remoção local de metadados EXIF via `<canvas>`:** ao anexar figuras PNG/JPEG (`frontend/src/utils/sanitizeImage.ts`), a imagem é validada (formato PNG/JPEG, limite de 5 MB por imagem e até 20 figuras por pedido) e recodificada localmente em `<canvas>` antes de ser gravada no IndexedDB.
* **Transparência e Avisos Contextuais:** modal inicial versionado (`localStorage` armazena apenas booleano + versão), rodapé fixo com páginas de Segurança, Privacidade (LGPD) e Termos de Uso, avisos contextuais por etapa (`<StepNotice>`) e detecção de `navigator.storage.persist()` / modo privado.
* **Confirmação em Ações Destrutivas:** modal acessível exigindo confirmação antes de sobrescrever ou apagar o rascunho, com opção de baixar backup `.json` antes e alerta para importar apenas arquivos de origem confiável.
* **Sem cookies nem analytics:** nenhum rastreador de terceiros é incluído no bundle.

### 2. Empacotamento e Hospedagem Estática
* **GitHub Pages (`.github/workflows/deploy.yml`):** build estático gerado com `vite build` (`base: './'`) e publicado diretamente como site estático.
* **Docker Opcional (`frontend/Dockerfile` + `frontend/nginx.conf`):** mantido como opção para auto-hospedagem estática em Nginx multi-stage (`node:22-alpine` → `nginx:alpine`), sem necessidade de container de backend ou LibreOffice.

---

## Limitações Reconhecidas
* A execução estática no navegador **não protege** contra extensões maliciosas instaladas no navegador do usuário, malware no sistema operacional, acesso físico de terceiros ao dispositivo ou sincronização de perfil do navegador.
* Os dados salvos no IndexedDB e os arquivos `.json`/`.zip`/`.docx` baixados não são criptografados em repouso.
* A aplicação depende de pacotes npm de terceiros empacotados no build (`docxtemplater`, `pizzip`, `jszip`, `idb-keyval`, `react`, `lucide-react`), que devem ser mantidos atualizados.
