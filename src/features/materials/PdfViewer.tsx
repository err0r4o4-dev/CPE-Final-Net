import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  FileWarning,
  Loader2,
  Maximize,
  Minimize,
  MoveHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { documentById } from '@/data/documents';
import { openPdf, pdfUrl } from './pdf';

type Status = 'loading' | 'ready' | 'error';
const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];

export function PdfViewer() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const doc = documentById(id);
  const maxPage = doc?.pageCount ?? 1;
  const requested = Number(params.get('page'));
  const page = Number.isInteger(requested) && requested >= 1 && requested <= maxPage ? requested : 1;

  const [status, setStatus] = useState<Status>('loading');
  const [rendering, setRendering] = useState(false);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [zoom, setZoom] = useState<number | 'fit'>('fit');
  const [fullscreen, setFullscreen] = useState(false);
  const [pageInput, setPageInput] = useState(String(page));
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const taskRef = useRef<RenderTask | null>(null);

  useEffect(() => {
    setPageInput(String(page));
  }, [page]);

  useEffect(() => {
    if (!doc) return;
    let alive = true;
    setStatus('loading');
    setPdf(null);
    openPdf(doc.id)
      .then((p) => alive && (setPdf(p), setStatus('ready')))
      .catch(() => alive && setStatus('error'));
    return () => {
      alive = false;
    };
  }, [doc]);

  const render = useCallback(async () => {
    if (!pdf || !canvasRef.current || !wrapRef.current) return;
    taskRef.current?.cancel();
    setRendering(true);
    try {
      const p = await pdf.getPage(Math.min(page, pdf.numPages));
      const base = p.getViewport({ scale: 1 });
      const avail = wrapRef.current.clientWidth - 2;
      const scale = zoom === 'fit' ? avail / base.width : zoom;
      const dpr = window.devicePixelRatio || 1;
      const vp = p.getViewport({ scale: scale * dpr });
      const canvas = canvasRef.current;
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      canvas.style.width = `${Math.floor(vp.width / dpr)}px`;
      canvas.style.height = `${Math.floor(vp.height / dpr)}px`;
      const task = p.render({ canvasContext: canvas.getContext('2d')!, viewport: vp });
      taskRef.current = task;
      await task.promise;
    } catch (e) {
      if ((e as { name?: string }).name !== 'RenderingCancelledException') setStatus('error');
    } finally {
      setRendering(false);
    }
  }, [pdf, page, zoom]);

  useEffect(() => {
    void render();
  }, [render]);

  useEffect(() => {
    if (zoom !== 'fit') return;
    const ro = new ResizeObserver(() => void render());
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [zoom, render]);

  useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === rootRef.current);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  if (!doc) {
    return (
      <EmptyState icon={FileWarning} title="ไม่พบเอกสาร">
        <Button asChild className="mt-4">
          <Link to="/materials">กลับไปยังรายการเอกสาร</Link>
        </Button>
      </EmptyState>
    );
  }

  const goTo = (n: number) => {
    const v = Math.max(1, Math.min(maxPage, n));
    setParams({ page: String(v) }, { replace: true });
  };
  const zoomStep = (dir: 1 | -1) => {
    const cur = zoom === 'fit' ? 1 : zoom;
    const idx = ZOOMS.findIndex((z) => z >= cur);
    const next = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, (idx < 0 ? ZOOMS.length - 1 : idx) + dir))]!;
    setZoom(next);
  };
  const toggleFs = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.();
  };

  return (
    <div
      ref={rootRef}
      className="mx-auto flex max-w-5xl flex-col gap-4 bg-bg"
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === 'ArrowRight' || e.key === 'PageDown') goTo(page + 1);
        if (e.key === 'ArrowLeft' || e.key === 'PageUp') goTo(page - 1);
      }}
    >
      <div className="flex flex-wrap items-center gap-3">
        <Button asChild variant="ghost" size="icon" aria-label="กลับไปยังรายการเอกสาร">
          <Link to="/materials">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div className="min-w-0 flex-1">
          <div className="text-sm text-muted">{doc.chapterLabel}</div>
          <h1 className="truncate text-xl font-bold md:text-2xl">{doc.title}</h1>
        </div>
      </div>

      <div className="card sticky top-[72px] z-20 flex flex-wrap items-center justify-between gap-2 p-2">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="หน้าก่อนหน้า">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              goTo(Number(pageInput) || 1);
            }}
            className="flex items-center gap-1.5 text-[15px]"
          >
            <label htmlFor="pdf-page" className="sr-only">
              หมายเลขหน้า
            </label>
            <input
              id="pdf-page"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value.replace(/\D/g, ''))}
              onBlur={() => goTo(Number(pageInput) || 1)}
              className="h-11 w-14 rounded-xl border border-border bg-surface text-center tabular-nums"
            />
            <span className="text-muted" data-testid="page-count">
              / {maxPage}
            </span>
          </form>
          <Button variant="ghost" size="icon" onClick={() => goTo(page + 1)} disabled={page >= maxPage} aria-label="หน้าถัดไป">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => zoomStep(-1)} aria-label="ซูมออก">
            <ZoomOut className="h-5 w-5" />
          </Button>
          <span className="w-14 text-center text-sm tabular-nums text-muted" aria-live="polite">
            {zoom === 'fit' ? 'พอดี' : `${Math.round(zoom * 100)}%`}
          </span>
          <Button variant="ghost" size="icon" onClick={() => zoomStep(1)} aria-label="ซูมเข้า">
            <ZoomIn className="h-5 w-5" />
          </Button>
          <Button
            variant={zoom === 'fit' ? 'soft' : 'ghost'}
            size="icon"
            onClick={() => setZoom('fit')}
            aria-label="พอดีความกว้าง"
            aria-pressed={zoom === 'fit'}
          >
            <MoveHorizontal className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleFs} aria-label={fullscreen ? 'ออกจากเต็มจอ' : 'เต็มจอ'}>
            {fullscreen ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
          </Button>
          <Button asChild variant="ghost" size="icon" aria-label="เปิดไฟล์ PDF ต้นฉบับ">
            <a href={`${pdfUrl(doc.id)}#page=${page}`} target="_blank" rel="noreferrer">
              <Download className="h-5 w-5" />
            </a>
          </Button>
        </div>
      </div>

      {doc.note && <p className="text-sm text-muted">{doc.note}</p>}

      <div ref={wrapRef} className="card relative min-h-[60vh] overflow-auto p-0" aria-busy={status === 'loading' || rendering}>
        {status === 'error' ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center" role="alert">
            <FileWarning className="h-10 w-10 text-warning" aria-hidden />
            <p className="font-semibold">ไม่สามารถโหลดเอกสารได้</p>
            <p className="max-w-md text-sm text-muted">
              ไฟล์ PDF ไม่ได้ถูกรวมอยู่ในเว็บไซต์นี้ หรือการเชื่อมต่อขัดข้อง สำหรับการพัฒนาบนเครื่อง ให้รัน
              <code className="mx-1 rounded bg-surface-2 px-1">npm run materials:sync</code>
              ก่อน (ดู README)
            </p>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              ลองอีกครั้ง
            </Button>
          </div>
        ) : (
          <>
            {(status === 'loading' || rendering) && (
              <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-surface/70 text-muted">
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden /> กำลังโหลดหน้า {page}…
              </div>
            )}
            <canvas
              ref={canvasRef}
              className="mx-auto block"
              aria-label={`${doc.chapterLabel} หน้า ${page} จาก ${maxPage}`}
              role="img"
            />
          </>
        )}
      </div>
    </div>
  );
}
