import { describe, it, expect } from "vitest";
import {
    detectarFormatoRealPorAssinatura,
    extrairDimensoesCabecalhoImagem,
    validarDimensoesImagem,
    sanitizarImagemSemExif,
    MAX_IMAGEM_DIMENSAO_PX
} from "./sanitizeImage";
import { validarESanitizarJsonRascunho } from "../hooks/usePatenteDraft";
import { getTemplateUrl } from "../services/docx/templateLoader";
import { gerarHashSha512Arquivo, MAX_ARQUIVO_HASH_BYTES } from "../services/hashGenerator";

/**
 * Monta um cabeçalho PNG mínimo válido (assinatura + chunk IHDR) com largura e altura arbitrárias.
 */
function criarCabecalhoPng(width: number, height: number): Uint8Array<ArrayBuffer> {
    const bytes = new Uint8Array(new ArrayBuffer(33));
    // Assinatura PNG
    bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
    // Comprimento do chunk IHDR = 13
    bytes.set([0x00, 0x00, 0x00, 0x0d], 8);
    // Tipo "IHDR"
    bytes.set([0x49, 0x48, 0x44, 0x52], 12);
    const view = new DataView(bytes.buffer);
    view.setUint32(16, width, false);
    view.setUint32(20, height, false);
    return bytes;
}

/**
 * Monta um cabeçalho JPEG mínimo válido (SOI + SOF0) com largura e altura arbitrárias.
 */
function criarCabecalhoJpeg(width: number, height: number): Uint8Array<ArrayBuffer> {
    const bytes = new Uint8Array(new ArrayBuffer(13));
    // SOI + marcador SOF0
    bytes.set([0xff, 0xd8, 0xff, 0xc0, 0x00, 0x0b, 0x08], 0);
    // Altura (2 bytes BE) e largura (2 bytes BE)
    bytes[7] = (height >> 8) & 0xff;
    bytes[8] = height & 0xff;
    bytes[9] = (width >> 8) & 0xff;
    bytes[10] = width & 0xff;
    return bytes;
}

describe("Blindagem contra uploads maliciosos e vetores de ataque", () => {
    it("bloqueia SVG com código infiltrado (mesmo renomeado para .jpg)", async () => {
        const svgMalicioso = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>');
        expect(detectarFormatoRealPorAssinatura(svgMalicioso)).toBeNull();

        const arquivoDisfarcado = new File([svgMalicioso], "figura1.jpg", { type: "image/jpeg" });
        await expect(sanitizarImagemSemExif(arquivoDisfarcado)).rejects.toThrow(/Assinatura binária inválida/);

        const arquivoSvg = new File([svgMalicioso], "figura1.svg", { type: "image/svg+xml" });
        await expect(sanitizarImagemSemExif(arquivoSvg)).rejects.toThrow(/Formato inválido/);
    });

    it("bloqueia programa executável (MZ/ELF) ou ZIP disfarçado de JPEG", async () => {
        const exeBytes = new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0x03, 0x00, 0x00, 0x00]); // PE/MZ (.exe)
        const elfBytes = new Uint8Array([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]); // ELF Linux
        const zipBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]); // ZIP

        expect(detectarFormatoRealPorAssinatura(exeBytes)).toBeNull();
        expect(detectarFormatoRealPorAssinatura(elfBytes)).toBeNull();
        expect(detectarFormatoRealPorAssinatura(zipBytes)).toBeNull();

        const exeDisfarcado = new File([exeBytes], "foto.jpg", { type: "image/jpeg" });
        await expect(sanitizarImagemSemExif(exeDisfarcado)).rejects.toThrow(/Assinatura binária inválida/);
    });

    it("bloqueia imagem com 20.000 px de largura antes da decodificação (anti pixel-flood)", async () => {
        const pngGigante = criarCabecalhoPng(20000, 500);
        expect(detectarFormatoRealPorAssinatura(pngGigante)).toBe("image/png");
        expect(extrairDimensoesCabecalhoImagem(pngGigante, "image/png")).toEqual({ width: 20000, height: 500 });
        expect(() => validarDimensoesImagem(20000, 500)).toThrow(new RegExp(`${MAX_IMAGEM_DIMENSAO_PX} px`));

        const arquivoPngGigante = new File([pngGigante], "bomba.png", { type: "image/png" });
        await expect(sanitizarImagemSemExif(arquivoPngGigante)).rejects.toThrow(/20000×500 px/);

        const jpegGigante = criarCabecalhoJpeg(20000, 20000);
        expect(extrairDimensoesCabecalhoImagem(jpegGigante, "image/jpeg")).toEqual({ width: 20000, height: 20000 });
        const arquivoJpegGigante = new File([jpegGigante], "bomba.jpg", { type: "image/jpeg" });
        await expect(sanitizarImagemSemExif(arquivoJpegGigante)).rejects.toThrow(/20000×20000 px/);
    });

    it("opera em modo fail-closed para remoção de EXIF (nunca retorna arquivo bruto se canvas indisponível)", async () => {
        const pngValido = criarCabecalhoPng(800, 600);
        const arquivo = new File([pngValido], "desenho.png", { type: "image/png" });
        // Em ambiente Node (sem document/canvas), deve bloquear em vez de devolver o arquivo sem remover EXIF
        await expect(sanitizarImagemSemExif(arquivo)).rejects.toThrow(/sanitização via canvas/);
    });

    it("protege o gerador SHA-512 contra exaustão de RAM e não descompacta ZIPs", async () => {
        // Arquivo com assinatura ZIP é hasheado como bytes puros (não descompacta)
        const zipFake = new File([new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x00, 0x01])], "pacote.zip", {
            type: "application/zip"
        });
        const hash = await gerarHashSha512Arquivo(zipFake);
        expect(hash).toMatch(/^[0-9a-f]{128}$/);

        // Simula arquivo acima do limite seguro de RAM
        const arquivoEnorme = { size: MAX_ARQUIVO_HASH_BYTES + 1 } as File;
        await expect(gerarHashSha512Arquivo(arquivoEnorme)).rejects.toThrow(/excede o limite seguro/);
    });

    it("bloqueia prototype pollution e injeção de SVG via importação de backup JSON", () => {
        const jsonMalicioso = JSON.stringify({
            modalidade: "PI",
            __proto__: { admin: true },
            desenhos: [
                {
                    numero_figura: "1",
                    descricao_breve: "Teste",
                    imagem_base64: "data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9ImFsZXJ0KDEpIi8+"
                }
            ]
        });

        const sanitizado = validarESanitizarJsonRascunho(jsonMalicioso);
        expect((Object.prototype as any).admin).toBeUndefined();
        expect(sanitizado.desenhos[0].imagem_base64).toBeNull();
    });

    it("impede templateLoader de apontar para backends externos ou path traversal", () => {
        expect(() => getTemplateUrl("https://evil.example/malicioso.docx")).toThrow(/mesma origem/);
        expect(() => getTemplateUrl("//evil.example/malicioso.docx")).toThrow(/mesma origem/);
        expect(() => getTemplateUrl("../segredo.docx")).toThrow(/mesma origem/);
    });
});
