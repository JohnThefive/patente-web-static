import React from "react";
import { Info, AlertTriangle, ShieldAlert } from "lucide-react";

export type StepNoticeVariant = "info" | "warning" | "danger";

export interface StepNoticeProps {
    variant: StepNoticeVariant;
    title?: string;
    children: React.ReactNode;
    className?: string;
}

const ICONS: Record<StepNoticeVariant, React.ReactNode> = {
    info: <Info size={18} aria-hidden="true" className="step-notice-icon" />,
    warning: <AlertTriangle size={18} aria-hidden="true" className="step-notice-icon" />,
    danger: <ShieldAlert size={18} aria-hidden="true" className="step-notice-icon" />
};

/**
 * Componente reutilizável de aviso contextual por etapa.
 * Mantém contraste WCAG AA em todas as variantes (info, warning, danger).
 */
export const StepNotice: React.FC<StepNoticeProps> = ({
    variant,
    title,
    children,
    className = ""
}) => {
    const role = variant === "danger" ? "alert" : "note";

    return (
        <div
            role={role}
            className={`step-notice step-notice--${variant} ${className}`.trim()}
        >
            {ICONS[variant]}
            <div className="step-notice-body">
                {title && <strong className="step-notice-title">{title}</strong>}
                <div className="step-notice-content">{children}</div>
            </div>
        </div>
    );
};
