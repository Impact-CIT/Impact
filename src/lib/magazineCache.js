const CACHE_NAME = 'impact-magazine-pages-v1';
const MAX_OBJECT_URLS = 64;
const MAX_CACHE_ENTRIES = 150;

const getMaxDecodedImages = () => {
    if (typeof navigator === 'undefined') return 4;
    const mem = navigator.deviceMemory;
    if (typeof mem === 'number' && mem <= 4) return 3;
    return 6;
};

// In-memory LRU map: remoteUrl -> blobObjectUrl (instant synchronous reads during a session)
const objectUrlCache = new Map();
// Pre-decoded Image objects for the active spread + immediate neighbors (1-frame flips)
const decodedImageCache = new Map();
// Tracks in-flight fetches: url -> { promise, controller, isBackground, progress, listeners }
const inFlightRequests = new Map();
const failedUrls = new Set();

// Tracks how many visible (high-priority) pages are currently downloading so background workers yield
let activeHighPriorityCount = 0;
const idleWaiters = new Set();

const notifyHighPriorityChange = () => {
    if (activeHighPriorityCount === 0) {
        for (const resolve of idleWaiters) {
            resolve();
        }
        idleWaiters.clear();
    }
};

const waitUntilNoHighPriority = (isCancelled) =>
    new Promise((resolve) => {
        if (activeHighPriorityCount === 0 || isCancelled?.()) {
            resolve();
            return;
        }
        const done = () => {
            idleWaiters.delete(done);
            resolve();
        };
        idleWaiters.add(done);
    });

const canUseCacheStorage = () => typeof window !== 'undefined' && 'caches' in window;

const getNetworkProfile = () => {
    if (typeof navigator === 'undefined') return { allowPrefetch: true, concurrency: 3 };
    const conn = navigator.connection;
    if (!conn) return { allowPrefetch: true, concurrency: 3 };
    if (conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') {
        return { allowPrefetch: false, concurrency: 1 };
    }
    if (conn.effectiveType === '3g') {
        return { allowPrefetch: true, concurrency: 2 };
    }
    return { allowPrefetch: true, concurrency: 3 };
};

const rememberObjectUrl = (url, blob) => {
    if (objectUrlCache.has(url)) {
        const existing = objectUrlCache.get(url);
        objectUrlCache.delete(url);
        objectUrlCache.set(url, existing);
        return existing;
    }

    const objectUrl = URL.createObjectURL(blob);
    objectUrlCache.set(url, objectUrl);

    if (objectUrlCache.size > MAX_OBJECT_URLS) {
        const oldestKey = objectUrlCache.keys().next().value;
        if (oldestKey && oldestKey !== url) {
            const oldestObjUrl = objectUrlCache.get(oldestKey);
            objectUrlCache.delete(oldestKey);
            decodedImageCache.delete(oldestKey);
            setTimeout(() => URL.revokeObjectURL(oldestObjUrl), 5000);
        }
    }

    return objectUrl;
};

async function putInCacheSafely(cache, url, blob, contentType) {
    const buildResponse = () =>
        new Response(blob, {
            status: 200,
            headers: {
                'Content-Type': contentType || blob.type || 'image/webp',
            },
        });

    try {
        await cache.put(url, buildResponse());
        const keys = await cache.keys();
        if (keys.length > MAX_CACHE_ENTRIES) {
            const toDelete = keys.length - MAX_CACHE_ENTRIES;
            for (let i = 0; i < toDelete; i++) {
                await cache.delete(keys[i]);
            }
        }
    } catch {
        try {
            const keys = await cache.keys();
            const evictCount = Math.min(keys.length, 15);
            for (let i = 0; i < evictCount; i++) {
                await cache.delete(keys[i]);
            }
            await cache.put(url, buildResponse());
        } catch {
            // Silently ignore if browser forbids storage
        }
    }
}

export const peekCachedPageUrl = (url) => {
    if (!url || !objectUrlCache.has(url)) return null;
    const val = objectUrlCache.get(url);
    objectUrlCache.delete(url);
    objectUrlCache.set(url, val);
    return val;
};

export const isPageReadyInMemory = (url) => Boolean(url && objectUrlCache.has(url));

export const isPageDecoded = (url) => Boolean(url && decodedImageCache.has(url));

export const markPageLoaded = (url) => {
    if (url) {
        failedUrls.delete(url);
    }
};

/**
 * Off-thread pre-decode of a cached blob URL so flipping onto the page paints in a single frame.
 */
export const preDecodePage = async (url, blobUrl) => {
    if (typeof window === 'undefined' || !url || !blobUrl) return;
    if (decodedImageCache.has(url)) {
        const existing = decodedImageCache.get(url);
        decodedImageCache.delete(url);
        decodedImageCache.set(url, existing);
        return;
    }

    try {
        const img = new Image();
        img.src = blobUrl;
        if (typeof img.decode === 'function') {
            await img.decode();
        }
        decodedImageCache.set(url, img);

        const maxDecoded = getMaxDecodedImages();
        while (decodedImageCache.size > maxDecoded) {
            const oldestKey = decodedImageCache.keys().next().value;
            decodedImageCache.delete(oldestKey);
        }
    } catch {
        // Ignore decode failures; <img> will still render normally
    }
};

/**
 * Cancels unrelated background prefetch requests so a newly visible page gets 100% of bandwidth.
 */
export const abortBackgroundPrefetches = (keepUrls = []) => {
    const keepSet = new Set(keepUrls.filter(Boolean));
    for (const [url, entry] of inFlightRequests.entries()) {
        if (entry.isBackground && !keepSet.has(url)) {
            entry.controller.abort();
        }
    }
};

/**
 * Resolves a remote WebP URL to an instant blob: URL backed by memory + persistent Cache Storage.
 * - Supports live streaming download progress (`onProgress({ loaded, total })`)
 * - Automatically promotes an existing background fetch when the user flips to that page
 * - Aborts unrelated background prefetches when called with `priority: 'high'`
 */
export const getCachedPageUrl = (url, { priority = 'auto', onProgress, preDecode = false } = {}) => {
    if (!url) return Promise.resolve('');

    const isHigh = priority === 'high';
    if (isHigh) {
        abortBackgroundPrefetches([url]);
    }

    const memHit = peekCachedPageUrl(url);
    if (memHit) {
        if (preDecode) preDecodePage(url, memHit);
        return Promise.resolve(memHit);
    }

    const existing = inFlightRequests.get(url);
    if (existing) {
        if (onProgress) {
            existing.listeners.add(onProgress);
            if (existing.progress.loaded > 0) {
                onProgress(existing.progress);
            }
        }
        if (isHigh && existing.isBackground) {
            // Promote so background abort won't kill the page the user is looking at right now.
            // The entry's own finally() handler decrements activeHighPriorityCount once it settles.
            existing.isBackground = false;
            activeHighPriorityCount++;
        }
        return existing.promise.finally(() => {
            if (onProgress) existing.listeners.delete(onProgress);
        });
    }

    const controller = new AbortController();
    const listeners = new Set();
    if (onProgress) listeners.add(onProgress);

    const entry = {
        controller,
        isBackground: !isHigh,
        progress: { loaded: 0, total: 0 },
        listeners,
        promise: null,
    };

    if (isHigh) {
        activeHighPriorityCount++;
    }

    const emitProgress = (loaded, total) => {
        entry.progress = { loaded, total };
        for (const fn of entry.listeners) {
            fn(entry.progress);
        }
    };

    const promise = (async () => {
        try {
            let cache = null;
            if (canUseCacheStorage()) {
                try {
                    cache = await caches.open(CACHE_NAME);
                    const cachedResponse = await cache.match(url);
                    if (cachedResponse && cachedResponse.ok) {
                        const blob = await cachedResponse.blob();
                        const objUrl = rememberObjectUrl(url, blob);
                        if (preDecode) {
                            await preDecodePage(url, objUrl);
                        }
                        return objUrl;
                    }
                } catch {
                    cache = null;
                }
            }

            const fetchOpts = {
                mode: 'cors',
                credentials: 'omit',
                signal: controller.signal,
            };
            if (priority && priority !== 'auto') {
                fetchOpts.priority = priority;
            }

            const response = await fetch(url, fetchOpts);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const contentType = response.headers.get('content-type') || 'image/webp';
            const total = Number.parseInt(response.headers.get('content-length') || '', 10) || 0;

            let blob;
            if (response.body && typeof response.body.getReader === 'function' && entry.listeners.size > 0) {
                const reader = response.body.getReader();
                const chunks = [];
                let loaded = 0;

                // eslint-disable-next-line no-constant-condition
                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    chunks.push(value);
                    loaded += value.byteLength;
                    emitProgress(loaded, total);
                }

                blob = new Blob(chunks, { type: contentType });
            } else {
                blob = await response.blob();
                if (total > 0) emitProgress(blob.size, total);
            }

            const objectUrl = rememberObjectUrl(url, blob);
            failedUrls.delete(url);

            if (cache) {
                putInCacheSafely(cache, url, blob, contentType);
            }

            if (preDecode) {
                await preDecodePage(url, objectUrl);
            }

            return objectUrl;
        } catch (err) {
            if (err?.name === 'AbortError') {
                // Aborted background prefetch: let it be retried cleanly later
                return '';
            }
            failedUrls.add(url);
            return url;
        } finally {
            inFlightRequests.delete(url);
            if (!entry.isBackground) {
                activeHighPriorityCount = Math.max(0, activeHighPriorityCount - 1);
                notifyHighPriorityChange();
            }
        }
    })();

    entry.promise = promise;
    inFlightRequests.set(url, entry);

    return promise.finally(() => {
        if (onProgress) entry.listeners.delete(onProgress);
    });
};

export const isPageCached = async (url) => {
    if (!url) return false;
    if (objectUrlCache.has(url)) return true;
    if (!canUseCacheStorage()) return false;
    try {
        const cache = await caches.open(CACHE_NAME);
        return Boolean(await cache.match(url));
    } catch {
        return false;
    }
};

export const countCachedPages = async (pageImages) => {
    if (!Array.isArray(pageImages) || pageImages.length === 0) return 0;
    let count = 0;
    for (const url of pageImages) {
        if (await isPageCached(url)) count++;
    }
    return count;
};

export const prefetchMagazinePage = (url, { force = false, preDecode = false } = {}) => {
    if (typeof window === 'undefined' || !url) return Promise.resolve('');
    const mem = peekCachedPageUrl(url);
    if (mem) {
        if (preDecode) return preDecodePage(url, mem).then(() => mem);
        return Promise.resolve(mem);
    }
    if (inFlightRequests.has(url)) return inFlightRequests.get(url).promise;
    const { allowPrefetch } = getNetworkProfile();
    if (!force && (failedUrls.has(url) || !allowPrefetch)) return Promise.resolve('');
    return getCachedPageUrl(url, { priority: 'low', preDecode });
};

export const prefetchMagazineFirstPage = (magazine) => {
    const firstUrl = magazine?.pageImages?.[0];
    if (!firstUrl) return Promise.resolve('');
    return prefetchMagazinePage(firstUrl, { force: true, preDecode: true });
};

/**
 * Concurrently caches an entire edition (3 parallel workers by default, yields to visible high-priority page)
 * and pre-decodes the nearest upcoming pages so flipping renders in a single frame.
 */
export const prefetchEditionConcurrently = (orderedUrls, { preDecodeCount = 4, isCancelled, onProgress } = {}) => {
    const { allowPrefetch, concurrency } = getNetworkProfile();
    if (typeof window === 'undefined' || !allowPrefetch || !Array.isArray(orderedUrls) || orderedUrls.length === 0) {
        return Promise.resolve();
    }

    const queue = orderedUrls.map((url, idx) => ({ url, shouldDecode: idx < preDecodeCount }));
    let nextIndex = 0;
    let completed = 0;

    const worker = async () => {
        while (!isCancelled?.()) {
            await waitUntilNoHighPriority(isCancelled);
            if (isCancelled?.()) return;

            const idx = nextIndex++;
            if (idx >= queue.length) return;
            const { url, shouldDecode } = queue[idx];

            const result = await prefetchMagazinePage(url, { preDecode: shouldDecode });
            if (isCancelled?.()) return;

            if (result) {
                completed++;
                onProgress?.(completed, url);
            }
        }
    };

    const workers = Array.from({ length: Math.min(concurrency, queue.length) }, () => worker());
    return Promise.all(workers).then(() => undefined);
};

export const scheduleIdleFirstPageWarmup = (magazines) => {
    const { allowPrefetch } = getNetworkProfile();
    if (typeof window === 'undefined' || !Array.isArray(magazines) || !allowPrefetch) {
        return () => {};
    }

    const urls = magazines.map((m) => m?.pageImages?.[0]).filter(Boolean);
    if (urls.length === 0) return () => {};

    let cancelled = false;
    let idleId = null;
    let timeoutId = null;

    const run = async () => {
        for (const url of urls) {
            if (cancelled) return;
            await waitUntilNoHighPriority(() => cancelled);
            if (cancelled) return;
            const cached = await isPageCached(url);
            if (cancelled) return;
            if (!cached) {
                await prefetchMagazinePage(url, { preDecode: true });
            }
        }
    };

    timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        if ('requestIdleCallback' in window) {
            idleId = window.requestIdleCallback(run, { timeout: 2500 });
        } else {
            run();
        }
    }, 1500);

    return () => {
        cancelled = true;
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        if (idleId !== null && 'cancelIdleCallback' in window) {
            window.cancelIdleCallback(idleId);
        }
    };
};

export const buildEditionPrefetchOrder = (pageImages, currentPage) => {
    if (!Array.isArray(pageImages) || pageImages.length === 0) return [];
    const total = pageImages.length;
    const currentIdx = Math.max(0, Math.min(total - 1, currentPage - 1));
    const orderedIndices = [];
    const seen = new Set([currentIdx]);

    const push = (idx) => {
        if (idx >= 0 && idx < total && !seen.has(idx)) {
            seen.add(idx);
            orderedIndices.push(idx);
        }
    };

    push(currentIdx + 1);
    push(currentIdx + 2);
    push(currentIdx - 1);
    push(currentIdx + 3);
    push(currentIdx + 4);

    for (let i = currentIdx + 5; i < total; i++) push(i);
    for (let i = currentIdx - 2; i >= 0; i--) push(i);

    return orderedIndices.map((idx) => pageImages[idx]);
};
