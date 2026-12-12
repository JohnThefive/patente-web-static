import React, { useEffect, useRef } from "react";

export interface AccessibleModalProps {
    isOpen: boolean;
    onClose?: () => void;
    dismissible?: boolean;
    titleId: string;
    descriptionId?: string;
    size?: "sm" | "md" | "lg";
    children: React.ReactNode;
}

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'textarea:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
].join(", ");

/**
 * Modal acessível com `role="dialog"`, `aria-modal="true"`,
 * captura de foco (focus trap), tecla Escape (quando dispensável)
 * e restauração de foco ao fechar.
 */
export const AccessibleModal: React.FC<AccessibleModalProps> = ({
    isOpen,
    onClose,
    dismissible = true,
    titleId,
    descriptionId,
    size = "md",
    children
}) => {
    const dialogRef = useRef<HTMLDivElement>(null);
    const previousFocusRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!isOpen) return;

        previousFocusRef.current = document.activeElement as HTMLElement | null;

        // Move o foco para o primeiro elemento focável ou para o próprio diálogo sem forçar rolagem
        const dialogEl = dialogRef.current;
        if (dialogEl) {
            const focusables = dialogEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
            if (focusables.length > 0) {
                focusables[0].focus({ preventScroll: true });
            } else {
                dialogEl.focus({ preventScroll: true });
            }
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape" && dismissible && onClose) {
                event.preventDefault();
                onClose();
                return;
            }

            if (event.key === "Tab" && dialogRef.current) {
                const focusables = Array.from(
                    dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
                );
                if (focusables.length === 0) {
                    event.preventDefault();
                    return;
                }
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                const active = document.activeElement;

                if (event.shiftKey) {
                    if (active === first || !dialogRef.current.contains(active)) {
                        event.preventDefault();
                        last.focus();
                    }
                } else {
                    if (active === last || !dialogRef.current.contains(active)) {
                        event.preventDefault();
                        first.focus();
                    }
                }
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        const overflowAnterior = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = overflowAnterior;
            previousFocusRef.current?.focus();
        };
    }, [isOpen, dismissible, onClose]);

    if (!isOpen) return null;

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (dismissible && onClose && e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className="modal-backdrop" onClick={handleBackdropClick}>
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                tabIndex={-1}
                className={`modal-dialog modal-dialog--${size}`}
            >
                {children}
            </div>
        </div>
    );
};
