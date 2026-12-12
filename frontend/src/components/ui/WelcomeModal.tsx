import React from "react";
import { ShieldAlert, ExternalLink, Scale, Lock, ArrowRight } from "lucide-react";
import { AccessibleModal } from "./AccessibleModal";
import { AVISO_INICIAL, LegalSectionId } from "../../data/avisos";

export interface WelcomeModalProps {
    isOpen: boolean;
    onAccept: () => void;
    onOpenSaibaMais: (secao: LegalSectionId) => void;
}

/**
 * Modal de aviso inicial exibido na primeira visita (ou quando a versão do aviso mudar).
 */
export const WelcomeModal: React.FC<WelcomeModalProps> = ({
    isOpen,
    onAccept,
    onOpenSaibaMais
}) => {
    return (
        <AccessibleModal
            isOpen={isOpen}
            dismissible={false}
            titleId="welcome-modal-title"
            descriptionId="welcome-modal-desc"
            size="md"
        >
            <div className="modal-header">
                <div className="modal-title-row">
                    <ShieldAlert size={22} color="var(--color-primary)" aria-hidden="true" />
                    <h2 id="welcome-modal-title" className="modal-title">
                        {AVISO_INICIAL.titulo}
                    </h2>
                </div>
            </div>

            <div id="welcome-modal-desc" className="modal-body modal-body--scroll">
                <ol className="welcome-list">
                    {AVISO_INICIAL.pontos.map((ponto) => (
                        <li key={ponto.id} className="welcome-list-item">
                            {ponto.texto}
                        </li>
                    ))}
                </ol>

                <div
                    style={{
                        marginTop: "1rem",
                        paddingTop: "0.85rem",
                        borderTop: "1px solid var(--color-border)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.5rem"
                    }}
                >
                    <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                        {AVISO_INICIAL.textoConfirmacaoLegal}
                    </span>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
                        <button
                            type="button"
                            className="btn-link"
                            onClick={() => onOpenSaibaMais("termos")}
                        >
                            <Scale size={14} aria-hidden="true" />
                            Termos de Uso e Aviso Legal
                        </button>
                        <button
                            type="button"
                            className="btn-link"
                            onClick={() => onOpenSaibaMais("privacidade")}
                        >
                            <Lock size={14} aria-hidden="true" />
                            Política de Privacidade (LGPD)
                        </button>
                    </div>
                </div>
            </div>

            <div className="modal-footer modal-footer--between">
                <button
                    type="button"
                    className="btn-link"
                    onClick={() => onOpenSaibaMais("seguranca")}
                >
                    <ExternalLink size={14} aria-hidden="true" />
                    {AVISO_INICIAL.textoLinkSaibaMais}
                </button>

                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={onAccept}
                >
                    <span>{AVISO_INICIAL.textoBotaoAceite}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                </button>
            </div>
        </AccessibleModal>
    );
};
