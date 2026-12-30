import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, 'dist');
const distAssetsDir = path.resolve(distDir, 'assets');
const bigFilesRoutePrefix = '/assets/Magazine_For_Big_Files/';
const bigFilesDirName = 'Magazine_For_Big_Files';
const bigFilesDir = path.resolve(distAssetsDir, bigFilesDirName);
const pdfWorkerRoute = '/assets/pdf.worker.min.mjs';
const nestedPdfWorkerPath = path.resolve(
    __dirname,
    'node_modules/react-pdf/node_modules/pdfjs-dist/build/pdf.worker.min.mjs'
);
const rootPdfWorkerPath = path.resolve(
    __dirname,
    'node_modules/pdfjs-dist/build/pdf.worker.min.mjs'
);
const reactPdfWorkerPath = fs.existsSync(nestedPdfWorkerPath)
    ? nestedPdfWorkerPath
    : rootPdfWorkerPath;

function cleanExceptPreserved(targetDir, preservedName) {
    if (!fs.existsSync(targetDir)) return;
    for (const entry of fs.readdirSync(targetDir)) {
        if (entry === preservedName) continue;
        fs.rmSync(path.join(targetDir, entry), { recursive: true, force: true });
    }
}

function preserveLocalMagazinePdfs() {
    let isBuild = false;

    return {
        name: 'preserve-local-magazine-pdfs',
        configResolved(config) {
            isBuild = config.command === 'build';
        },
        buildStart() {
            if (!isBuild) return;
            cleanExceptPreserved(distDir, 'assets');
            cleanExceptPreserved(distAssetsDir, bigFilesDirName);
        },
        generateBundle() {
            if (!isBuild) return;
            this.emitFile({
                type: 'asset',
                fileName: 'assets/pdf.worker.min.mjs',
                source: fs.readFileSync(reactPdfWorkerPath),
            });
        },
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
                    return next();
                }

                const pathname = req.url.split('?')[0];
                if (pathname === pdfWorkerRoute) {
                    const stat = fs.statSync(reactPdfWorkerPath);
                    res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
                    res.setHeader('Content-Length', stat.size);
                    res.setHeader('Cache-Control', 'public, max-age=3600');
                    if (req.method === 'HEAD') {
                        res.end();
                        return;
                    }
                    fs.createReadStream(reactPdfWorkerPath).pipe(res);
                    return;
                }

                if (!pathname.startsWith(bigFilesRoutePrefix)) {
                    return next();
                }

                let relName;
                try {
                    relName = decodeURIComponent(pathname.slice(bigFilesRoutePrefix.length));
                } catch {
                    res.statusCode = 400;
                    res.end('Bad Request');
                    return;
                }

                if (!relName || relName.includes('/') || relName.includes('\\')) {
                    return next();
                }

                const filePath = path.resolve(bigFilesDir, relName);
                if (!filePath.startsWith(bigFilesDir + path.sep) || !fs.existsSync(filePath)) {
                    return next();
                }

                const stat = fs.statSync(filePath);
                if (!stat.isFile()) return next();

                const totalSize = stat.size;
                res.setHeader('Content-Type', 'application/pdf');
                res.setHeader('Accept-Ranges', 'bytes');
                res.setHeader('Cache-Control', 'public, max-age=3600');
                res.setHeader('Access-Control-Expose-Headers', 'Accept-Ranges, Content-Length, Content-Range');

                const pipeFile = (options) => {
                    const stream = fs.createReadStream(filePath, options);
                    const cleanup = () => {
                        if (!stream.destroyed) stream.destroy();
                    };
                    req.on('aborted', cleanup);
                    res.on('close', cleanup);
                    stream.on('error', () => {
                        cleanup();
                        if (!res.headersSent) {
                            res.statusCode = 500;
                            res.end('Failed to read PDF file');
                        } else if (!res.writableEnded) {
                            res.end();
                        }
                    });
                    stream.pipe(res);
                };

                const rangeHeader = req.headers.range;
                if (rangeHeader) {
                    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
                    if (!match) {
                        res.statusCode = 416;
                        res.setHeader('Content-Range', `bytes */${totalSize}`);
                        res.end();
                        return;
                    }

                    let start = match[1] ? Number.parseInt(match[1], 10) : 0;
                    let end = match[2] ? Number.parseInt(match[2], 10) : totalSize - 1;

                    if (!match[1] && match[2]) {
                        const suffixLength = Number.parseInt(match[2], 10);
                        start = Math.max(totalSize - suffixLength, 0);
                        end = totalSize - 1;
                    }

                    if (
                        Number.isNaN(start) ||
                        Number.isNaN(end) ||
                        start < 0 ||
                        start >= totalSize ||
                        end < start
                    ) {
                        res.statusCode = 416;
                        res.setHeader('Content-Range', `bytes */${totalSize}`);
                        res.end();
                        return;
                    }

                    end = Math.min(end, totalSize - 1);
                    res.statusCode = 206;
                    res.setHeader('Content-Range', `bytes ${start}-${end}/${totalSize}`);
                    res.setHeader('Content-Length', end - start + 1);

                    if (req.method === 'HEAD') {
                        res.end();
                        return;
                    }

                    pipeFile({ start, end });
                    return;
                }

                res.statusCode = 200;
                res.setHeader('Content-Length', totalSize);
                if (req.method === 'HEAD') {
                    res.end();
                    return;
                }

                pipeFile();
            });
        },
    };
}

export default defineConfig({
    plugins: [react(), preserveLocalMagazinePdfs()],
    build: {
        emptyOutDir: false,
    },

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173,
        strictPort: true,
    }
});
