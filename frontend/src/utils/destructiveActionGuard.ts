import { DestructiveActionType } from "../data/avisos";

export interface DestructiveGuardState {
    acaoPendente: DestructiveActionType | null;
}

export type DestructiveGuardAction =
    | { type: "SOLICITAR"; acao: DestructiveActionType }
    | { type: "CANCELAR" }
    | { type: "CONFIRMAR" };

export const ESTADO_INICIAL_GUARD: DestructiveGuardState = {
    acaoPendente: null
};

export function destructiveGuardReducer(
    state: DestructiveGuardState,
    action: DestructiveGuardAction
): DestructiveGuardState {
    switch (action.type) {
        case "SOLICITAR":
            return { acaoPendente: action.acao };
        case "CANCELAR":
        case "CONFIRMAR":
            return { acaoPendente: null };
        default:
            return state;
    }
}
