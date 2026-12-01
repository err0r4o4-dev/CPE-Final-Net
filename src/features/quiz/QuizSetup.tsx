import { Play, Timer } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { chapters } from '@/data/documents';
import { BANKS, extraSet, questionsOf } from '@/data/questions';
import { useBookmarks, useProgress } from '@/hooks/useAppData';
import { answeredIds, incorrectIds } from '@/lib/progress';
import {
  DEFAULT_CONFIG,
  buildSessionItems,
  eligibleQuestions,
  type QuestionFilter,
  type QuizConfig,
  type QuizMode,
} from '@/lib/quiz';
import { STORAGE_KEYS, newId, writeJSON, type ExamSession, type PracticeSession } from '@/lib/storage';
import { cn } from '@/lib/utils';

const FILTERS: { v: QuestionFilter; label: string }[] = [
  { v: 'all', label: 'ทุกข้อ' },
  { v: 'unanswered', label: 'ข้อที่ยังไม่เคยทำ' },
  { v: 'incorrect', label: 'เฉพาะข้อที่ตอบผิด' },
  { v: 'bookmarked', label: 'เฉพาะข้อที่ Bookmark' },
];

function Segmented<T extends string | number>({
  name,
  value,
  options,
  onChange,
}: {
  name: string;
  value: T;
  options: { v: T; label: string; disabled?: boolean }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={String(o.v)}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          disabled={o.disabled}
          onClick={() => onChange(o.v)}
          className={cn(
            'min-h-[44px] rounded-xl border px-4 text-[15px] font-medium transition-colors disabled:opacity-40',
            value === o.v ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface hover:bg-surface-2',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-[15px] font-bold">{label}</legend>
      {children}
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </fieldset>
  );
}

export function QuizSetup({ mode, initial }: { mode: QuizMode; initial?: Partial<QuizConfig> }) {
  const navigate = useNavigate();
  const { progress } = useProgress();
  const { bookmarks } = useBookmarks();
  const [cfg, setCfg] = useState<QuizConfig>({
    ...DEFAULT_CONFIG,
    mode,
    timerEnabled: mode === 'exam',
    timerMinutes: 60,
    ...initial,
    count: 'all',
  });
  const set = <K extends keyof QuizConfig>(k: K, v: QuizConfig[K]) => setCfg((c) => ({ ...c, [k]: v }));

  const ctx = useMemo(
    () => ({ incorrectIds: incorrectIds(progress), bookmarkedIds: bookmarks, answeredIds: answeredIds(progress) }),
    [progress, bookmarks],
  );
  const questions = questionsOf(cfg.bank ?? 'main');
  const eligible = useMemo(() => eligibleQuestions(questions, cfg, ctx), [questions, cfg, ctx]);
  const actual = eligible.length;

  const toggleChapter = (id: string) =>
    set('chapterIds', cfg.chapterIds.includes(id) ? cfg.chapterIds.filter((x) => x !== id) : [...cfg.chapterIds, id]);
  const chapterCount = (id: string) => questions.filter((q) => q.chapterId === id).length;

  const start = () => {
    if (!actual) return;
    const items = buildSessionItems(eligible, cfg, Date.now() >>> 0);
    const base = { id: newId(), config: cfg, items, index: 0, answers: {}, startedAt: Date.now() };
    if (mode === 'practice') {
      writeJSON(STORAGE_KEYS.practice, base satisfies PracticeSession);
      navigate('/practice/session');
    } else {
      const session: ExamSession = {
        ...base,
        flagged: [],
        deadline: cfg.timerEnabled ? Date.now() + cfg.timerMinutes * 60_000 : null,
        submitted: false,
      };
      writeJSON(STORAGE_KEYS.exam, session);
      navigate('/exam/session');
    }
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="page-title">{mode === 'practice' ? 'ตั้งค่าการฝึกทำข้อสอบ' : 'ตั้งค่าการจำลองสอบ'}</h1>
        <p className="mt-2 text-muted">
          {mode === 'practice'
            ? 'ตอบทีละข้อ ตรวจคำตอบและอ่านเฉลยพร้อมแหล่งอ้างอิงทันที'
            : 'ทำข้อสอบทั้งหมดโดยไม่เห็นเฉลย แล้วดูคะแนนและเฉลยหลังส่ง — เป็นการจำลองเพื่อการเรียนรู้ ไม่ใช่ระบบสอบจริง'}
        </p>
      </div>

      <div className="card flex flex-col gap-8 p-5 md:p-6">
        <Field
          label="ชุดข้อสอบ"
          hint={
            cfg.bank === 'extra'
              ? `${extraSet.title} — ข้อสอบจำลอง ไม่ใช่ข้อสอบจริง`
              : 'ข้อสอบต้นฉบับ 80 ข้อ + ข้อเพิ่มเติม 81–100'
          }
        >
          <Segmented
            name="ชุดข้อสอบ"
            value={cfg.bank ?? 'main'}
            onChange={(v) => setCfg((c) => ({ ...c, bank: v, chapterIds: [] }))}
            options={BANKS.map((b) => ({ v: b.id, label: b.label }))}
          />
        </Field>

        <Field label="เลือกบทเรียน" hint={cfg.chapterIds.length ? `เลือก ${cfg.chapterIds.length} บท` : 'ไม่เลือก = ทุกบท'}>
          <div className="grid gap-2 sm:grid-cols-2">
            {chapters
              .filter((c) => chapterCount(c.id) > 0)
              .map((c) => {
                const on = cfg.chapterIds.includes(c.id);
                return (
                  <label
                    key={c.id}
                    className={cn(
                      'flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl border px-3 py-2',
                      on ? 'border-primary bg-primary-soft' : 'border-border hover:bg-surface-2',
                    )}
                  >
                    <input
                      type="checkbox"
                      className="h-5 w-5 accent-[rgb(var(--primary))]"
                      checked={on}
                      onChange={() => toggleChapter(c.id)}
                    />
                    <span className="flex-1">
                      <span className="font-semibold">Ch {c.number}</span> · {c.title}
                    </span>
                    <span className="text-sm text-muted">{chapterCount(c.id)} ข้อ</span>
                  </label>
                );
              })}
          </div>
        </Field>

        <Field label="กรองคำถาม">
          <Segmented
            name="กรองคำถาม"
            value={cfg.filter}
            onChange={(v) => set('filter', v)}
            options={FILTERS.map((f) => ({ v: f.v, label: f.label }))}
          />
        </Field>

        <Field label="ลำดับ">
          <Switch
            id="shuffle-q"
            label="สุ่มลำดับคำถาม"
            description="ปิด = เรียงตามต้นฉบับ"
            checked={cfg.shuffleQuestions}
            onCheckedChange={(v) => set('shuffleQuestions', v)}
          />
          <Switch
            id="shuffle-c"
            label="สุ่มลำดับตัวเลือก"
            description="เฉลยยังผูกกับตัวเลือกเดิมเสมอ"
            checked={cfg.shuffleChoices}
            onCheckedChange={(v) => set('shuffleChoices', v)}
          />
        </Field>

        {mode === 'exam' && (
          <Field label="จับเวลา">
            <Switch
              id="timer"
              label="เปิดตัวจับเวลา"
              description="ส่งข้อสอบอัตโนมัติเมื่อหมดเวลา"
              checked={cfg.timerEnabled}
              onCheckedChange={(v) => set('timerEnabled', v)}
            />
            {cfg.timerEnabled && (
              <label className="flex items-center gap-3">
                <Timer className="h-5 w-5 text-muted" aria-hidden />
                <span>เวลา (นาที)</span>
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={cfg.timerMinutes}
                  onChange={(e) => set('timerMinutes', Math.max(1, Math.min(300, Number(e.target.value) || 1)))}
                  className="h-11 w-24 rounded-xl border border-border bg-surface px-3"
                />
              </label>
            )}
          </Field>
        )}
      </div>

      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted" aria-live="polite">
          {actual === 0 ? 'ไม่มีคำถามที่ตรงเงื่อนไข ลองเปลี่ยนบทเรียนหรือตัวกรอง' : `พร้อมเริ่ม ${actual} ข้อ`}
        </p>
        <Button size="lg" onClick={start} disabled={actual === 0}>
          <Play className="h-5 w-5" aria-hidden /> {mode === 'practice' ? 'เริ่มฝึกทำข้อสอบ' : 'เริ่มทำข้อสอบ'}
        </Button>
      </div>
    </div>
  );
}
