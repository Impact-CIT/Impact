import React, { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } from 'react';
import { createPortal } from 'react-dom';
import HTMLFlipBook from 'react-pageflip';
import { Document, pdfjs, useDocumentContext } from 'react-pdf';
import {
    abortBackgroundPrefetches,
    buildEditionPrefetchOrder,
    countCachedPages,
    getCachedPageUrl,
    isPageReadyInMemory,
    markPageLoaded,
    peekCachedPageUrl,
    prefetchEditionConcurrently,
} from '../lib/magazineCache';

// Use the exact pdfjs-dist worker bundled with react-pdf (served by vite.config.js in dev & emitted to dist/assets in build)
pdfjs.GlobalWorkerOptions.workerSrc = '/assets/pdf.worker.min.mjs';

// Memoized options so <Document /> never reloads on re-renders.
// disableAutoFetch streams only needed byte ranges first instead of downloading 30-70 MB up front.
const PDF_DOCUMENT_OPTIONS = {
    disableAutoFetch: true,
    disableStream: false,
    rangeChunkSize: 524288,
};

// Matches PDF.js streaming/chunked configuration for linearized PDFs (e.g. OptimisedEdition-3).
const CHUNKED_RANGE_SIZE = 64 * 1024;
const CHUNKED_PDF_OPTIONS = {
    disableRange: false,
    disableStream: true,
    disableAutoFetch: true,
    rangeChunkSize: CHUNKED_RANGE_SIZE,
};

// Supabase public Storage sends Accept-Ranges: bytes on HEAD/GET but omits Access-Control-Expose-Headers,
// so browsers hide Accept-Ranges from pdf.js and would otherwise fall back to downloading the whole PDF.
// Using PDFDataRangeTransport directly fetches explicit 206 Partial Content byte ranges.
class SupabaseRangeTransport extends pdfjs.PDFDataRangeTransport {
    constructor(url, length, initialData) {
        super(length, initialData);
        this.url = url;
        this.loadedBytes = initialData?.byteLength || 0;
        this.controllers = new Set();
        this.disposed = false;
    }

    requestDataRange(begin, end) {
        if (this.disposed || end <= begin) return;
        const controller = new AbortController();
        this.controllers.add(controller);

        fetch(this.url, {
            headers: { Range: `bytes=${begin}-${end - 1}` },
            signal: controller.signal,
        })
            .then(async (res) => {
                if (res.status !== 206 && res.status !== 200) {
                    throw new Error(`Range request failed with HTTP ${res.status}`);
                }
                const buf = new Uint8Array(await res.arrayBuffer());
                if (this.disposed || controller.signal.aborted) return;
                this.loadedBytes = Math.min(this.length, this.loadedBytes + buf.byteLength);
                this.onDataProgress(this.loadedBytes, this.length);
                this.onDataRange(begin, buf);
            })
            .catch((err) => {
                if (this.disposed || err?.name === 'AbortError') return;
                console.error('PDF range chunk fetch failed:', err);
            })
            .finally(() => {
                this.controllers.delete(controller);
            });
    }

    abort() {
        // Only cancel currently in-flight fetches so React.StrictMode double-mounts can reuse this transport.
        for (const controller of this.controllers) {
            controller.abort();
        }
        this.controllers.clear();
    }

    dispose() {
        this.disposed = true;
        this.abort();
    }
}

async function createRangeTransportIfSupported(url, signal) {
    const headRes = await fetch(url, { method: 'HEAD', signal });
    const length = Number.parseInt(headRes.headers.get('content-length') || '', 10);
    if (!headRes.ok || !Number.isInteger(length) || length <= CHUNKED_RANGE_SIZE * 2) {
        return null;
    }

    const firstEnd = Math.min(length - 1, CHUNKED_RANGE_SIZE - 1);
    const probeRes = await fetch(url, {
        headers: { Range: `bytes=0-${firstEnd}` },
        signal,
    });
    if (probeRes.status !== 206) {
        return null;
    }

    const initialChunk = new Uint8Array(await probeRes.arrayBuffer());
    return new SupabaseRangeTransport(url, length, initialChunk);
}

const MAX_CANVAS_SIDE = 4600;
const MAX_CANVAS_PIXELS = 16_000_000;
const MIN_ZOOM = 50;
const MAX_ZOOM = 300;
const ZOOM_STEP = 25;

const ReaderViewportContext = createContext({
    currentPage: 1,
    currentPageReady: false,
    viewMode: 'single',
    pageWidth: 520,
    pageHeight: 680,
    baseDpr: 1.5,
    renderZoomScale: 1,
    directPdf: null,
    pageImages: null,
    onImageReady: null,
});

const WebpPageImage = ({ src, pageNumber, isPriority, onReady }) => {
    const [resolvedSrc, setResolvedSrc] = useState(() => peekCachedPageUrl(src) || '');
    const [status, setStatus] = useState(() => (isPageReadyInMemory(src) ? 'ready' : 'loading')); // 'loading' | 'ready' | 'error'
    const [dlProgress, setDlProgress] = useState({ loaded: 0, total: 0 });

    useEffect(() => {
        let cancelled = false;
        const memHit = peekCachedPageUrl(src);
        if (memHit) {
            setResolvedSrc(memHit);
            setStatus('ready');
            setDlProgress({ loaded: 0, total: 0 });
            onReady?.(pageNumber, src);
            return undefined;
        }

        setResolvedSrc('');
        setStatus('loading');
        setDlProgress({ loaded: 0, total: 0 });

        getCachedPageUrl(src, {
            priority: isPriority ? 'high' : 'low',
            preDecode: true,
            onProgress: isPriority
                ? (prog) => {
                    if (!cancelled) setDlProgress(prog);
                }
                : undefined,
        }).then((nextSrc) => {
            if (cancelled) return;
            // Empty string means a background fetch was aborted for priority; retry cleanly when remounted/ready
            if (!nextSrc) return;
            setResolvedSrc(nextSrc);
        });

        return () => {
            cancelled = true;
        };
    }, [src, pageNumber, isPriority, onReady]);

    const pct = dlProgress.total > 0 ? Math.min(100, Math.round((dlProgress.loaded / dlProgress.total) * 100)) : null;

    return (
        <>
            {resolvedSrc && (
                <img
                    src={resolvedSrc}
                    alt={`Page ${pageNumber}`}
                    decoding="sync"
                    fetchpriority={isPriority ? 'high' : 'auto'}
                    draggable={false}
                    onLoad={() => {
                        markPageLoaded(src);
                        setStatus('ready');
                        onReady?.(pageNumber, src);
                    }}
                    onError={() => {
                        if (resolvedSrc !== src) {
                            setResolvedSrc(src);
                            return;
                        }
                        setStatus('error');
                        onReady?.(pageNumber, src);
                    }}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        display: 'block',
                        userSelect: 'none',
                        opacity: status === 'ready' ? 1 : 0,
                        transition: isPageReadyInMemory(src) ? 'none' : 'opacity 0.15s ease',
                    }}
                />
            )}
            {status === 'loading' && (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        background: '#FAFAFA',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        color: 'rgba(35,44,151,0.55)',
                    }}
                >
                    <div
                        className="animate-spin"
                        style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            borderTop: '2px solid #232C97',
                            borderBottom: '2px solid rgba(35,44,151,0.15)',
                            borderLeft: '2px solid transparent',
                            borderRight: '2px solid transparent',
                        }}
                    />
                    <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 500 }}>
                        Page {pageNumber}{pct !== null ? ` · ${pct}%` : ''}
                    </span>
                    {dlProgress.loaded > 0 && (
                        <div style={{ width: '160px', display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
                            <div style={{ width: '100%', height: '3px', borderRadius: '9999px', background: 'rgba(35,44,151,0.12)', overflow: 'hidden' }}>
                                <div style={{ width: `${pct ?? 25}%`, height: '100%', background: '#232C97', transition: 'width 0.15s ease' }} />
                            </div>
                            <span style={{ fontSize: '9px', color: '#666666', letterSpacing: '0.06em' }}>
                                {(dlProgress.loaded / (1024 * 1024)).toFixed(1)}
                                {dlProgress.total > 0 ? ` / ${(dlProgress.total / (1024 * 1024)).toFixed(1)} MB` : ' MB'}
                            </span>
                        </div>
                    )}
                </div>
            )}
            {status === 'error' && (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        background: '#FAFAFA',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#666666',
                        fontSize: '12px',
                    }}
                >
                    Unable to load page {pageNumber}
                </div>
            )}
        </>
    );
};

// Renders a PDF page into an offscreen canvas at true zoom resolution and swaps it in atomically,
// eliminating both blurry CSS upscaling and the white flash during high-DPI re-renders.
const PdfCanvas = ({ pageNumber, pageWidth, effectiveDpr, directPdf }) => {
    const docContext = useDocumentContext();
    const pdf = directPdf || docContext?.pdf;
    const canvasRef = useRef(null);
    const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
    const hasRenderedRef = useRef(false);

    useEffect(() => {
        if (!pdf || !pageNumber) return undefined;

        let cancelled = false;
        let renderTask = null;
        let offscreen = null;

        if (!hasRenderedRef.current) {
            setStatus('loading');
        }

        const draw = async () => {
            try {
                const page = await pdf.getPage(pageNumber);
                if (cancelled) return;

                const baseViewport = page.getViewport({ scale: 1 });
                if (baseViewport.width <= 0 || baseViewport.height <= 0) return;

                const cssScale = pageWidth / baseViewport.width;
                let pixelScale = cssScale * effectiveDpr;

                // Keep backing canvas crisp while staying safely inside browser GPU limits
                const rawW = baseViewport.width * pixelScale;
                const rawH = baseViewport.height * pixelScale;
                const maxSide = Math.max(rawW, rawH);
                if (maxSide > MAX_CANVAS_SIDE) {
                    pixelScale *= MAX_CANVAS_SIDE / maxSide;
                }
                const area = baseViewport.width * pixelScale * baseViewport.height * pixelScale;
                if (area > MAX_CANVAS_PIXELS) {
                    pixelScale *= Math.sqrt(MAX_CANVAS_PIXELS / area);
                }

                const viewport = page.getViewport({ scale: pixelScale });
                const targetW = Math.max(1, Math.floor(viewport.width));
                const targetH = Math.max(1, Math.floor(viewport.height));

                offscreen = document.createElement('canvas');
                offscreen.width = targetW;
                offscreen.height = targetH;
                const offCtx = offscreen.getContext('2d', { alpha: false });
                if (!offCtx) return;

                offCtx.fillStyle = '#FFFFFF';
                offCtx.fillRect(0, 0, targetW, targetH);

                renderTask = page.render({
                    canvas: offscreen,
                    canvasContext: offCtx,
                    viewport,
                });

                await renderTask.promise;
                if (cancelled) return;

                const visibleCanvas = canvasRef.current;
                if (visibleCanvas) {
                    visibleCanvas.width = targetW;
                    visibleCanvas.height = targetH;
                    const visCtx = visibleCanvas.getContext('2d', { alpha: false });
                    if (visCtx) {
                        visCtx.drawImage(offscreen, 0, 0);
                    }
                }

                hasRenderedRef.current = true;
                setStatus('ready');
            } catch (err) {
                if (cancelled || err?.name === 'RenderingCancelledException') return;
                console.error(`Error rendering page ${pageNumber}:`, err);
                if (!hasRenderedRef.current) {
                    setStatus('error');
                }
            } finally {
                if (offscreen) {
                    offscreen.width = 0;
                    offscreen.height = 0;
                }
            }
        };

        draw();

        return () => {
            cancelled = true;
            if (renderTask) {
                try {
                    renderTask.cancel();
                } catch {
                    // ignore already-completed task
                }
            }
        };
    }, [pdf, pageNumber, pageWidth, effectiveDpr]);

    useEffect(() => {
        const canvas = canvasRef.current;
        return () => {
            if (canvas) {
                canvas.width = 0;
                canvas.height = 0;
            }
        };
    }, []);

    return (
        <>
            <canvas
                ref={canvasRef}
                style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    userSelect: 'none',
                    opacity: status === 'ready' ? 1 : 0,
                }}
            />
            {status === 'loading' && (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        background: '#FAFAFA',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        color: 'rgba(35,44,151,0.45)',
                    }}
                >
                    <div
                        className="animate-spin"
                        style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '50%',
                            borderTop: '2px solid #232C97',
                            borderBottom: '2px solid rgba(35,44,151,0.15)',
                            borderLeft: '2px solid transparent',
                            borderRight: '2px solid transparent',
                        }}
                    />
                    <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                        Page {pageNumber}
                    </span>
                </div>
            )}
            {status === 'error' && (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        background: '#FAFAFA',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#666666',
                        fontSize: '12px',
                    }}
                >
                    Unable to render page {pageNumber}
                </div>
            )}
        </>
    );
};

const PdfPage = React.forwardRef(({ pageNumber, ...props }, ref) => {
    const {
        currentPage,
        currentPageReady,
        viewMode,
        pageWidth,
        pageHeight,
        baseDpr,
        renderZoomScale,
        directPdf,
        pageImages,
        onImageReady,
    } = useContext(ReaderViewportContext);
    const windowBefore = viewMode === 'double' ? 2 : 2;
    const windowAfter = viewMode === 'double' ? 3 : 3;
    const imageUrl = pageImages ? pageImages[pageNumber - 1] : null;

    const isCurrentSpread =
        pageNumber === currentPage ||
        (viewMode === 'double' && currentPage > 1 && pageNumber === currentPage + 1);
    const inWindow = pageNumber >= currentPage - windowBefore && pageNumber <= currentPage + windowAfter;
    // For WebP editions, give the visible page 100% of bandwidth first before mounting adjacent pages.
    const shouldRender = imageUrl
        ? isCurrentSpread || (inWindow && (currentPageReady || isPageReadyInMemory(imageUrl)))
        : inWindow;
    // Only re-render currently visible page(s) at full zoom resolution to keep flipping fast & memory light.
    const effectiveDpr = isCurrentSpread ? baseDpr * Math.max(1, renderZoomScale) : baseDpr;

    return (
        <div
            ref={ref}
            {...props}
            className={`pdf-page-container ${props.className || ''}`}
            style={{
                ...props.style,
                width: `${pageWidth}px`,
                height: `${pageHeight}px`,
                backgroundColor: '#FFFFFF',
                position: 'relative',
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            {shouldRender ? (
                imageUrl ? (
                    <WebpPageImage
                        src={imageUrl}
                        pageNumber={pageNumber}
                        isPriority={isCurrentSpread}
                        onReady={onImageReady}
                    />
                ) : (
                    <PdfCanvas
                        pageNumber={pageNumber}
                        pageWidth={pageWidth}
                        effectiveDpr={effectiveDpr}
                        directPdf={directPdf}
                    />
                )
            ) : (
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        background: '#FAFAFA',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'rgba(35,44,151,0.18)',
                        fontSize: '11px',
                        letterSpacing: '0.25em',
                        textTransform: 'uppercase',
                    }}
                >
                    {pageNumber}
                </div>
            )}
        </div>
    );
});
PdfPage.displayName = 'PdfPage';

const formatMb = (bytes) => `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const MagazineReader = ({ magazine, onClose }) => {
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPageCount, setTotalPageCount] = useState(0);
    const [pageAspect, setPageAspect] = useState(null); // height / width
    const [zoomLevel, setZoomLevel] = useState(100);
    const [renderZoomScale, setRenderZoomScale] = useState(1);
    const [viewMode, setViewMode] = useState('single');
    const [stageSize, setStageSize] = useState({ width: 1000, height: 640 });
    const [loadProgress, setLoadProgress] = useState({ loaded: 0, total: 0 });
    const [loadError, setLoadError] = useState(null);
    const [retryCount, setRetryCount] = useState(0);
    const [directPdf, setDirectPdf] = useState(null);
    const [preparingSource, setPreparingSource] = useState(false);
    const [currentPageReady, setCurrentPageReady] = useState(false);
    const [cachedPageCount, setCachedPageCount] = useState(0);

    const flipBookRef = useRef(null);
    const stageRef = useRef(null);
    const activeMagKeyRef = useRef(null);

    const pageImages = Array.isArray(magazine?.pageImages) && magazine.pageImages.length > 0
        ? magazine.pageImages
        : null;
    const hasPageImages = Boolean(pageImages);
    const magKey = magazine ? `${magazine.id}-${pageImages?.length || 0}-${magazine.pdfLink || ''}` : null;
    activeMagKeyRef.current = magKey;
    const useRangeStreaming = !hasPageImages && Boolean(magazine?.useRangeStreaming);

    const baseDpr = useMemo(() => {
        if (typeof window === 'undefined') return 1.5;
        return Math.min(Math.max(window.devicePixelRatio || 1, 1.5), 2);
    }, []);

    // Debounce high-DPI PDF re-render so rapid zoom clicks only render once at the final zoom level.
    useEffect(() => {
        const timer = setTimeout(() => {
            setRenderZoomScale(zoomLevel / 100);
        }, 150);
        return () => clearTimeout(timer);
    }, [zoomLevel]);

    // Track real available stage dimensions so every page fits cleanly without overflow
    useEffect(() => {
        if (!magazine || !stageRef.current) return undefined;

        const updateStage = () => {
            const el = stageRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
                setStageSize({ width: rect.width, height: rect.height });
            }
        };

        updateStage();
        const ro = new ResizeObserver(updateStage);
        ro.observe(stageRef.current);
        window.addEventListener('resize', updateStage);

        return () => {
            ro.disconnect();
            window.removeEventListener('resize', updateStage);
        };
    }, [magazine]);

    // Reset reader state when magazine changes
    useEffect(() => {
        if (!magazine) return;
        setCurrentPage(1);
        setTotalPageCount(0);
        setPageAspect(null);
        setZoomLevel(100);
        setRenderZoomScale(1);
        setViewMode('single');
        setLoadProgress({ loaded: 0, total: 0 });
        setLoadError(null);
        setDirectPdf(null);
        setRetryCount(0);
    }, [magKey, magazine]);

    // WebP image-page mode: if pageAspect is already known, mount flipbook immediately so page 1 starts downloading at 0ms.
    useEffect(() => {
        if (!magazine || !pageImages) return undefined;

        let cancelled = false;
        setLoadError(null);
        setLoadProgress({ loaded: 0, total: 0 });
        setCurrentPageReady(isPageReadyInMemory(pageImages[0]));

        if (typeof magazine.pageAspect === 'number' && magazine.pageAspect > 0) {
            setPageAspect(magazine.pageAspect);
            setTotalPageCount(pageImages.length);
            setViewMode(magazine.pageAspect < 1 ? 'single' : window.innerWidth >= 900 ? 'double' : 'single');
            setPreparingSource(false);
            return undefined;
        }

        setPreparingSource(true);
        let fallbackImg = null;
        getCachedPageUrl(pageImages[0], { priority: 'high' }).then((firstSrc) => {
            if (cancelled) return;
            const img = new Image();
            fallbackImg = img;
            img.onload = () => {
                if (cancelled) return;
                markPageLoaded(pageImages[0]);
                const ratio = img.naturalWidth > 0 ? img.naturalHeight / img.naturalWidth : 0.647;
                const isLandscape = img.naturalWidth > img.naturalHeight;
                setPageAspect(ratio);
                setTotalPageCount(pageImages.length);
                setViewMode(isLandscape ? 'single' : window.innerWidth >= 900 ? 'double' : 'single');
                setCurrentPageReady(true);
                setPreparingSource(false);
            };
            img.onerror = () => {
                if (cancelled) return;
                setLoadError(new Error('Unable to load edition cover image. Please check the image URL.'));
                setPreparingSource(false);
            };
            img.src = firstSrc || pageImages[0];
        });

        return () => {
            cancelled = true;
            if (fallbackImg) {
                fallbackImg.onload = null;
                fallbackImg.onerror = null;
            }
        };
    }, [magazine, magKey, pageImages, retryCount]);

    const handleImageReady = useCallback(
        (pageNumber) => {
            const isCurrentSpread =
                pageNumber === currentPage ||
                (viewMode === 'double' && currentPage > 1 && pageNumber === currentPage + 1);
            if (isCurrentSpread) {
                setCurrentPageReady(true);
            }
        },
        [currentPage, viewMode]
    );

    // Sync currentPageReady when flipping to a new page, and yield background bandwidth immediately
    useEffect(() => {
        if (!pageImages) return;
        const url = pageImages[currentPage - 1];
        const secondUrl = viewMode === 'double' && currentPage > 1 ? pageImages[currentPage] : null;
        const ready = isPageReadyInMemory(url) && (!secondUrl || isPageReadyInMemory(secondUrl));
        setCurrentPageReady(ready);
        if (!ready && url) {
            abortBackgroundPrefetches([url, secondUrl]);
        }
    }, [pageImages, currentPage, viewMode]);

    // Track total cached pages for the open edition (live indicator in top header)
    useEffect(() => {
        if (!pageImages || totalPageCount <= 0) {
            setCachedPageCount(0);
            return undefined;
        }
        let cancelled = false;
        countCachedPages(pageImages).then((count) => {
            if (!cancelled) setCachedPageCount(count);
        });
        return () => {
            cancelled = true;
        };
    }, [pageImages, totalPageCount, currentPageReady]);

    // Concurrently cache the rest of the open edition (3 parallel workers + pre-decode nearby pages)
    // AFTER the current page finishes loading so every flip renders near-instantly.
    useEffect(() => {
        if (!pageImages || totalPageCount <= 0 || !currentPageReady) return undefined;

        let cancelled = false;
        const queue = buildEditionPrefetchOrder(pageImages, currentPage);

        prefetchEditionConcurrently(queue, {
            preDecodeCount: 4,
            isCancelled: () => cancelled,
            onProgress: () => {
                if (!cancelled) {
                    countCachedPages(pageImages).then((count) => {
                        if (!cancelled) setCachedPageCount(count);
                    });
                }
            },
        });

        return () => {
            cancelled = true;
        };
    }, [pageImages, totalPageCount, currentPage, currentPageReady]);

    // Dedicated StrictMode-safe 206 range loader for linearized Supabase PDFs.
    // Creates a fresh PDFDataRangeTransport + loadingTask per mount so StrictMode never reuses a destroyed transport.
    useEffect(() => {
        if (!magazine || hasPageImages || !magazine.pdfLink || !useRangeStreaming) {
            setDirectPdf(null);
            if (!hasPageImages) setPreparingSource(false);
            return undefined;
        }

        let cancelled = false;
        let transport = null;
        let loadingTask = null;
        const controller = new AbortController();

        setDirectPdf(null);
        setLoadError(null);
        setPreparingSource(true);

        (async () => {
            try {
                transport = await createRangeTransportIfSupported(magazine.pdfLink, controller.signal);
                if (cancelled) {
                    transport?.dispose();
                    return;
                }

                if (transport) {
                    setLoadProgress({ loaded: transport.loadedBytes, total: transport.length });
                    loadingTask = pdfjs.getDocument({
                        range: transport,
                        ...CHUNKED_PDF_OPTIONS,
                    });
                } else {
                    loadingTask = pdfjs.getDocument({
                        url: magazine.pdfLink,
                        ...CHUNKED_PDF_OPTIONS,
                    });
                }

                loadingTask.onProgress = ({ loaded, total }) => {
                    if (!cancelled) {
                        setLoadProgress({ loaded: loaded || 0, total: total || 0 });
                    }
                };

                const pdfDoc = await loadingTask.promise;
                if (cancelled) {
                    await loadingTask.destroy();
                    return;
                }

                setDirectPdf(pdfDoc);
                setPreparingSource(false);
                await onDocumentLoadSuccess(pdfDoc);
            } catch (err) {
                if (cancelled || err?.name === 'AbortError') return;
                console.error('Error loading chunked PDF in MagazineReader:', err);
                setLoadError(err || new Error('Unable to load PDF'));
                setPreparingSource(false);
            }
        })();

        return () => {
            cancelled = true;
            controller.abort();
            transport?.dispose();
            if (loadingTask) {
                loadingTask.destroy().catch(() => {});
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [magazine, magKey, hasPageImages, useRangeStreaming, retryCount]);

    // Lock body scroll while open
    useEffect(() => {
        if (!magazine) return undefined;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, [magazine]);

    const handleNextPage = useCallback(() => {
        flipBookRef.current?.pageFlip()?.flipNext();
    }, []);

    const handlePrevPage = useCallback(() => {
        flipBookRef.current?.pageFlip()?.flipPrev();
    }, []);

    // Keyboard controls: Escape to close, Left/Right to flip, +/-/0 for zoom
    useEffect(() => {
        if (!magazine) return undefined;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            } else if (e.key === 'ArrowRight') {
                handleNextPage();
            } else if (e.key === 'ArrowLeft') {
                handlePrevPage();
            } else if (e.key === '+' || e.key === '=') {
                setZoomLevel((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP));
            } else if (e.key === '-') {
                setZoomLevel((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP));
            } else if (e.key === '0') {
                setZoomLevel(100);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [magazine, onClose, handleNextPage, handlePrevPage]);

    const onDocumentLoadProgress = useCallback(({ loaded, total }) => {
        setLoadProgress({ loaded: loaded || 0, total: total || 0 });
    }, []);

    const onDocumentLoadSuccess = useCallback(async (pdfDoc) => {
        const expectedKey = activeMagKeyRef.current;
        setLoadError(null);

        try {
            const page1 = await pdfDoc.getPage(1);
            if (activeMagKeyRef.current !== expectedKey) return;

            const vp = page1.getViewport({ scale: 1 });
            const ratio = vp.width > 0 ? vp.height / vp.width : 1.294;
            const isLandscape = vp.width > vp.height;

            setPageAspect(ratio);
            setTotalPageCount(pdfDoc.numPages);
            // Landscape PDFs are already two-page spreads, so default them to single-page view.
            // Portrait PDFs default to a book spread on desktop and single page on smaller screens.
            if (isLandscape) {
                setViewMode('single');
            } else {
                setViewMode(window.innerWidth >= 900 ? 'double' : 'single');
            }
        } catch (err) {
            if (activeMagKeyRef.current !== expectedKey) return;
            setPageAspect(1.294);
            setTotalPageCount(pdfDoc.numPages);
            setViewMode('single');
            console.warn('Could not read page 1 viewport:', err);
        }
    }, []);

    const onDocumentLoadError = useCallback((err) => {
        console.error('Error loading PDF in MagazineReader:', err);
        setLoadError(err || new Error('Unknown PDF loading error'));
    }, []);

    const onPageFlip = useCallback((e) => {
        setCurrentPage((e?.data ?? 0) + 1);
    }, []);

    const handleSliderChange = useCallback((e) => {
        const pageNum = parseInt(e.target.value, 10);
        if (Number.isNaN(pageNum)) return;
        setCurrentPage(pageNum);
        flipBookRef.current?.pageFlip()?.turnToPage(Math.max(0, pageNum - 1));
    }, []);

    // Compute exact fit dimensions inside stageSize
    const bookSize = useMemo(() => {
        const aspect = pageAspect || 1.294;
        const padX = stageSize.width < 640 ? 24 : 56;
        const padY = stageSize.height < 520 ? 20 : 36;
        const availW = Math.max(240, stageSize.width - padX);
        const availH = Math.max(220, stageSize.height - padY);
        const pagesWide = viewMode === 'double' ? 2 : 1;

        let pageWidth = Math.min(availW / pagesWide, availH / aspect);
        let pageHeight = pageWidth * aspect;

        pageWidth = Math.max(180, Math.floor(pageWidth));
        pageHeight = Math.max(130, Math.floor(pageHeight));

        return {
            pageWidth,
            pageHeight,
            wrapperWidth: pageWidth * pagesWide,
            wrapperHeight: pageHeight,
        };
    }, [pageAspect, stageSize.width, stageSize.height, viewMode]);

    // Stable array of page nodes so HTMLFlipBook never re-initializes on page flips
    const flipPages = useMemo(() => {
        if (totalPageCount <= 0) return [];
        return Array.from({ length: totalPageCount }, (_, index) => (
            <PdfPage key={index + 1} pageNumber={index + 1} />
        ));
    }, [totalPageCount]);

    const contextValue = useMemo(
        () => ({
            currentPage,
            currentPageReady,
            viewMode,
            pageWidth: bookSize.pageWidth,
            pageHeight: bookSize.pageHeight,
            baseDpr,
            renderZoomScale,
            directPdf,
            pageImages,
            onImageReady: handleImageReady,
        }),
        [currentPage, currentPageReady, viewMode, bookSize.pageWidth, bookSize.pageHeight, baseDpr, renderZoomScale, directPdf, pageImages, handleImageReady]
    );

    if (!magazine) return null;

    const isLocalPdf = Boolean(magazine.pdfLink?.startsWith('/assets/'));
    const zoomScale = zoomLevel / 100;
    const scaledWidth = Math.round(bookSize.wrapperWidth * zoomScale);
    const scaledHeight = Math.round(bookSize.wrapperHeight * zoomScale);
    const sliderPercent = totalPageCount > 1 ? ((currentPage - 1) / (totalPageCount - 1)) * 100 : 0;
    const progressPercent =
        loadProgress.total > 0 ? Math.min(100, Math.round((loadProgress.loaded / loadProgress.total) * 100)) : null;

    const pageLabel = (() => {
        if (totalPageCount <= 0) return '—';
        if (viewMode === 'double' && currentPage > 1 && currentPage < totalPageCount) {
            return `${currentPage}–${currentPage + 1} / ${totalPageCount}`;
        }
        return `${currentPage} / ${totalPageCount}`;
    })();

    const isLandscapePdf = pageAspect !== null && pageAspect < 0.95;

    return createPortal(
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 99999,
                display: 'flex',
                flexDirection: 'column',
                background: '#FAFAFA',
                color: '#1D1D1D',
                userSelect: 'none',
                overflow: 'hidden',
                fontFamily: 'Inter, system-ui, sans-serif',
            }}
        >
            {/* Top Header Bar */}
            <div
                style={{
                    width: '100%',
                    height: '60px',
                    background: '#FFFFFF',
                    borderBottom: '1px solid rgba(35,44,151,0.1)',
                    padding: '0 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexShrink: 0,
                    zIndex: 30,
                }}
            >
                <button
                    onClick={onClose}
                    style={{
                        background: 'rgba(35,44,151,0.05)',
                        color: '#232C97',
                        padding: '8px 18px',
                        borderRadius: '9999px',
                        border: '1px solid rgba(35,44,151,0.15)',
                        fontSize: '11px',
                        letterSpacing: '0.18em',
                        textTransform: 'uppercase',
                        fontWeight: 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        transition: 'all 0.25s',
                        whiteSpace: 'nowrap',
                    }}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(35,44,151,0.1)';
                        e.currentTarget.style.color = '#1a1f6e';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(35,44,151,0.05)';
                        e.currentTarget.style.color = '#232C97';
                    }}
                >
                    <span style={{ fontSize: '16px', lineHeight: 1 }}>&times;</span> Close Reader
                </button>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
                    <span
                        style={{
                            fontFamily: "'Cormorant Garamond', serif",
                            fontSize: '20px',
                            fontWeight: 700,
                            color: '#232C97',
                            lineHeight: 1.1,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {magazine.title || 'Impact Magazine'}
                    </span>
                    <span
                        style={{
                            fontSize: '10px',
                            letterSpacing: '0.2em',
                            textTransform: 'uppercase',
                            color: '#666666',
                            marginTop: '2px',
                        }}
                    >
                        {magazine.issue || 'Digital Edition'}
                        {isLandscapePdf ? ' · Spread View' : ''}
                        {hasPageImages && totalPageCount > 0 && cachedPageCount > 0
                            ? cachedPageCount >= totalPageCount
                                ? ` · All ${totalPageCount} Cached`
                                : ` · Cached ${cachedPageCount}/${totalPageCount}`
                            : ''}
                    </span>
                </div>

                {magazine.pdfLink ? (
                    <a
                        href={magazine.pdfLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            color: '#232C97',
                            fontSize: '10px',
                            letterSpacing: '0.18em',
                            textTransform: 'uppercase',
                            fontWeight: 600,
                            textDecoration: 'none',
                            padding: '8px 16px',
                            borderRadius: '9999px',
                            border: '1px solid rgba(35,44,151,0.15)',
                            background: 'transparent',
                            whiteSpace: 'nowrap',
                        }}
                    >
                        Open PDF ↗
                    </a>
                ) : (
                    <div style={{ width: '96px' }} />
                )}
            </div>

            {/* Reader Stage */}
            <div
                ref={stageRef}
                style={{
                    width: '100%',
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    position: 'relative',
                    background: '#F5F6FB',
                    overflow: 'auto',
                }}
            >
                {/* Soft ambient glow */}
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        pointerEvents: 'none',
                    }}
                >
                    <div
                        style={{
                            width: '65%',
                            height: '65%',
                            background: '#232C97',
                            opacity: 0.03,
                            filter: 'blur(140px)',
                            borderRadius: '50%',
                        }}
                    />
                </div>

                <div
                    style={{
                        margin: 'auto',
                        padding: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        position: 'relative',
                        zIndex: 10,
                    }}
                >
                    {(() => {
                        const loadingUI = (
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '14px',
                                    color: 'rgba(35,44,151,0.7)',
                                    padding: '24px',
                                }}
                            >
                                <div
                                    className="animate-spin"
                                    style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '50%',
                                        borderTop: '2px solid #232C97',
                                        borderBottom: '2px solid #232C97',
                                        borderLeft: '2px solid transparent',
                                        borderRight: '2px solid transparent',
                                    }}
                                />
                                <p
                                    style={{
                                        fontSize: '11px',
                                        letterSpacing: '0.2em',
                                        textTransform: 'uppercase',
                                        fontWeight: 500,
                                        margin: 0,
                                    }}
                                >
                                    Loading Publication{progressPercent !== null ? ` (${progressPercent}%)` : '...'}
                                </p>
                                {loadProgress.loaded > 0 && (
                                    <div style={{ width: '220px', display: 'flex', flexDirection: 'column', gap: '6px', alignItems: 'center' }}>
                                        <div
                                            style={{
                                                width: '100%',
                                                height: '4px',
                                                borderRadius: '9999px',
                                                background: 'rgba(35,44,151,0.12)',
                                                overflow: 'hidden',
                                            }}
                                        >
                                            <div
                                                style={{
                                                    height: '100%',
                                                    width: `${progressPercent ?? 20}%`,
                                                    background: '#232C97',
                                                    transition: 'width 0.2s ease',
                                                }}
                                            />
                                        </div>
                                        <span style={{ fontSize: '10px', color: '#666666', letterSpacing: '0.08em' }}>
                                            {formatMb(loadProgress.loaded)}
                                            {loadProgress.total > 0 ? ` / ${formatMb(loadProgress.total)}` : ''}
                                        </span>
                                    </div>
                                )}
                            </div>
                        );

                        const errorUI = (
                            <div
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: '12px',
                                    color: '#D32F2F',
                                    padding: '28px 32px',
                                    textAlign: 'center',
                                    background: '#FFFFFF',
                                    borderRadius: '20px',
                                    border: '1px solid rgba(35,44,151,0.12)',
                                    boxShadow: '0 20px 60px -20px rgba(35,44,151,0.2)',
                                    maxWidth: '460px',
                                }}
                            >
                                <p style={{ fontSize: '16px', fontWeight: 600, margin: 0 }}>
                                    {hasPageImages ? 'Unable to load edition' : 'Unable to load PDF'}
                                </p>
                                <p style={{ fontSize: '12px', color: '#666666', margin: 0, lineHeight: 1.5 }}>
                                    {loadError?.message || 'Please verify that the PDF file link is accessible.'}
                                </p>
                                {isLocalPdf && !hasPageImages && (
                                    <p style={{ fontSize: '11px', color: '#232C97', margin: 0, lineHeight: 1.5 }}>
                                        If you just started or changed the server, restart <code>npm run dev</code> so local PDFs are served properly.
                                    </p>
                                )}
                                <div style={{ display: 'flex', gap: '10px', marginTop: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                    <button
                                        onClick={() => {
                                            setLoadError(null);
                                            setLoadProgress({ loaded: 0, total: 0 });
                                            setRetryCount((c) => c + 1);
                                        }}
                                        style={{
                                            padding: '9px 20px',
                                            background: 'rgba(35,44,151,0.08)',
                                            color: '#232C97',
                                            borderRadius: '20px',
                                            border: '1px solid rgba(35,44,151,0.2)',
                                            fontSize: '11px',
                                            textTransform: 'uppercase',
                                            letterSpacing: '0.15em',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Retry
                                    </button>
                                    {magazine.pdfLink && (
                                        <a
                                            href={magazine.pdfLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                padding: '9px 20px',
                                                background: '#232C97',
                                                color: '#FFF',
                                                borderRadius: '20px',
                                                fontSize: '11px',
                                                textTransform: 'uppercase',
                                                letterSpacing: '0.15em',
                                                fontWeight: 600,
                                                textDecoration: 'none',
                                            }}
                                        >
                                            Open PDF Directly
                                        </a>
                                    )}
                                </div>
                            </div>
                        );

                        const flipBookUI = totalPageCount > 0 && pageAspect !== null && (
                            <ReaderViewportContext.Provider value={contextValue}>
                                <div
                                    style={{
                                        width: `${scaledWidth}px`,
                                        height: `${scaledHeight}px`,
                                        position: 'relative',
                                        flexShrink: 0,
                                    }}
                                >
                                    <div
                                        style={{
                                            width: `${bookSize.wrapperWidth}px`,
                                            height: `${bookSize.wrapperHeight}px`,
                                            transform: `scale(${zoomScale})`,
                                            transformOrigin: 'top left',
                                            transition: 'transform 0.2s ease-out',
                                        }}
                                    >
                                        <HTMLFlipBook
                                            key={`${magazine.id}-${viewMode}-${totalPageCount}-${bookSize.pageWidth}x${bookSize.pageHeight}`}
                                            ref={flipBookRef}
                                            width={bookSize.pageWidth}
                                            height={bookSize.pageHeight}
                                            size="fixed"
                                            minWidth={bookSize.pageWidth}
                                            maxWidth={bookSize.pageWidth}
                                            minHeight={bookSize.pageHeight}
                                            maxHeight={bookSize.pageHeight}
                                            showCover={viewMode === 'double'}
                                            usePortrait={viewMode === 'single'}
                                            startPage={Math.max(0, Math.min(currentPage - 1, totalPageCount - 1))}
                                            flippingTime={650}
                                            maxShadowOpacity={0.35}
                                            showPageCorners={true}
                                            mobileScrollSupport={true}
                                            onFlip={onPageFlip}
                                            className="shadow-[0_28px_80px_-20px_rgba(35,44,151,0.28)] rounded-sm"
                                        >
                                            {flipPages}
                                        </HTMLFlipBook>
                                    </div>
                                </div>
                            </ReaderViewportContext.Provider>
                        );

                        if (hasPageImages) {
                            if (loadError) return errorUI;
                            if (preparingSource || totalPageCount <= 0 || pageAspect === null) return loadingUI;
                            return flipBookUI;
                        }

                        if (useRangeStreaming) {
                            if (loadError) return errorUI;
                            if (preparingSource || !directPdf || totalPageCount <= 0 || pageAspect === null) return loadingUI;
                            return flipBookUI;
                        }

                        return (
                            <Document
                                key={`${magazine.id}-${retryCount}`}
                                file={magazine.pdfLink}
                                options={PDF_DOCUMENT_OPTIONS}
                                onLoadProgress={onDocumentLoadProgress}
                                onLoadSuccess={onDocumentLoadSuccess}
                                onLoadError={onDocumentLoadError}
                                loading={loadingUI}
                                error={errorUI}
                            >
                                {flipBookUI}
                            </Document>
                        );
                    })()}
                </div>
            </div>

            {/* Bottom Control Bar */}
            <div
                style={{
                    width: '100%',
                    height: '64px',
                    background: '#FFFFFF',
                    borderTop: '1px solid rgba(35,44,151,0.1)',
                    padding: '0 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    fontSize: '12px',
                    userSelect: 'none',
                    zIndex: 30,
                    flexShrink: 0,
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        color: '#666666',
                        letterSpacing: '0.15em',
                        fontSize: '12px',
                        minWidth: '130px',
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                    }}
                >
                    Page{' '}
                    <span
                        style={{
                            marginLeft: '8px',
                            color: '#232C97',
                            fontWeight: 600,
                            letterSpacing: 'normal',
                        }}
                    >
                        ({pageLabel})
                    </span>
                </div>

                <div
                    style={{
                        flex: 1,
                        maxWidth: '42rem',
                        padding: '0 12px',
                        display: 'flex',
                        alignItems: 'center',
                        position: 'relative',
                    }}
                >
                    <input
                        type="range"
                        min="1"
                        max={Math.max(1, totalPageCount)}
                        value={Math.min(currentPage, Math.max(1, totalPageCount))}
                        step="1"
                        disabled={totalPageCount <= 1}
                        onChange={handleSliderChange}
                        aria-label="Jump to page"
                        style={{
                            width: '100%',
                            height: '4px',
                            borderRadius: '8px',
                            appearance: 'none',
                            cursor: totalPageCount > 1 ? 'pointer' : 'default',
                            outline: 'none',
                            opacity: totalPageCount > 1 ? 1 : 0.4,
                            background: `linear-gradient(to right, #232C97 0%, #232C97 ${sliderPercent}%, #E0E0E0 ${sliderPercent}%, #E0E0E0 100%)`,
                        }}
                    />
                    <style>{`
                        input[type=range]::-webkit-slider-thumb {
                            -webkit-appearance: none;
                            height: 14px;
                            width: 14px;
                            border-radius: 50%;
                            background: #232C97;
                            cursor: pointer;
                            box-shadow: 0 0 10px rgba(35,44,151,0.3);
                            transition: transform 0.2s;
                        }
                        input[type=range]::-webkit-slider-thumb:hover {
                            transform: scale(1.25);
                            box-shadow: 0 0 12px rgba(35,44,151,0.6);
                        }
                    `}</style>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#232C97' }}>
                        <button
                            onClick={handlePrevPage}
                            disabled={totalPageCount <= 0 || currentPage <= 1}
                            title="Previous Page (←)"
                            aria-label="Previous Page"
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'inherit',
                                fontSize: '14px',
                                padding: '4px 6px',
                                cursor: currentPage <= 1 ? 'default' : 'pointer',
                                opacity: totalPageCount <= 0 || currentPage <= 1 ? 0.25 : 1,
                            }}
                        >
                            &#9664;
                        </button>
                        <button
                            onClick={handleNextPage}
                            disabled={totalPageCount <= 0 || currentPage >= totalPageCount}
                            title="Next Page (→)"
                            aria-label="Next Page"
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'inherit',
                                fontSize: '14px',
                                padding: '4px 6px',
                                cursor: currentPage >= totalPageCount ? 'default' : 'pointer',
                                opacity: totalPageCount <= 0 || currentPage >= totalPageCount ? 0.25 : 1,
                            }}
                        >
                            &#9654;
                        </button>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            borderLeft: '1px solid rgba(35,44,151,0.12)',
                            paddingLeft: '16px',
                            height: '24px',
                        }}
                    >
                        <button
                            onClick={() => setViewMode('single')}
                            style={{
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                background: 'none',
                                border: 'none',
                                opacity: viewMode === 'single' ? 1 : 0.3,
                            }}
                            title="Single Page View"
                            aria-label="Single Page View"
                        >
                            <div style={{ width: '12px', height: '20px', border: '2px solid #232C97', borderRadius: '2px' }} />
                        </button>
                        <button
                            onClick={() => setViewMode('double')}
                            style={{
                                padding: '4px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                background: 'none',
                                border: 'none',
                                opacity: viewMode === 'double' ? 1 : 0.3,
                            }}
                            title="Double Page Spread View"
                            aria-label="Double Page Spread View"
                        >
                            <div style={{ display: 'flex', gap: '2px' }}>
                                <div style={{ width: '9px', height: '20px', border: '2px solid #232C97', borderRadius: '2px' }} />
                                <div style={{ width: '9px', height: '20px', border: '2px solid #232C97', borderRadius: '2px' }} />
                            </div>
                        </button>
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            borderLeft: '1px solid rgba(35,44,151,0.12)',
                            paddingLeft: '16px',
                            height: '24px',
                        }}
                    >
                        <button
                            onClick={() => setZoomLevel((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))}
                            title="Zoom Out (-)"
                            aria-label="Zoom Out"
                            disabled={zoomLevel <= MIN_ZOOM}
                            style={{
                                width: '24px',
                                height: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: zoomLevel <= MIN_ZOOM ? 'default' : 'pointer',
                                opacity: zoomLevel <= MIN_ZOOM ? 0.35 : 1,
                                background: 'none',
                                border: '1.5px solid rgba(35,44,151,0.5)',
                                borderRadius: '50%',
                                color: '#232C97',
                                fontSize: '14px',
                                fontWeight: 700,
                                lineHeight: 1,
                            }}
                        >
                            -
                        </button>
                        <button
                            onClick={() => setZoomLevel(100)}
                            title="Reset Zoom (0)"
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#232C97',
                                fontSize: '11px',
                                fontWeight: 600,
                                minWidth: '40px',
                                cursor: 'pointer',
                                padding: 0,
                            }}
                        >
                            {zoomLevel}%
                        </button>
                        <button
                            onClick={() => setZoomLevel((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))}
                            title="Zoom In (+)"
                            aria-label="Zoom In"
                            disabled={zoomLevel >= MAX_ZOOM}
                            style={{
                                width: '24px',
                                height: '24px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: zoomLevel >= MAX_ZOOM ? 'default' : 'pointer',
                                opacity: zoomLevel >= MAX_ZOOM ? 0.35 : 1,
                                background: 'none',
                                border: '1.5px solid rgba(35,44,151,0.5)',
                                borderRadius: '50%',
                                color: '#232C97',
                                fontSize: '14px',
                                fontWeight: 700,
                                lineHeight: 1,
                            }}
                        >
                            +
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default MagazineReader;
