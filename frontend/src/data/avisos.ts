/**
 * Textos centralizados de avisos jurídicos, técnicos, de privacidade e de segurança
 * do Patente_web. Atualize `AVISO_INICIAL_VERSAO` sempre que houver alteração relevante
 * nos avisos para que o modal inicial seja exibido novamente.
 */

export const AVISO_INICIAL_VERSAO = "2026-12-v2";
export const DATA_ATUALIZACAO_DOCUMENTOS_LEGAIS = "12 de dezembro de 2026";
export const STORAGE_KEY_AVISO_ACEITO = "patente_web_aviso_aceito";

export type LegalSectionId = "seguranca" | "privacidade" | "termos";
export type DestructiveActionType = "preencherExemplo" | "carregarRascunho" | "limpar";

export interface AceiteAvisoRegistro {
    aceito: boolean;
    versao: string;
}

/**
 * Lê do localStorage se o usuário já aceitou a versão atual do aviso inicial.
 * Armazena apenas um booleano e a versão do aviso (sem dados pessoais nem timestamps).
 */
export function lerAceiteAvisoInicial(
    storage: Pick<Storage, "getItem"> | null = typeof window !== "undefined" ? window.localStorage : null
): boolean {
    if (!storage) return false;
    try {
        const bruto = storage.getItem(STORAGE_KEY_AVISO_ACEITO);
        if (!bruto) return false;
        const parsed = JSON.parse(bruto) as Partial<AceiteAvisoRegistro>;
        return parsed.aceito === true && parsed.versao === AVISO_INICIAL_VERSAO;
    } catch {
        return false;
    }
}

/**
 * Persiste no localStorage apenas o booleano de aceite e a versão atual do aviso.
 */
export function salvarAceiteAvisoInicial(
    storage: Pick<Storage, "setItem"> | null = typeof window !== "undefined" ? window.localStorage : null
): boolean {
    if (!storage) return false;
    try {
        const registro: AceiteAvisoRegistro = {
            aceito: true,
            versao: AVISO_INICIAL_VERSAO
        };
        storage.setItem(STORAGE_KEY_AVISO_ACEITO, JSON.stringify(registro));
        return true;
    } catch {
        return false;
    }
}

export const AVISO_INICIAL = {
    titulo: "Antes de começar",
    pontos: [
        {
            id: "a",
            texto: "Esta é uma ferramenta de apoio à redação. Não é o INPI, não é escritório de propriedade intelectual e não substitui advogado ou agente de PI."
        },
        {
            id: "b",
            texto: "Seus dados ficam salvos apenas neste navegador (IndexedDB), sem criptografia. Não enviamos o conteúdo da sua invenção para nenhum servidor."
        },
        {
            id: "c",
            texto: "Faça backup (.json) e baixe seus documentos: limpar dados do site, usar aba anônima ou trocar de computador apaga o rascunho. O backup .json não inclui imagens."
        },
        {
            id: "d",
            texto: "Não use em computador público ou compartilhado e não divulgue a invenção antes do depósito."
        }
    ],
    textoConfirmacaoLegal: "Ao continuar, você declara ciência dos documentos abaixo:",
    textoBotaoAceite: "Li os Termos e Começar meu Rascunho",
    textoLinkSaibaMais: "Saiba mais sobre segurança"
} as const;

export const AVISOS_CABECALHO = {
    tooltipSalvo: "Salvo neste navegador (sem criptografia). Baixe um backup.",
    tooltipSalvando: "Salvando rascunho neste navegador (sem criptografia)...",
    tooltipCarregando: "Carregando rascunho salvo neste navegador...",
    tooltipErro: "Não foi possível salvar no navegador. Baixe um backup (.json) para não perder seus dados.",
    alertaErroSalvamento: {
        titulo: "Falha ao salvar o rascunho no navegador",
        texto: "Seu rascunho pode ser perdido ao fechar ou recarregar a página (por exemplo, armazenamento cheio ou modo privado). Baixe um backup (.json) agora."
    },
    alertaArmazenamentoNaoPersistente: {
        titulo: "Armazenamento temporário ou modo privado detectado",
        texto: "Este navegador não garantiu armazenamento persistente ou está em modo privado. O rascunho pode ser apagado ao fechar a aba ou quando o sistema liberar espaço. Baixe um backup (.json) com frequência."
    }
} as const;

export const CONFIRMACOES_DESTRUTIVAS: Record<
    DestructiveActionType,
    {
        titulo: string;
        mensagem: string;
        recomendacao: string;
        alertaExtra?: string;
        textoConfirmar: string;
        varianteConfirmar: "primary" | "danger";
    }
> = {
    preencherExemplo: {
        titulo: "Substituir rascunho pelos dados de exemplo?",
        mensagem: "O rascunho atual será sobrescrito pelos dados de exemplo da modalidade selecionada. As alterações não salvas em arquivo serão perdidas.",
        recomendacao: "Recomendação: baixe um backup (.json) antes de continuar. Lembre-se de que o backup .json não inclui imagens.",
        textoConfirmar: "Substituir com exemplo",
        varianteConfirmar: "danger"
    },
    carregarRascunho: {
        titulo: "Carregar rascunho e sobrescrever o atual?",
        mensagem: "Ao importar um arquivo .json, o rascunho atual salvo neste navegador será substituído integralmente.",
        recomendacao: "Recomendação: baixe um backup (.json) do trabalho atual antes de carregar outro arquivo.",
        alertaExtra: "Segurança: importe apenas arquivos .json gerados por você ou recebidos de origem confiável.",
        textoConfirmar: "Escolher arquivo .json",
        varianteConfirmar: "danger"
    },
    limpar: {
        titulo: "Apagar todo o rascunho atual?",
        mensagem: "Todos os textos, figuras, hash, número da GRU e protocolo salvos neste navegador serão apagados permanentemente.",
        recomendacao: "Recomendação: baixe um backup (.json) e guarde suas imagens antes de limpar.",
        textoConfirmar: "Apagar rascunho",
        varianteConfirmar: "danger"
    }
};

export const AVISOS_ETAPAS = {
    etapa1Triagem: {
        titulo: "Triagem orientativa",
        texto: "Esta seleção ajuda a organizar o rascunho, mas não constitui parecer jurídico nem análise de patenteabilidade. Em caso de dúvida sobre a modalidade adequada, consulte um advogado ou agente de propriedade industrial."
    },
    etapa1Novidade: {
        titulo: "Atenção à novidade antes do depósito",
        texto: "Divulgar a invenção antes do depósito (em artigos, redes sociais, feiras, palestras ou repositórios públicos) pode comprometer o requisito de novidade (Lei nº 9.279/96, arts. 11 e 12). Existe período de graça limitado em situações específicas — consulte um profissional antes de tornar qualquer detalhe público."
    },
    etapa2Relatorio: {
        titulo: "Publicação futura e sigilo",
        texto: "Não inclua segredos comerciais ou industriais que você não pretende proteger ou tornar públicos: após o depósito, o pedido de patente é publicado pelo INPI (em regra, após 18 meses). Evite inserir dados pessoais de inventores ou terceiros sem necessidade."
    },
    etapa3Reivindicacoes: {
        titulo: "Publicação do pedido e dados de terceiros",
        texto: "As reivindicações delimitam a proteção pedida e também se tornam públicas após a publicação do pedido (em regra, após 18 meses). Não inclua segredos que não deseje divulgar nem dados pessoais desnecessários de terceiros."
    },
    etapa4Desenhos: {
        titulo: "Cuidados com figuras e imagens",
        itens: [
            "Armazenamento e backup: as imagens ficam salvas no IndexedDB deste navegador, mas NÃO entram no backup .json. Guarde os arquivos originais em pasta própria.",
            "Metadados EXIF: fotos podem conter localização, modelo do dispositivo e data. Ao carregar uma imagem aqui, ela é recodificada localmente via canvas para remover metadados EXIF; ainda assim, revise arquivos sensíveis antes do envio.",
            "Limites técnicos: aceita PNG ou JPEG, com até 5 MB por imagem e até 20 figuras por pedido.",
            "Conteúdo proibido ou sensível: não inclua marcas de terceiros, rostos/pessoas ou informações confidenciais que não façam parte da invenção."
        ]
    },
    etapa5Resumo: {
        titulo: "Contagem de palavras auxiliar",
        texto: "O contador de palavras é apenas um apoio de redação. Confira sempre os critérios vigentes do INPI (como a IN PR nº 30/2013 e eventuais atualizações) antes de protocolar."
    },
    etapa6Checklist: {
        textoCheckbox: "Revisei o conteúdo; entendo que a validação é automática e parcial e que o INPI pode emitir exigências.",
        tituloArquivosLocais: "Proteja os arquivos baixados",
        textoArquivosLocais: "O pacote .zip e as minutas .docx baixados ficam gravados no seu dispositivo sem criptografia. Armazene-os em local seguro e evite deixá-los em computadores compartilhados."
    },
    rpcHashLocal: {
        titulo: "Cálculo local no navegador",
        texto: "O hash SHA-512 é calculado no seu dispositivo pela Web Crypto API do navegador. O arquivo do código-fonte não é enviado a nenhum servidor."
    },
    rpcHashCustodia: {
        titulo: "Cadeia de custódia obrigatória",
        texto: "O INPI não guarda o seu código-fonte — apenas o hash. Guarde exatamente o MESMO arquivo usado aqui em ao menos dois locais seguros, sem recompactar, editar ou renomear arquivos internos. O hash comprova a integridade do arquivo nessa data, mas não comprova autoria por si só."
    },
    rpcChecklist: {
        titulo: "Confirme taxas e cuide da área de transferência",
        itens: [
            "Valores e códigos podem mudar: a taxa (R$ 210,00) e o código da GRU (730) são referências que podem ser atualizadas pelo INPI. Confirme sempre no portal oficial antes de pagar.",
            "Área de transferência do sistema: ao clicar em copiar, o hash SHA-512 e o número da GRU ficam salvos no histórico da área de transferência do seu computador. Limpe o histórico se estiver em ambiente compartilhado."
        ]
    }
} as const;

export const PAGINAS_LEGAIS: Record<
    LegalSectionId,
    {
        id: LegalSectionId;
        rotuloMenu: string;
        titulo: string;
        ultimaAtualizacao: string;
        secoes: Array<{ subtitulo: string; paragrafos: string[]; lista?: string[] }>;
    }
> = {
    seguranca: {
        id: "seguranca",
        rotuloMenu: "Como funciona e segurança",
        titulo: "Como funciona e segurança",
        ultimaAtualizacao: DATA_ATUALIZACAO_DOCUMENTOS_LEGAIS,
        secoes: [
            {
                subtitulo: "Arquitetura local-first (sem backend)",
                paragrafos: [
                    "O Patente_web é uma aplicação web estática executada inteiramente no seu navegador, sem servidor de aplicação próprio.",
                    "A geração das minutas .docx, a validação básica de preenchimento e o cálculo de hash SHA-512 (Web Crypto API) ocorrem localmente no seu dispositivo.",
                    "Para montar os documentos Word (.docx), o aplicativo apenas carrega os arquivos de modelo em branco hospedados junto com o próprio site. Além disso, a página usa uma regra de segurança do navegador (CSP) configurada para bloquear conexões com servidores externos."
                ]
            },
            {
                subtitulo: "O que fica salvo no seu navegador",
                paragrafos: [
                    "Seu rascunho é salvo automaticamente no IndexedDB do navegador (chave patente_draft_v1, com intervalo de 600 ms após a digitação). Esse armazenamento é persistente no dispositivo e não é criptografado.",
                    "O rascunho pode conter textos da invenção, imagens em base64, hash SHA-512, número da GRU e número do protocolo.",
                    "No localStorage, salvamos apenas um indicador booleano e a versão do aviso inicial para não exibi-lo repetidamente."
                ]
            },
            {
                subtitulo: "O que NÃO é enviado",
                paragrafos: [
                    "Nenhum texto do relatório, reivindicação, resumo, imagem, arquivo de código-fonte, hash, GRU ou protocolo é enviado a servidores do projeto."
                ]
            },
            {
                subtitulo: "Limitações reais de segurança",
                paragrafos: [
                    "Nenhuma aplicação web é imune a riscos do ambiente do usuário. Considere estas limitações:"
                ],
                lista: [
                    "Extensões do navegador podem ler ou modificar o conteúdo das abas abertas.",
                    "Malware, vírus ou acesso físico ao computador comprometem os dados salvos.",
                    "Múltiplos usuários no mesmo perfil do sistema ou navegador acessam o mesmo IndexedDB.",
                    "Perfis de navegador sincronizados em nuvem ou backups automáticos do sistema podem copiar dados locais.",
                    "Não há criptografia em repouso no IndexedDB nem nos arquivos .json/.zip/.docx baixados.",
                    "O aplicativo utiliza bibliotecas npm de terceiros empacotadas no código executado no navegador."
                ]
            }
        ]
    },
    privacidade: {
        id: "privacidade",
        rotuloMenu: "Política de Privacidade (LGPD)",
        titulo: "Política de Privacidade (LGPD — Lei nº 13.709/2018)",
        ultimaAtualizacao: DATA_ATUALIZACAO_DOCUMENTOS_LEGAIS,
        secoes: [
            {
                subtitulo: "Princípios adotados",
                paragrafos: [
                    "Este projeto foi desenhado segundo os princípios de finalidade, necessidade, segurança e prevenção previstos no art. 6º da Lei Geral de Proteção de Dados (Lei nº 13.709/2018).",
                    "Não coletamos, não armazenamos em servidor próprio e não comercializamos dados pessoais nem o conteúdo das suas invenções. Tudo o que você preenche permanece no seu dispositivo."
                ]
            },
            {
                subtitulo: "Hospedagem no GitHub Pages",
                paragrafos: [
                    "A página estática é hospedada no GitHub Pages. Como provedor de hospedagem, o GitHub pode registrar endereço IP e logs técnicos de acesso para operação e segurança do serviço.",
                    "Consulte a Política de Privacidade do GitHub em: https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement"
                ]
            },
            {
                subtitulo: "Cookies e analytics",
                paragrafos: [
                    "Esta aplicação não utiliza cookies, não usa ferramentas de analytics e não carrega scripts de rastreamento ou publicidade."
                ]
            },
            {
                subtitulo: "Dados pessoais de inventores ou terceiros",
                paragrafos: [
                    "Se você inserir dados pessoais de inventores, coautores ou terceiros nos campos de texto ou imagens, você atua como responsável pelo tratamento dessas informações e deve possuir base legal adequada (art. 7º da LGPD)."
                ]
            },
            {
                subtitulo: "Como apagar todos os dados",
                paragrafos: [
                    "Para apagar o rascunho atual do IndexedDB, clique no botão \"Limpar\" no cabeçalho da aplicação.",
                    "Para remover também o registro do aviso inicial (localStorage) e quaisquer arquivos em cache, limpe os dados de navegação deste site nas configurações do seu navegador."
                ]
            },
            {
                subtitulo: "Contato do responsável (art. 18 da LGPD)",
                paragrafos: [
                    "Para dúvidas sobre privacidade ou solicitações previstas no art. 18 da LGPD, entre em contato com o responsável pelo projeto pelo e-mail: joaogabriel.250111@gmail.com."
                ]
            }
        ]
    },
    termos: {
        id: "termos",
        rotuloMenu: "Termos de Uso e Aviso Legal",
        titulo: "Termos de Uso e Aviso Legal",
        ultimaAtualizacao: DATA_ATUALIZACAO_DOCUMENTOS_LEGAIS,
        secoes: [
            {
                subtitulo: "Natureza da ferramenta e ausência de vínculo com o INPI",
                paragrafos: [
                    "O Patente_web é uma ferramenta independente de apoio à redação e organização de documentos. Não possui vínculo, parceria, endosso ou representação com o Instituto Nacional da Propriedade Industrial (INPI)."
                ]
            },
            {
                subtitulo: "Fornecimento \"no estado em que se encontra\"",
                paragrafos: [
                    "A aplicação é disponibilizada gratuitamente, \"no estado em que se encontra\", sem garantia de disponibilidade contínua, de ausência de falhas, de aceitação formal pelo INPI nem de concessão de patente ou registro de software."
                ]
            },
            {
                subtitulo: "Responsabilidade do usuário",
                paragrafos: [
                    "Você é o único responsável pelo conteúdo técnico e jurídico inserido, pela revisão final das minutas geradas, pela guarda dos arquivos originais e pelo protocolo oficial nos sistemas do INPI.",
                    "As validações da ferramenta são automáticas e parciais e não substituem a análise de advogado ou agente de propriedade industrial."
                ]
            },
            {
                subtitulo: "Atualização de normas e taxas",
                paragrafos: [
                    "Taxas, códigos de GRU e normas citados na interface (como taxa de R$ 210,00, GRU 730, IN PR 30/2013, Portaria 14/2024, Resolução 158/2016, Lei 9.279/96 e Lei 9.609/98) podem sofrer alterações a qualquer momento. Confirme sempre as regras e valores vigentes no portal oficial do INPI."
                ]
            },
            {
                subtitulo: "Licença do código-fonte",
                paragrafos: [
                    "O código-fonte deste projeto é aberto e distribuído sob a licença Apache 2.0 (Apache License, Version 2.0), conforme o arquivo LICENSE disponível na raiz do repositório."
                ]
            }
        ]
    }
};
