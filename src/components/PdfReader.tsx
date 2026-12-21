import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  ZoomIn,
  ZoomOut,
  AlertTriangle,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

interface PdfReaderProps {
  src: string;
  title?: string;
}

interface PdfLinkRect {
  key: string;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface RawAnnotation {
  subtype?: string;
  url?: string;
  unsafeUrl?: string;
  rect?: number[];
  id?: string;
}

function getSafeExternalUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const PdfReader: React.FC<PdfReaderProps> = ({
  src,
  title = 'ChatGPT Ads Blueprint | Free Edition',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadingTaskRef = useRef<pdfjsLib.PDFDocumentLoadingTask | null>(null);
  const pdfDocRef = useRef<pdfjsLib.PDFDocumentProxy | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(1);
  const [containerWidth, setContainerWidth] = useState<number>(480);
  const [isLoadingDoc, setIsLoadingDoc] = useState<boolean>(true);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pageDims, setPageDims] = useState<{ width: number; height: number } | null>(null);
  const [links, setLinks] = useState<PdfLinkRect[]>([]);

  // Observe available width inside the reader card
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(260, Math.min(el.clientWidth - 24, 560));
      setContainerWidth(next);
    };

    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Load the PDF bytes once via same-origin fetch so it works cleanly in iframes & Vercel
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadPdf() {
      setIsLoadingDoc(true);
      setError(null);
      setNumPages(0);
      setPageNumber(1);

      if (loadingTaskRef.current) {
        await loadingTaskRef.current.destroy().catch(() => {});
        loadingTaskRef.current = null;
      }
      pdfDocRef.current = null;

      try {
        const response = await fetch(src, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Αποτυχία φόρτωσης αρχείου (HTTP ${response.status}).`);
        }

        const contentType = response.headers.get('content-type') || '';
        const buffer = await response.arrayBuffer();
        const bytes = new Uint8Array(buffer);

        // Verify valid PDF signature (%PDF-)
        const isPdfSignature =
          bytes.length >= 5 &&
          bytes[0] === 0x25 &&
          bytes[1] === 0x50 &&
          bytes[2] === 0x44 &&
          bytes[3] === 0x46 &&
          bytes[4] === 0x2d;

        if (!isPdfSignature) {
          throw new Error(
            `Το αρχείο δεν επιστράφηκε ως έγκυρο PDF${contentType ? ` (${contentType})` : ''}.`
          );
        }

        const loadingTask = pdfjsLib.getDocument({ data: bytes });
        loadingTaskRef.current = loadingTask;
        const doc = await loadingTask.promise;

        if (cancelled) {
          await loadingTask.destroy().catch(() => {});
          return;
        }

        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setPageNumber(1);
      } catch (err) {
        if (cancelled) return;
        const message =
          err instanceof Error && err.message
            ? err.message
            : 'Δεν ήταν δυνατή η φόρτωση του PDF.';
        setError(message);
      } finally {
        if (!cancelled) {
          setIsLoadingDoc(false);
        }
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
      controller.abort();
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
      if (loadingTaskRef.current) {
        loadingTaskRef.current.destroy().catch(() => {});
        loadingTaskRef.current = null;
      }
      pdfDocRef.current = null;
    };
  }, [src]);

  // Render the active page onto the canvas at Retina resolution
  useEffect(() => {
    const doc = pdfDocRef.current;
    const canvas = canvasRef.current;
    if (!doc || !canvas || numPages === 0) return;

    let cancelled = false;

    async function renderPage() {
      if (!doc || !canvas) return;

      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }

      setIsRenderingPage(true);

      try {
        const page = await doc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const targetCssWidth = containerWidth * zoom;
        const scale = targetCssWidth / baseViewport.width;
        const viewport = page.getViewport({ scale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const renderViewport = page.getViewport({ scale: scale * dpr });

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const renderTask = page.render({
          canvas,
          viewport: renderViewport,
        });
        renderTaskRef.current = renderTask;

        await renderTask.promise;
        if (cancelled) return;

        setPageDims({ width: viewport.width, height: viewport.height });

        // Extract clickable safe external link annotations for overlay
        try {
          const rawAnnotations = (await page.getAnnotations({ intent: 'display' })) as RawAnnotation[];
          if (cancelled) return;

          const parsedLinks: PdfLinkRect[] = [];
          rawAnnotations.forEach((ann, index) => {
            if (ann.subtype !== 'Link' || !Array.isArray(ann.rect) || ann.rect.length !== 4) {
              return;
            }
            const safeUrl = getSafeExternalUrl(ann.url ?? ann.unsafeUrl);
            if (!safeUrl) return;

            const [x1, y1] = viewport.convertToViewportPoint(ann.rect[0], ann.rect[1]) as [
              number,
              number,
            ];
            const [x2, y2] = viewport.convertToViewportPoint(ann.rect[2], ann.rect[3]) as [
              number,
              number,
            ];
            const x = Math.min(x1, x2);
            const y = Math.min(y1, y2);
            const width = Math.abs(x2 - x1);
            const height = Math.abs(y2 - y1);
            if (width > 1 && height > 1) {
              parsedLinks.push({
                key: `${pageNumber}-${ann.id ?? index}`,
                url: safeUrl,
                x,
                y,
                width,
                height,
              });
            }
          });
          setLinks(parsedLinks);
        } catch {
          if (!cancelled) setLinks([]);
        }
      } catch (err) {
        if (cancelled) return;
        const name = err instanceof Error ? err.name : '';
        if (name !== 'RenderingCancelledException') {
          setError('Δεν ήταν δυνατή η εμφάνιση αυτής της σελίδας.');
        }
      } finally {
        if (!cancelled) {
          setIsRenderingPage(false);
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
        renderTaskRef.current = null;
      }
    };
  }, [pageNumber, numPages, containerWidth, zoom]);

  const canPrev = pageNumber > 1;
  const canNext = pageNumber < numPages;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft' && canPrev) {
      setPageNumber((p) => Math.max(1, p - 1));
    } else if (e.key === 'ArrowRight' && canNext) {
      setPageNumber((p) => Math.min(numPages, p + 1));
    }
  };

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={title}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-[#0F223D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#059669]"
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/80 px-3 py-2.5 text-white sm:px-4">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            aria-label="Προηγούμενη σελίδα"
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600/80 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <span className="min-w-[74px] text-center font-mono text-xs font-semibold tabular-nums text-slate-200 sm:text-sm">
            {numPages > 0 ? `${pageNumber} / ${numPages}` : '— / —'}
          </span>

          <button
            type="button"
            disabled={!canNext}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            aria-label="Επόμενη σελίδα"
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600/80 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={zoom <= 0.75}
            onClick={() => setZoom((z) => Math.max(0.75, Math.round((z - 0.15) * 100) / 100))}
            aria-label="Σμίκρυνση"
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600/80 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="w-11 text-center font-mono text-xs text-slate-300 tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            disabled={zoom >= 1.6}
            onClick={() => setZoom((z) => Math.min(1.6, Math.round((z + 0.15) * 100) / 100))}
            aria-label="Μεγέθυνση"
            className="cursor-pointer inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-600/80 text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="relative flex min-h-[420px] items-start justify-center overflow-x-auto bg-slate-900/60 p-3 sm:p-5">
        {isLoadingDoc && (
          <div className="flex min-h-[380px] flex-col items-center justify-center gap-3 text-slate-200">
            <Loader2 className="h-7 w-7 animate-spin text-[#059669]" aria-hidden="true" />
            <p className="text-sm font-medium">Φόρτωση οδηγού PDF (14 σελίδες)...</p>
          </div>
        )}

        {error && !isLoadingDoc && (
          <div className="flex min-h-[260px] max-w-md flex-col items-center justify-center gap-3 rounded-xl border border-red-400/30 bg-red-950/40 p-6 text-center text-red-100">
            <AlertTriangle className="h-6 w-6 text-red-300" aria-hidden="true" />
            <p className="text-sm font-semibold">{error}</p>
          </div>
        )}

        {!isLoadingDoc && !error && (
          <div className="relative shrink-0 overflow-hidden rounded-lg bg-white shadow-2xl">
            <canvas ref={canvasRef} className="block" />
            {pageDims && links.length > 0 && (
              <svg
                viewBox={`0 0 ${pageDims.width} ${pageDims.height}`}
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {links.map((link) => (
                  <a
                    key={link.key}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pointer-events-auto cursor-pointer"
                  >
                    <rect
                      x={link.x}
                      y={link.y}
                      width={link.width}
                      height={link.height}
                      fill="transparent"
                    />
                  </a>
                ))}
              </svg>
            )}
            {isRenderingPage && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/40">
                <Loader2 className="h-6 w-6 animate-spin text-[#059669]" aria-hidden="true" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Pagination Bar */}
      {numPages > 0 && !error && (
        <div className="flex items-center justify-between gap-3 border-t border-slate-700/80 px-3 py-3 sm:px-4">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            className="cursor-pointer inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-slate-600/80 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 transition-colors sm:text-sm"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Προηγούμενη</span>
          </button>

          <span className="text-xs font-medium text-slate-300 tabular-nums">
            Σελίδα {pageNumber} από {numPages}
          </span>

          <button
            type="button"
            disabled={!canNext}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            className="cursor-pointer inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#047857] disabled:cursor-not-allowed disabled:opacity-40 transition-colors sm:text-sm"
          >
            <span>Επόμενη</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
