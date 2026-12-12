import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import {
    calcularSriSha384,
    aplicarSriNoHtml,
    adaptarCspParaDev
} from "./viteSecurityPlugin";

const __dirname = dirname(fileURLToPath(import.meta.url));

describe("viteSecurityPlugin — SRI e CSP", () => {
    it("calcula hash SRI SHA-384 em base64 corretamente", () => {
        const hash = calcularSriSha384("console.log('patente_web');");
        expect(hash).toMatch(/^sha384-[A-Za-z0-9+/=]{64}$/);
        // Determinístico
        expect(calcularSriSha384("console.log('patente_web');")).toBe(hash);
    });

    it("injeta integrity em scripts e stylesheets compilados preservando crossorigin", () => {
        const htmlEntrada = [
            '<script type="module" crossorigin src="./assets/index-abc.js"></script>',
            '<link rel="stylesheet" crossorigin href="./assets/index-def.css">',
            '<link rel="icon" href="./favicon.ico">'
        ].join("\n");

        const mapa = {
            "assets/index-abc.js": "sha384-JS_HASH",
            "assets/index-def.css": "sha384-CSS_HASH"
        };

        const saida = aplicarSriNoHtml(htmlEntrada, mapa);
        expect(saida).toContain(
            '<script type="module" crossorigin src="./assets/index-abc.js" integrity="sha384-JS_HASH"></script>'
        );
        expect(saida).toContain(
            '<link rel="stylesheet" crossorigin href="./assets/index-def.css" integrity="sha384-CSS_HASH">'
        );
        // Ícone não é stylesheet/modulepreload e não está no mapa
        expect(saida).toContain('<link rel="icon" href="./favicon.ico">');
    });

    it("adiciona crossorigin=\"anonymous\" se o script/link não possuir crossorigin", () => {
        const htmlEntrada = '<script type="module" src="/assets/app.js"></script>';
        const saida = aplicarSriNoHtml(htmlEntrada, { "assets/app.js": "sha384-HASH" });
        expect(saida).toBe(
            '<script type="module" src="/assets/app.js" integrity="sha384-HASH" crossorigin="anonymous"></script>'
        );
    });

    it("não duplica integrity caso a tag já possua o atributo", () => {
        const htmlEntrada =
            '<script type="module" crossorigin src="./assets/app.js" integrity="sha384-EXISTENTE"></script>';
        const saida = aplicarSriNoHtml(htmlEntrada, { "assets/app.js": "sha384-NOVO" });
        expect(saida).toBe(htmlEntrada);
    });

    it("adapta a CSP apenas para o dev server (HMR e HTTP local)", () => {
        const indexHtml = readFileSync(resolve(__dirname, "index.html"), "utf-8");
        const devHtml = adaptarCspParaDev(indexHtml);
        expect(devHtml).toContain("script-src 'self' 'unsafe-inline';");
        expect(devHtml).not.toContain("upgrade-insecure-requests");
    });

    it("mantém a CSP de produção estrita em index.html (sem unsafe-inline em script-src)", () => {
        const indexHtml = readFileSync(resolve(__dirname, "index.html"), "utf-8");
        expect(indexHtml).toContain("script-src 'self';");
        expect(indexHtml).not.toMatch(/script-src[^;]*'unsafe-inline'/);
        expect(indexHtml).toContain("form-action 'none';");
        expect(indexHtml).toContain("upgrade-insecure-requests;");
    });

    it("garante nginx.conf, security-headers.inc e Dockerfile endurecidos", () => {
        const nginxConf = readFileSync(resolve(__dirname, "nginx.conf"), "utf-8");
        const secHeaders = readFileSync(resolve(__dirname, "security-headers.inc"), "utf-8");
        const dockerfile = readFileSync(resolve(__dirname, "Dockerfile"), "utf-8");

        // Nginx sem bloco legado /api/, escutando em 8080 e reaplicando headers em /assets/
        expect(nginxConf).not.toContain("location /api/");
        expect(nginxConf).not.toContain("X-XSS-Protection");
        expect(nginxConf).toContain("listen 8080;");
        expect(nginxConf).toContain("server_tokens off;");
        expect(nginxConf.match(/include \/etc\/nginx\/conf\.d\/security-headers\.inc;/g)?.length).toBe(2);

        // Headers modernos obrigatórios
        expect(secHeaders).toContain("frame-ancestors 'none'");
        expect(secHeaders).toContain("form-action 'none'");
        expect(secHeaders).toContain("Permissions-Policy");
        expect(secHeaders).toContain("Cross-Origin-Opener-Policy");
        expect(secHeaders).toContain("Cross-Origin-Resource-Policy");
        expect(secHeaders).not.toContain("X-XSS-Protection");

        // Dockerfile non-root
        expect(dockerfile).toContain("nginxinc/nginx-unprivileged:alpine");
        expect(dockerfile).toContain("USER nginx");
        expect(dockerfile).toContain("EXPOSE 8080");
        expect(dockerfile).not.toContain("VITE_API_URL");
    });

    it("garante segurança da cadeia de suprimentos no CI/CD (SHAs fixos, npm ci, audit, CodeQL e Dependabot)", () => {
        const deployYml = readFileSync(resolve(__dirname, "../.github/workflows/deploy.yml"), "utf-8");
        const codeqlYml = readFileSync(resolve(__dirname, "../.github/workflows/codeql.yml"), "utf-8");
        const dependabotYml = readFileSync(resolve(__dirname, "../.github/dependabot.yml"), "utf-8");

        // deploy.yml: npm ci estrito e npm audit
        expect(deployYml).toContain("run: npm ci");
        expect(deployYml).not.toContain("npm install");
        expect(deployYml).toContain("npm audit --omit=dev --audit-level=high");

        // Todas as `uses:` em deploy.yml e codeql.yml devem usar commit SHA de 40 hex
        for (const conteudo of [deployYml, codeqlYml]) {
            const usesLinhas = [...conteudo.matchAll(/uses:\s*([^\s#]+)/g)].map((m) => m[1]);
            expect(usesLinhas.length).toBeGreaterThan(0);
            for (const ref of usesLinhas) {
                expect(ref).toMatch(/@[0-9a-f]{40}$/);
            }
        }

        // CodeQL e Dependabot configurados
        expect(codeqlYml).toContain("javascript-typescript");
        expect(dependabotYml).toContain('package-ecosystem: "npm"');
        expect(dependabotYml).toContain('package-ecosystem: "github-actions"');
        expect(dependabotYml).toContain('package-ecosystem: "docker"');
    });
});
