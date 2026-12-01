import { FileQuestion } from 'lucide-react';
import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation, useSearchParams } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { chapterById } from '@/data/documents';
import { useSettings } from '@/hooks/useAppData';
import { Dashboard } from '@/features/dashboard/Dashboard';
import { QuizSetup } from '@/features/quiz/QuizSetup';
import { PracticeSession } from '@/features/practice/PracticeSession';
import { ExamSession } from '@/features/exam/ExamSession';
import { ExamResults } from '@/features/exam/ExamResults';
import { QuestionBank } from '@/features/question-bank/QuestionBank';
import { QuestionDetail } from '@/features/question-bank/QuestionDetail';
import { ChapterDetail, ChaptersPage } from '@/features/review/ChaptersPage';
import { BookmarksPage, ReviewPage } from '@/features/review/ReviewPages';
import { HistoryPage } from '@/features/progress/HistoryPage';
import { SettingsPage } from '@/features/progress/SettingsPage';
import { MaterialsPage } from '@/features/materials/MaterialsPage';

// pdf.js is heavy: the viewer and its dependency load only on demand.
const PdfViewer = lazy(() => import('@/features/materials/PdfViewer').then((m) => ({ default: m.PdfViewer })));

function ThemeEffect() {
  const [settings] = useSettings();
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply = () => {
      const dark = settings.theme === 'dark' || (settings.theme === 'system' && !!mq?.matches);
      document.documentElement.classList.toggle('dark', dark);
    };
    apply();
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [settings.theme]);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const TITLES: [RegExp, string][] = [
  [/^\/$/, 'หน้าหลัก'],
  [/^\/practice/, 'ฝึกทำข้อสอบ'],
  [/^\/exam\/results/, 'ผลการสอบ'],
  [/^\/exam/, 'จำลองการสอบ'],
  [/^\/questions/, 'คลังข้อสอบ'],
  [/^\/chapters/, 'สรุปเนื้อหารายบท'],
  [/^\/review/, 'ทบทวนข้อผิด'],
  [/^\/bookmarks/, 'ข้อที่บันทึกไว้'],
  [/^\/history/, 'ประวัติและสถิติ'],
  [/^\/materials/, 'เอกสารประกอบ'],
  [/^\/settings/, 'ตั้งค่า'],
];
function DocumentTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    const t = TITLES.find(([re]) => re.test(pathname))?.[1];
    document.title = t ? `${t} · CPE330 Exam Studio` : 'CPE330 Exam Studio';
  }, [pathname]);
  return null;
}

function SetupRoute({ mode }: { mode: 'practice' | 'exam' }) {
  const [params] = useSearchParams();
  const ch = params.get('chapter');
  const initial = ch && chapterById(ch) ? { chapterIds: [ch] } : undefined;
  return <QuizSetup key={`${mode}-${ch ?? ''}`} mode={mode} initial={initial} />;
}

function NotFound() {
  return (
    <EmptyState icon={FileQuestion} title="ไม่พบหน้านี้">
      <Button asChild className="mt-4">
        <Link to="/">กลับหน้าหลัก</Link>
      </Button>
    </EmptyState>
  );
}

export function AppRoutes() {
  return (
    <AppShell>
      <Suspense fallback={<p role="status" className="text-muted">กำลังโหลด…</p>}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/practice/setup" element={<SetupRoute mode="practice" />} />
          <Route path="/practice/session" element={<PracticeSession />} />
          <Route path="/exam/setup" element={<SetupRoute mode="exam" />} />
          <Route path="/exam/session" element={<ExamSession />} />
          <Route path="/exam/results/:id" element={<ExamResults />} />
          <Route path="/questions" element={<QuestionBank />} />
          <Route path="/questions/:id" element={<QuestionDetail />} />
          <Route path="/chapters" element={<ChaptersPage />} />
          <Route path="/chapters/:id" element={<ChapterDetail />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/materials" element={<MaterialsPage />} />
          <Route path="/materials/:id" element={<PdfViewer />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeEffect />
      <ScrollToTop />
      <DocumentTitle />
      <AppRoutes />
    </BrowserRouter>
  );
}
