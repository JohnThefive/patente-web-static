export const MAX_IMAGEM_BYTES = 5 * 1024 * 1024; // 5 MB por figura
export const MAX_FIGURAS_PEDIDO = 20;
export const MAX_IMAGEM_DIMENSAO_PX = 4096; // Limite máximo de largura ou altura em pixels (anti pixel-flood)
export const MAX_IMAGEM_PIXELS = 16_000_000; // Máximo de 16 MP (suficiente para prancha A4 em 300 DPI)
export const TIPOS_IMAGEM_ACEITOS = ["image/png", "image/jpeg", "image/jpg"] as const;

export type FormatoImagemReal = "image/png" | "image/jpeg";

export interface ImagemSanitizadaResultado {
    dataUrl: string;
    exifRemovido: boolean;
}

/**
 * Inspeciona os primeiros bytes (magic bytes) do arquivo para confirmar se é
 * realmente PNG ou JPEG, bloqueando SVGs, executáveis ou arquivos renomeados.
 */
export function detectarFormatoRealPorAssinatura(bytes: Uint8Array): FormatoImagemReal | null {
    // Assinatura PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
        bytes.length >= 8 &&
        bytes[0] === 0x89 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x4e &&
        bytes[3] === 0x47 &&
        bytes[4] === 0x0d &&
        bytes[5] === 0x0a &&
        bytes[6] === 0x1a &&
        bytes[7] === 0x0a
    ) {
        return "image/png";
    }

    // Assinatura JPEG: FF D8 FF
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
        return "image/jpeg";
    }

    return null;
}

/**
 * Extrai largura e altura diretamente do cabeçalho binário (IHDR do PNG ou SOF do JPEG)
 * sem descomprimir os pixels em memória — previne decompression bombs / imagens gigantes.
 */
export function extrairDimensoesCabecalhoImagem(
    bytes: Uint8Array,
    formato: FormatoImagemReal
): { width: number; height: number } | null {
    if (formato === "image/png") {
        // Chunk IHDR começa no byte 12 ("IHDR"), largura em 16..19 e altura em 20..23 (Big-Endian)
        if (
            bytes.length >= 24 &&
            bytes[12] === 0x49 &&
            bytes[13] === 0x48 &&
            bytes[14] === 0x44 &&
            bytes[15] === 0x52
        ) {
            const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
            const width = view.getUint32(16, false);
            const height = view.getUint32(20, false);
            if (width > 0 && height > 0) {
                return { width, height };
            }
        }
        return null;
    }

    // JPEG: percorre marcadores até encontrar SOF (Start of Frame)
    let offset = 2;
    while (offset + 9 < bytes.length) {
        if (bytes[offset] !== 0xff) {
            offset++;
            continue;
        }
        const marker = bytes[offset + 1];
        if (marker === 0xff) {
            offset++;
            continue;
        }
        // Marcadores standalone sem campo de tamanho (SOI, EOI, RST0..RST7, TEM)
        if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
            offset += 2;
            continue;
        }
        if (
            (marker >= 0xc0 && marker <= 0xc3) ||
            (marker >= 0xc5 && marker <= 0xc7) ||
            (marker >= 0xc9 && marker <= 0xcb) ||
            (marker >= 0xcd && marker <= 0xcf)
        ) {
            const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
            const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
            if (width > 0 && height > 0) {
                return { width, height };
            }
            return null;
        }
        const segmentLength = (bytes[offset + 2] << 8) | bytes[offset + 3];
        if (segmentLength < 2) {
            return null;
        }
        offset += 2 + segmentLength;
    }

    return null;
}

/**
 * Valida se as dimensões em pixels respeitam os limites seguros de memória do navegador.
 */
export function validarDimensoesImagem(width: number, height: number): void {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
        throw new Error("Dimensões da imagem inválidas ou corrompidas.");
    }

    if (width > MAX_IMAGEM_DIMENSAO_PX || height > MAX_IMAGEM_DIMENSAO_PX) {
        throw new Error(
            `A imagem tem ${width}×${height} px. O limite máximo permitido é de ${MAX_IMAGEM_DIMENSAO_PX} px por lado.`
        );
    }

    if (width * height > MAX_IMAGEM_PIXELS) {
        const mp = ((width * height) / 1_000_000).toFixed(1);
        throw new Error(
            `A imagem excede o limite seguro de resolução (${mp} MP). Reduza para no máximo ${MAX_IMAGEM_PIXELS / 1_000_000} MP.`
        );
    }
}

/**
 * Valida formato real (magic bytes), tamanho, dimensões (anti pixel-flood)
 * e recodifica localmente via <canvas> em modo fail-closed para remover
 * metadados EXIF (GPS, câmera, data) e eventuais payloads anexados (poliglotas).
 */
export async function sanitizarImagemSemExif(file: File): Promise<ImagemSanitizadaResultado> {
    if (file.size <= 0) {
        throw new Error("O arquivo de imagem selecionado está vazio.");
    }

    if (file.size > MAX_IMAGEM_BYTES) {
        const mb = (file.size / (1024 * 1024)).toFixed(1);
        throw new Error(`A imagem tem ${mb} MB. O limite é de 5 MB por figura.`);
    }

    const tipoNormalizado = (file.type || "").toLowerCase();
    if (
        tipoNormalizado &&
        !TIPOS_IMAGEM_ACEITOS.includes(tipoNormalizado as (typeof TIPOS_IMAGEM_ACEITOS)[number])
    ) {
        throw new Error("Formato inválido. Envie apenas imagens PNG ou JPEG (arquivos SVG e executáveis são bloqueados).");
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const formatoReal = detectarFormatoRealPorAssinatura(bytes);
    if (!formatoReal) {
        throw new Error(
            "Assinatura binária inválida. O arquivo não é uma imagem PNG ou JPEG real (arquivos disfarçados ou SVG são bloqueados)."
        );
    }

    const dimensoesCabecalho = extrairDimensoesCabecalhoImagem(bytes, formatoReal);
    if (!dimensoesCabecalho) {
        throw new Error("Não foi possível ler as dimensões válidas no cabeçalho da imagem.");
    }
    validarDimensoesImagem(dimensoesCabecalho.width, dimensoesCabecalho.height);

    if (typeof document === "undefined" || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
        throw new Error("Ambiente sem suporte a sanitização via canvas. A imagem foi bloqueada por segurança.");
    }

    const blobSeguro = new Blob([bytes], { type: formatoReal });
    const objectUrl = URL.createObjectURL(blobSeguro);
    try {
        const img = await carregarElementoImagem(objectUrl);
        const largura = img.naturalWidth || img.width;
        const altura = img.naturalHeight || img.height;
        validarDimensoesImagem(largura, altura);

        const canvas = document.createElement("canvas");
        canvas.width = largura;
        canvas.height = altura;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
            throw new Error("Não foi possível inicializar o contexto 2D para remover metadados EXIF.");
        }

        ctx.drawImage(img, 0, 0);
        const dataUrl =
            formatoReal === "image/png"
                ? canvas.toDataURL("image/png")
                : canvas.toDataURL("image/jpeg", 0.92);

        return { dataUrl, exifRemovido: true };
    } finally {
        URL.revokeObjectURL(objectUrl);
    }
}

function carregarElementoImagem(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () =>
            reject(new Error("Não foi possível decodificar a imagem selecionada. Verifique se o arquivo não está corrompido."));
        img.src = src;
    });
}
