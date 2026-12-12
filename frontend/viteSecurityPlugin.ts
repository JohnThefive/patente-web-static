import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

/**
 * Calcula o hash Subresource Integrity (SRI) no algoritmo SHA-384.
 */
export function calcularSriSha384(conteudo: string | Uint8Array): string {
    const hash = createHash("sha384").update(conteudo).digest("base64");
    return `sha384-${hash}`;
}

/**
 * Normaliza caminhos relativos/absolutos de assets no HTML (ex: "./assets/app.js" -> "assets/app.js").
 */
function normalizarCaminhoAsset(url: string): string {
    return url.replace(/^\.\//, "").replace(/^\//, "");
}

/**
 * Injeta atributos `integrity="sha384-..."` (e `crossorigin`, se ausente)
 * nas tags `<script>` e `<link>` do HTML cujos arquivos estejam presentes no bundle.
 */
export function aplicarSriNoHtml(html: string, mapaHashes: Record<string, string>): string {
    const comScripts = html.replace(/<script\b([^>]*?)\bsrc="([^"]+)"([^>]*)>/gi, (match, antes, src, depois) => {
        if (/\bintegrity=/i.test(match)) {
            return match;
        }
        const chave = normalizarCaminhoAsset(src);
        const integrity = mapaHashes[chave];
        if (!integrity) {
            return match;
        }
        const temCrossorigin = /\bcrossorigin\b/i.test(match);
        const crossoriginAttr = temCrossorigin ? "" : ' crossorigin="anonymous"';
        return `<script${antes}src="${src}"${depois} integrity="${integrity}"${crossoriginAttr}>`;
    });

    return comScripts.replace(/<link\b([^>]*?)\bhref="([^"]+)"([^>]*)>/gi, (match, antes, href, depois) => {
        if (/\bintegrity=/i.test(match)) {
            return match;
        }
        if (!/\brel="(?:stylesheet|modulepreload)"/i.test(match)) {
            return match;
        }
        const chave = normalizarCaminhoAsset(href);
        const integrity = mapaHashes[chave];
        if (!integrity) {
            return match;
        }
        const temCrossorigin = /\bcrossorigin\b/i.test(match);
        const crossoriginAttr = temCrossorigin ? "" : ' crossorigin="anonymous"';
        return `<link${antes}href="${href}"${depois} integrity="${integrity}"${crossoriginAttr}>`;
    });
}

/**
 * Em desenvolvimento (`vite dev`), o React Fast Refresh injeta um script inline
 * e o servidor local roda em HTTP. Esta função relaxa a CSP apenas no dev server,
 * mantendo o `index.html` e o build de produção estritos.
 */
export function adaptarCspParaDev(html: string): string {
    return html
        .replace(/script-src\s+'self'\s*;/i, "script-src 'self' 'unsafe-inline';")
        .replace(/\s*upgrade-insecure-requests\s*;/i, "");
}

/**
 * Plugin Vite zero-dependência para:
 * 1. Injetar Subresource Integrity (SRI SHA-384) em scripts e CSS no build de produção.
 * 2. Preservar o funcionamento do HMR/React Refresh no servidor de desenvolvimento.
 */
export function viteSecurityPlugin(): Plugin {
    return {
        name: "patente-web-security",
        enforce: "post",
        transformIndexHtml: {
            order: "post",
            handler(html, ctx) {
                if (ctx.server) {
                    return adaptarCspParaDev(html);
                }
                return html;
            }
        },
        writeBundle(options, bundle) {
            const outDir = options.dir;
            if (!outDir) {
                return;
            }

            const mapaHashes: Record<string, string> = {};
            const arquivosHtml: string[] = [];

            for (const fileName of Object.keys(bundle)) {
                if (fileName.endsWith(".html")) {
                    arquivosHtml.push(fileName);
                    continue;
                }
                const caminhoAbsoluto = resolve(outDir, fileName);
                const bytesFinais = readFileSync(caminhoAbsoluto);
                mapaHashes[normalizarCaminhoAsset(fileName)] = calcularSriSha384(bytesFinais);
            }

            for (const htmlFile of arquivosHtml) {
                const caminhoHtml = resolve(outDir, htmlFile);
                const htmlAtual = readFileSync(caminhoHtml, "utf-8");
                const htmlComSri = aplicarSriNoHtml(htmlAtual, mapaHashes);
                writeFileSync(caminhoHtml, htmlComSri, "utf-8");
            }
        }
    };
}
