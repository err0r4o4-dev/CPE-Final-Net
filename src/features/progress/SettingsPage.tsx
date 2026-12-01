import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { questions } from '@/data/questions';
import { useSettings } from '@/hooks/useAppData';
import { clearAllProgress } from '@/lib/storage';
import { cn } from '@/lib/utils';

export function SettingsPage() {
  const [settings, setSettings] = useSettings();
  const [done, setDone] = useState(false);
  const counts = {
    verified: questions.filter((q) => q.status === 'verified').length,
    note: questions.filter((q) => q.status === 'verified_with_note').length,
    review: questions.filter((q) => q.status === 'needs_review').length,
  };

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <h1 className="page-title">ตั้งค่า</h1>

      <section className="card p-6">
        <h2 className="text-lg font-bold">ธีม</h2>
        <div role="radiogroup" aria-label="ธีม" className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ['light', 'สว่าง'],
              ['dark', 'มืด'],
              ['system', 'ตามระบบ'],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              role="radio"
              aria-checked={settings.theme === v}
              onClick={() => setSettings({ ...settings, theme: v })}
              className={cn(
                'min-h-[44px] rounded-xl border px-4 font-medium',
                settings.theme === v ? 'border-primary bg-primary-soft text-primary' : 'border-border bg-surface',
              )}
            >
              {l}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-bold">ข้อมูลความคืบหน้า</h2>
        <p className="mt-2 text-muted">
          ความคืบหน้า ข้อที่บันทึก ประวัติการสอบ และ session ที่ค้างอยู่ เก็บไว้ใน LocalStorage ของเบราว์เซอร์นี้เท่านั้น
        </p>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="danger" className="mt-4">
              <Trash2 className="h-5 w-5" aria-hidden /> รีเซ็ตความคืบหน้าทั้งหมด
            </Button>
          </DialogTrigger>
          <DialogContent
            title="รีเซ็ตความคืบหน้า?"
            description="ข้อมูลการตอบ ข้อที่บันทึก ประวัติการสอบ และ session ที่ค้างอยู่จะถูกลบถาวร ไม่สามารถกู้คืนได้"
          >
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <DialogClose asChild>
                <Button variant="secondary">ยกเลิก</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button
                  variant="danger"
                  onClick={() => {
                    clearAllProgress();
                    setDone(true);
                  }}
                >
                  ยืนยันรีเซ็ต
                </Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
        {done && (
          <p role="status" className="mt-3 text-success">
            รีเซ็ตความคืบหน้าเรียบร้อยแล้ว
          </p>
        )}
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-bold">เกี่ยวกับข้อมูล</h2>
        <ul className="mt-3 flex flex-col gap-1.5 text-[15px]">
          <li>ข้อสอบต้นฉบับ: {questions.length} ข้อ (Final-Net ตรวจแล้ว.pdf, 9 หน้า)</li>
          <li>
            ตรวจสอบแล้ว: {counts.verified} ข้อ · มีหมายเหตุ: {counts.note} ข้อ · ต้องตรวจสอบเพิ่ม: {counts.review} ข้อ
          </li>
          <li className="text-muted">
            โหมดจำลองสอบเป็นเครื่องมือเพื่อการเรียนรู้ ข้อสอบและเฉลยอยู่ใน client bundle จึงไม่ใช่ระบบสอบที่ป้องกันการทุจริต
          </li>
        </ul>
      </section>
    </div>
  );
}
