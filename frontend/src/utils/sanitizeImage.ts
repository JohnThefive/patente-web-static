export const MAX_IMAGEM_BYTES = 5 * 1024 * 1024; // 5 MB por figura
export const MAX_FIGURAS_PEDIDO = 20;
export const TIPOS_IMAGEM_ACEITOS = ["image/png", "image/jpeg", "image/jpg"] as const;

export interface ImagemSanitizadaResultado {
    dataUrl: string;
    exifRemovido: boolean;
}

/**
 * Valida formato/tamanho da imagem e a recodifica localmente via <canvas>
 * para remover metadados EXIF (localização GPS, modelo de câmera, data, etc.).
 */
export async function sanitizarImagemSemExif(file: File): Promise<ImagemSanitizadaResultado> {
    const tipoNormalizado = (file.type || "").toLowerCase();
    if (!TIPOS_IMAGEM_ACEITOS.includes(tipoNormalizado as (typeof TIPOS_IMAGEM_ACEITOS)[number])) {
        throw new Error("Formato inválido. Envie apenas imagens PNG ou JPEG.");
    }

    if (file.size > MAX_IMAGEM_BYTES) {
        const mb = (file.size / (1024 * 1024)).toFixed(1);
        throw new Error(`A imagem tem ${mb} MB. O limite é de 5 MB por figura.`);
    }

    const mimeSaida = tipoNormalizado === "image/png" ? "image/png" : "image/jpeg";

    // Tenta recodificar via canvas para descartar todos os metadados EXIF
    if (typeof document !== "undefined" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        const objectUrl = URL.createObjectURL(file);
        try {
            const img = await carregarElementoImagem(objectUrl);
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth || img.width;
            canvas.height = img.naturalHeight || img.height;
            const ctx = canvas.getContext("2d");
            if (ctx && canvas.width > 0 && canvas.height > 0) {
                ctx.drawImage(img, 0, 0);
                const dataUrl =
                    mimeSaida === "image/png"
                        ? canvas.toDataURL("image/png")
                        : canvas.toDataURL("image/jpeg", 0.92);
                return { dataUrl, exifRemovido: true };
            }
        } catch {
            // Fallback seguro abaixo caso canvas não esteja disponível no ambiente
        } finally {
            URL.revokeObjectURL(objectUrl);
        }
    }

    const dataUrl = await lerArquivoComoDataUrl(file);
    return { dataUrl, exifRemovido: false };
}

function carregarElementoImagem(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Não foi possível decodificar a imagem selecionada."));
        img.src = src;
    });
}

function lerArquivoComoDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const resultado = event.target?.result;
            if (typeof resultado === "string") {
                resolve(resultado);
            } else {
                reject(new Error("Falha ao ler a imagem selecionada."));
            }
        };
        reader.onerror = () => reject(new Error("Falha ao ler o arquivo de imagem."));
        reader.readAsDataURL(file);
    });
}
