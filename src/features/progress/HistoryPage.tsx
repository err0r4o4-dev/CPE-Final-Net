import { History } from 'lucide-react';
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { ProgressBar } from '@/components/ui/progress';
import { chapters } from '@/data/documents';
import { questions } from '@/data/questions';
import { useHistory, useProgress } from '@/hooks/useAppData';
import { computeStats } from '@/lib/progress';
import { formatDate } from '@/lib/utils';

export function HistoryPage() {
  const { history } = useHistory();
  const { progress } = useProgress();
  const overall = useMemo(() => computeStats(questions, progress), [progress]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">ประวัติและสถิติ</h1>
        <p className="mt-2 text-muted">ข้อมูลเก็บในเบราว์เซอร์นี้เท่านั้น</p>
      </div>

      <section className="card p-6">
        <h2 className="text-xl font-bold">ผลการเรียนรายบท</h2>
        <p className="mt-1 text-sm text-muted">
          ทำแล้ว = ถูก + ผิด (นับจากคำตอบล่าสุดของแต่ละข้อ) · Accuracy = ข้อที่ตอบถูกล่าสุด ÷ ข้อที่เคยตอบ · Completion = ข้อที่เคยตอบ ÷ ข้อทั้งหมด
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-[15px]">
            <thead className="text-sm text-muted">
              <tr>
                <th className="py-2 font-medium">บท</th>
                <th className="py-2 font-medium">ทำแล้ว</th>
                <th className="py-2 font-medium">ถูก</th>
                <th className="py-2 font-medium">ผิด</th>
                <th className="py-2 font-medium">Completion</th>
                <th className="py-2 font-medium">Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {chapters.map((c) => {
                const qs = questions.filter((q) => q.chapterId === c.id);
                if (!qs.length) return null;
                const s = computeStats(qs, progress);
                return (
                  <tr key={c.id} className="border-t border-border">
                    <td className="py-3">
                      <Link to={`/chapters/${c.id}`} className="font-semibold hover:text-primary">
                        Ch {c.number}
                      </Link>{' '}
                      <span className="text-muted">{c.title}</span>
                    </td>
                    <td className="py-3 tabular-nums">
                      {s.answered}/{s.total}
                    </td>
                    <td className="py-3 tabular-nums text-success">{s.correct}</td>
                    <td className="py-3 tabular-nums text-error">{s.incorrect}</td>
                    <td className="w-40 py-3">
                      <ProgressBar value={s.completion} label={`Completion บท ${c.number}`} />
                    </td>
                    <td className="py-3 tabular-nums">{s.answered ? `${s.accuracy}%` : '—'}</td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-border font-bold">
                <td className="py-3">รวม</td>
                <td className="py-3 tabular-nums">
                  {overall.answered}/{overall.total}
                </td>
                <td className="py-3 tabular-nums text-success">{overall.correct}</td>
                <td className="py-3 tabular-nums text-error">{overall.incorrect}</td>
                <td className="py-3 tabular-nums">{overall.completion}%</td>
                <td className="py-3 tabular-nums">{overall.answered ? `${overall.accuracy}%` : '—'}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-xl font-bold">ประวัติการสอบ</h2>
        {history.length ? (
          <ul className="flex flex-col gap-3">
            {history.map((h) => (
              <li key={h.id}>
                <Link to={`/exam/results/${h.id}`} className="card flex flex-wrap items-center gap-4 p-4 hover:border-primary/50">
                  <div className="text-2xl font-bold tabular-nums">
                    {h.correct}/{h.total}
                  </div>
                  <Badge tone={h.percent >= 60 ? 'success' : 'warning'}>{h.percent}%</Badge>
                  <div className="flex-1 text-[15px] text-muted">
                    {formatDate(h.finishedAt)}
                    {h.autoSubmitted && ' · ส่งอัตโนมัติ'}
                  </div>
                  <div className="text-sm text-muted">
                    ผิด {h.incorrect} · ไม่ตอบ {h.unanswered}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={History} title="ยังไม่มีประวัติการสอบ">
            <p>ผลจากโหมดจำลองสอบจะถูกบันทึกที่นี่</p>
          </EmptyState>
        )}
      </section>
    </div>
  );
}
