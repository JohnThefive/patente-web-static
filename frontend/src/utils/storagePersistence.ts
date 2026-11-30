export type StoragePersistenceStatus =
    | "verificando"
    | "persistente"
    | "nao-persistente"
    | "modo-privado"
    | "indisponivel";

/**
 * Tenta solicitar armazenamento persistente via `navigator.storage.persist()`
 * e aplica heurísticas seguras para detectar modo privado ou cota restrita.
 * Nunca lança exceção em navegadores sem suporte.
 */
export async function verificarPersistenciaArmazenamento(): Promise<StoragePersistenceStatus> {
    if (typeof window === "undefined" || typeof navigator === "undefined") {
        return "verificando";
    }

    // Verifica se IndexedDB está acessível
    if (!("indexedDB" in window) || !window.indexedDB) {
        return "indisponivel";
    }

    // Heurística de modo privado: se localStorage falhar ao gravar, o ambiente está bloqueado/privado
    try {
        const chaveTeste = "__patente_web_storage_probe__";
        window.localStorage.setItem(chaveTeste, "1");
        window.localStorage.removeItem(chaveTeste);
    } catch {
        return "modo-privado";
    }

    const storage = navigator.storage;
    if (!storage) {
        return "nao-persistente";
    }

    try {
        // Heurística comum de navegadores Chromium em modo anônimo: cota muito baixa (< 120 MB)
        if (typeof storage.estimate === "function") {
            const estimativa = await storage.estimate();
            if (typeof estimativa.quota === "number" && estimativa.quota > 0 && estimativa.quota < 120 * 1024 * 1024) {
                return "modo-privado";
            }
        }

        if (typeof storage.persisted === "function") {
            const jaPersistente = await storage.persisted();
            if (jaPersistente) {
                return "persistente";
            }
        }

        if (typeof storage.persist === "function") {
            const concedido = await storage.persist();
            return concedido ? "persistente" : "nao-persistente";
        }
    } catch {
        return "nao-persistente";
    }

    return "nao-persistente";
}
