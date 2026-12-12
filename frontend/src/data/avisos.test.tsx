import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
    AVISO_INICIAL,
    AVISO_INICIAL_VERSAO,
    DATA_ATUALIZACAO_DOCUMENTOS_LEGAIS,
    STORAGE_KEY_AVISO_ACEITO,
    PAGINAS_LEGAIS,
    lerAceiteAvisoInicial,
    salvarAceiteAvisoInicial
} from "./avisos";
import {
    destructiveGuardReducer,
    ESTADO_INICIAL_GUARD
} from "../utils/destructiveActionGuard";
import { WelcomeModal } from "../components/ui/WelcomeModal";
import { ConfirmActionModal } from "../components/ui/ConfirmActionModal";
import { LegalInfoModal } from "../components/ui/LegalInfoModal";
import { AppFooter } from "../components/ui/AppFooter";
import { StepNotice } from "../components/ui/StepNotice";
import { App } from "../app";

function criarMockStorage(): Storage {
    const mapa = new Map<string, string>();
    return {
        get length() {
            return mapa.size;
        },
        clear() {
            mapa.clear();
        },
        getItem(key: string) {
            return mapa.has(key) ? mapa.get(key)! : null;
        },
        key(index: number) {
            return Array.from(mapa.keys())[index] ?? null;
        },
        removeItem(key: string) {
            mapa.delete(key);
        },
        setItem(key: string, value: string) {
            mapa.set(key, String(value));
        }
    };
}

describe("Sistema de avisos — persistência do aceite (localStorage)", () => {
    it("retorna false na 1ª visita quando não há aceite salvo", () => {
        const storage = criarMockStorage();
        expect(lerAceiteAvisoInicial(storage)).toBe(false);
    });

    it("salva apenas booleano aceito + versao e retorna true nas visitas seguintes", () => {
        const storage = criarMockStorage();
        const salvou = salvarAceiteAvisoInicial(storage);
        expect(salvou).toBe(true);

        const bruto = storage.getItem(STORAGE_KEY_AVISO_ACEITO);
        expect(bruto).not.toBeNull();
        const objetoSalvo = JSON.parse(bruto!);
        expect(Object.keys(objetoSalvo).sort()).toEqual(["aceito", "versao"]);
        expect(objetoSalvo).toEqual({
            aceito: true,
            versao: AVISO_INICIAL_VERSAO
        });

        expect(lerAceiteAvisoInicial(storage)).toBe(true);
    });

    it("reexibe o aviso quando a versão salva for antiga", () => {
        const storage = criarMockStorage();
        storage.setItem(
            STORAGE_KEY_AVISO_ACEITO,
            JSON.stringify({ aceito: true, versao: "versao-antiga-0.1" })
        );
        expect(lerAceiteAvisoInicial(storage)).toBe(false);
    });

    it("lida com JSON corrompido ou storage bloqueado sem lançar exceção", () => {
        const storageCorrompido = criarMockStorage();
        storageCorrompido.setItem(STORAGE_KEY_AVISO_ACEITO, "{json-invalido");
        expect(lerAceiteAvisoInicial(storageCorrompido)).toBe(false);

        const storageBloqueado: Pick<Storage, "getItem" | "setItem"> = {
            getItem() {
                throw new Error("SecurityError");
            },
            setItem() {
                throw new Error("QuotaExceededError");
            }
        };
        expect(lerAceiteAvisoInicial(storageBloqueado)).toBe(false);
        expect(salvarAceiteAvisoInicial(storageBloqueado)).toBe(false);
    });
});

describe("Modal inicial (1ª visita) e qualidade do texto", () => {
    const windowOriginal = globalThis.window;

    beforeEach(() => {
        const mockStorage = criarMockStorage();
        (globalThis as any).window = {
            localStorage: mockStorage
        };
    });

    afterEach(() => {
        if (windowOriginal === undefined) {
            delete (globalThis as any).window;
        } else {
            (globalThis as any).window = windowOriginal;
        }
    });

    it("exibe o modal inicial na 1ª visita no App com role=dialog e aria-modal=true", () => {
        const html = renderToStaticMarkup(<App />);
        expect(html).toContain('role="dialog"');
        expect(html).toContain('aria-modal="true"');
        expect(html).toContain(AVISO_INICIAL.titulo);
        expect(html).toContain(AVISO_INICIAL.textoBotaoAceite);
        expect(html).toContain("Termos de Uso e Aviso Legal");
        expect(html).toContain("Política de Privacidade (LGPD)");
        expect(html).toContain("Saiba mais");
    });

    it("não exibe o modal inicial no App após aceite salvo na versão atual", () => {
        salvarAceiteAvisoInicial(window.localStorage);
        const html = renderToStaticMarkup(<App />);
        expect(html).not.toContain('id="welcome-modal-title"');
        expect(html).not.toContain(AVISO_INICIAL.textoBotaoAceite);
    });

    it("mantém o texto do aviso inicial conciso (<= 120 palavras) e sem promessas absolutas", () => {
        const textoCompleto = [
            AVISO_INICIAL.titulo,
            ...AVISO_INICIAL.pontos.map((p) => p.texto)
        ].join(" ");
        const totalPalavras = textoCompleto.trim().split(/\s+/).length;
        expect(totalPalavras).toBeLessThanOrEqual(120);
        expect(AVISO_INICIAL.pontos).toHaveLength(4);

        const html = renderToStaticMarkup(
            <WelcomeModal isOpen={true} onAccept={() => {}} onOpenSaibaMais={() => {}} />
        );
        expect(html.toLowerCase()).not.toContain("totalmente seguro");
        expect(html.toLowerCase()).not.toContain("100% conforme");
    });
});

describe("Confirmações de ações destrutivas (Preencher Exemplo, Carregar Rascunho, Limpar)", () => {
    it("exige confirmação via reducer antes de concluir qualquer ação destrutiva", () => {
        const acoes = ["preencherExemplo", "carregarRascunho", "limpar"] as const;

        for (const acao of acoes) {
            const solicitado = destructiveGuardReducer(ESTADO_INICIAL_GUARD, {
                type: "SOLICITAR",
                acao
            });
            expect(solicitado.acaoPendente).toBe(acao);

            const cancelado = destructiveGuardReducer(solicitado, { type: "CANCELAR" });
            expect(cancelado.acaoPendente).toBeNull();

            const confirmado = destructiveGuardReducer(solicitado, { type: "CONFIRMAR" });
            expect(confirmado.acaoPendente).toBeNull();
        }
    });

    it("renderiza modal acessível com aviso de sobrescrita e recomendação de backup para cada ação", () => {
        const htmlExemplo = renderToStaticMarkup(
            <ConfirmActionModal
                acao="preencherExemplo"
                onCancel={() => {}}
                onConfirm={() => {}}
                onBaixarBackup={() => {}}
            />
        );
        expect(htmlExemplo).toContain('role="dialog"');
        expect(htmlExemplo).toContain('aria-modal="true"');
        expect(htmlExemplo).toContain("sobrescrito");
        expect(htmlExemplo).toContain("Baixar backup (.json) antes");

        const htmlCarregar = renderToStaticMarkup(
            <ConfirmActionModal
                acao="carregarRascunho"
                onCancel={() => {}}
                onConfirm={() => {}}
                onBaixarBackup={() => {}}
            />
        );
        expect(htmlCarregar).toContain("substituído");
        expect(htmlCarregar).toContain("origem confiável");

        const htmlLimpar = renderToStaticMarkup(
            <ConfirmActionModal
                acao="limpar"
                onCancel={() => {}}
                onConfirm={() => {}}
                onBaixarBackup={() => {}}
            />
        );
        expect(htmlLimpar).toContain("apagados permanentemente");
        expect(htmlLimpar).toContain("Baixar backup (.json) antes");
    });
});

describe("Rodapé fixo, páginas legais e componente StepNotice", () => {
    it("renderiza rodapé com os 3 links institucionais e abre conteúdo LGPD sem afirmação absoluta", () => {
        const htmlFooter = renderToStaticMarkup(<AppFooter onOpenSecao={() => {}} />);
        expect(htmlFooter).toContain(PAGINAS_LEGAIS.seguranca.rotuloMenu);
        expect(htmlFooter).toContain(PAGINAS_LEGAIS.privacidade.rotuloMenu);
        expect(htmlFooter).toContain(PAGINAS_LEGAIS.termos.rotuloMenu);

        const htmlPrivacidade = renderToStaticMarkup(
            <LegalInfoModal
                secaoAtiva="privacidade"
                onChangeSecao={() => {}}
                onClose={() => {}}
            />
        );
        expect(htmlPrivacidade).toContain("art. 6º");
        expect(htmlPrivacidade).toContain("art. 7º");
        expect(htmlPrivacidade).toContain("art. 18");
        expect(htmlPrivacidade).toContain(`Última atualização: ${DATA_ATUALIZACAO_DOCUMENTOS_LEGAIS}`);
        expect(htmlPrivacidade).toContain("github-general-privacy-statement");
        expect(htmlPrivacidade.toLowerCase()).not.toContain("100% conforme");
        expect(htmlPrivacidade.toLowerCase()).not.toContain("certificado lgpd");

        const htmlTermos = renderToStaticMarkup(
            <LegalInfoModal
                secaoAtiva="termos"
                onChangeSecao={() => {}}
                onClose={() => {}}
            />
        );
        expect(htmlTermos).toContain(`Última atualização: ${DATA_ATUALIZACAO_DOCUMENTOS_LEGAIS}`);
    });

    it("renderiza StepNotice nas variantes info, warning e danger", () => {
        const htmlInfo = renderToStaticMarkup(
            <StepNotice variant="info" title="Info">Conteúdo info</StepNotice>
        );
        expect(htmlInfo).toContain("step-notice--info");
        expect(htmlInfo).toContain('role="note"');

        const htmlWarning = renderToStaticMarkup(
            <StepNotice variant="warning" title="Atenção">Conteúdo warning</StepNotice>
        );
        expect(htmlWarning).toContain("step-notice--warning");

        const htmlDanger = renderToStaticMarkup(
            <StepNotice variant="danger" title="Crítico">Conteúdo danger</StepNotice>
        );
        expect(htmlDanger).toContain("step-notice--danger");
        expect(htmlDanger).toContain('role="alert"');
    });
});
