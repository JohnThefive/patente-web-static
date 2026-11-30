import React from "react";
import { ShieldAlert, ExternalLink } from "lucide-react";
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

            <div id="welcome-modal-desc" className="modal-body">
                <ol className="welcome-list">
                    {AVISO_INICIAL.pontos.map((ponto) => (
                        <li key={ponto.id} className="welcome-list-item">
                            {ponto.texto}
                        </li>
                    ))}
                </ol>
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
                    {AVISO_INICIAL.textoBotaoAceite}
                </button>
            </div>
        </AccessibleModal>
    );
};
