import React from "react";
import { AlertTriangle, Download, X } from "lucide-react";
import { AccessibleModal } from "./AccessibleModal";
import { CONFIRMACOES_DESTRUTIVAS, DestructiveActionType } from "../../data/avisos";

export interface ConfirmActionModalProps {
    acao: DestructiveActionType | null;
    onCancel: () => void;
    onConfirm: () => void;
    onBaixarBackup?: () => void;
}

/**
 * Modal de confirmação para ações destrutivas (Preencher Exemplo, Carregar Rascunho, Limpar).
 * Permite baixar o backup (.json) diretamente antes de prosseguir.
 */
export const ConfirmActionModal: React.FC<ConfirmActionModalProps> = ({
    acao,
    onCancel,
    onConfirm,
    onBaixarBackup
}) => {
    if (!acao) return null;

    const config = CONFIRMACOES_DESTRUTIVAS[acao];

    return (
        <AccessibleModal
            isOpen={true}
            onClose={onCancel}
            dismissible={true}
            titleId="confirm-action-title"
            descriptionId="confirm-action-desc"
            size="sm"
        >
            <div className="modal-header modal-header--with-close">
                <div className="modal-title-row">
                    <AlertTriangle size={22} color="#b91c1c" aria-hidden="true" />
                    <h2 id="confirm-action-title" className="modal-title">
                        {config.titulo}
                    </h2>
                </div>
                <button
                    type="button"
                    className="modal-close-btn"
                    onClick={onCancel}
                    aria-label="Fechar janela de confirmação"
                >
                    <X size={18} aria-hidden="true" />
                </button>
            </div>

            <div id="confirm-action-desc" className="modal-body modal-body--scroll">
                <p className="modal-text">{config.mensagem}</p>
                <p className="modal-text modal-text--highlight">{config.recomendacao}</p>
                {config.alertaExtra && (
                    <p className="modal-text modal-text--danger">{config.alertaExtra}</p>
                )}

                {onBaixarBackup && (
                    <div style={{ marginTop: "0.75rem" }}>
                        <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={onBaixarBackup}
                        >
                            <Download size={14} aria-hidden="true" />
                            Baixar backup (.json) antes
                        </button>
                    </div>
                )}
            </div>

            <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                    Cancelar
                </button>
                <button
                    type="button"
                    className={config.varianteConfirmar === "danger" ? "btn btn-danger-solid" : "btn btn-primary"}
                    onClick={onConfirm}
                >
                    {config.textoConfirmar}
                </button>
            </div>
        </AccessibleModal>
    );
};
