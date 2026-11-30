import React from "react";
import { Shield, Lock, Scale } from "lucide-react";
import { LegalSectionId, PAGINAS_LEGAIS } from "../../data/avisos";

export interface AppFooterProps {
    onOpenSecao: (secao: LegalSectionId) => void;
}

/**
 * Rodapé fixo com acesso rápido às 3 páginas de transparência:
 * Como funciona e segurança, Política de Privacidade (LGPD) e Termos de Uso e Aviso Legal.
 */
export const AppFooter: React.FC<AppFooterProps> = ({ onOpenSecao }) => {
    return (
        <footer className="app-legal-footer" aria-label="Informações legais e de segurança">
            <div className="app-legal-footer-inner">
                <span className="app-legal-footer-note">
                    Patente_web — Ferramenta independente de apoio à redação (sem vínculo com o INPI).
                </span>

                <nav className="app-legal-footer-nav" aria-label="Links institucionais e legais">
                    <button
                        type="button"
                        className="footer-link-btn"
                        onClick={() => onOpenSecao("seguranca")}
                    >
                        <Shield size={13} aria-hidden="true" />
                        {PAGINAS_LEGAIS.seguranca.rotuloMenu}
                    </button>

                    <button
                        type="button"
                        className="footer-link-btn"
                        onClick={() => onOpenSecao("privacidade")}
                    >
                        <Lock size={13} aria-hidden="true" />
                        {PAGINAS_LEGAIS.privacidade.rotuloMenu}
                    </button>

                    <button
                        type="button"
                        className="footer-link-btn"
                        onClick={() => onOpenSecao("termos")}
                    >
                        <Scale size={13} aria-hidden="true" />
                        {PAGINAS_LEGAIS.termos.rotuloMenu}
                    </button>
                </nav>
            </div>
        </footer>
    );
};
