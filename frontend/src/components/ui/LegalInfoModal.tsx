import React from "react";
import { Shield, Lock, Scale, X, ExternalLink } from "lucide-react";
import { AccessibleModal } from "./AccessibleModal";
import { LegalSectionId, PAGINAS_LEGAIS } from "../../data/avisos";

export interface LegalInfoModalProps {
    secaoAtiva: LegalSectionId | null;
    onChangeSecao: (secao: LegalSectionId) => void;
    onClose: () => void;
}

const GITHUB_PRIVACY_URL =
    "https://docs.github.com/pt/site-policy/privacy-policies/github-general-privacy-statement";

const SECOES_ORDEM: LegalSectionId[] = ["seguranca", "privacidade", "termos"];

const ICONES_SECAO: Record<LegalSectionId, React.ReactNode> = {
    seguranca: <Shield size={15} aria-hidden="true" />,
    privacidade: <Lock size={15} aria-hidden="true" />,
    termos: <Scale size={15} aria-hidden="true" />
};

function renderParagrafoComLink(texto: string): React.ReactNode {
    if (!texto.includes(GITHUB_PRIVACY_URL)) {
        return texto;
    }
    const [antes, depois] = texto.split(GITHUB_PRIVACY_URL);
    return (
        <>
            {antes}
            <a
                href={GITHUB_PRIVACY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-external-link"
            >
                Política de Privacidade do GitHub
                <ExternalLink size={12} aria-hidden="true" />
            </a>
            {depois}
        </>
    );
}

/**
 * Modal de informações legais e técnicas com abas acessíveis:
 * - Como funciona e segurança
 * - Política de Privacidade (LGPD)
 * - Termos de Uso e Aviso Legal
 */
export const LegalInfoModal: React.FC<LegalInfoModalProps> = ({
    secaoAtiva,
    onChangeSecao,
    onClose
}) => {
    if (!secaoAtiva) return null;

    const pagina = PAGINAS_LEGAIS[secaoAtiva];

    return (
        <AccessibleModal
            isOpen={true}
            onClose={onClose}
            dismissible={true}
            titleId="legal-modal-title"
            size="lg"
        >
            <div className="modal-header modal-header--with-close">
                <h2 id="legal-modal-title" className="modal-title">
                    {pagina.titulo}
                </h2>
                <button
                    type="button"
                    className="modal-close-btn"
                    onClick={onClose}
                    aria-label="Fechar janela de informações"
                >
                    <X size={18} aria-hidden="true" />
                </button>
            </div>

            <div className="legal-tabs" role="tablist" aria-label="Informações legais e de segurança">
                {SECOES_ORDEM.map((id) => {
                    const item = PAGINAS_LEGAIS[id];
                    const selecionada = id === secaoAtiva;
                    return (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            id={`tab-${id}`}
                            aria-selected={selecionada}
                            aria-controls={`tabpanel-${id}`}
                            className={`legal-tab ${selecionada ? "legal-tab--active" : ""}`}
                            onClick={() => onChangeSecao(id)}
                        >
                            {ICONES_SECAO[id]}
                            <span>{item.rotuloMenu}</span>
                        </button>
                    );
                })}
            </div>

            <div
                id={`tabpanel-${secaoAtiva}`}
                role="tabpanel"
                aria-labelledby={`tab-${secaoAtiva}`}
                className="modal-body modal-body--scroll"
            >
                <p
                    style={{
                        fontSize: "0.8rem",
                        color: "var(--color-text-muted)",
                        marginTop: 0,
                        marginBottom: "1rem"
                    }}
                >
                    Última atualização: {pagina.ultimaAtualizacao}
                </p>
                {pagina.secoes.map((secao, idx) => (
                    <section key={idx} className="legal-section">
                        <h3 className="legal-section-title">{secao.subtitulo}</h3>
                        {secao.paragrafos.map((p, pIdx) => (
                            <p key={pIdx} className="legal-section-text">
                                {renderParagrafoComLink(p)}
                            </p>
                        ))}
                        {secao.lista && (
                            <ul className="legal-section-list">
                                {secao.lista.map((item, lIdx) => (
                                    <li key={lIdx}>{item}</li>
                                ))}
                            </ul>
                        )}
                    </section>
                ))}
            </div>

            <div className="modal-footer">
                <button type="button" className="btn btn-primary" onClick={onClose}>
                    Fechar
                </button>
            </div>
        </AccessibleModal>
    );
};
