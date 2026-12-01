import type { PDFDocumentProxy } from 'pdfjs-dist';

/** Public URL of a document. Files are copied by scripts/sync-materials.mjs. */
export const pdfUrl = (documentId: string) => `${import.meta.env.BASE_URL}materials/${documentId}.pdf`;

let libPromise: Promise<typeof import('pdfjs-dist')> | null = null;

/** Lazy-load pdf.js only when a PDF is actually opened. */
export function loadPdfJs() {
  libPromise ??= Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]).then(([lib, worker]) => {
    lib.GlobalWorkerOptions.workerSrc = worker.default;
    return lib;
  });
  return libPromise;
}

const cache = new Map<string, Promise<PDFDocumentProxy>>();

/** Uses HTTP range requests so large PDFs open without downloading the whole file. */
export function openPdf(documentId: string) {
  let p = cache.get(documentId);
  if (!p) {
    p = loadPdfJs().then(
      (lib) =>
        lib.getDocument({
          url: pdfUrl(documentId),
          rangeChunkSize: 1 << 20,
          disableAutoFetch: true,
          disableStream: false,
        }).promise,
    );
    p.catch(() => cache.delete(documentId));
    cache.set(documentId, p);
  }
  return p;
}
