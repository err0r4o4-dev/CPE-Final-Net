import { FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { documents } from '@/data/documents';
import { questions } from '@/data/questions';

const mb = (b: number) => `${(b / 1024 / 1024).toFixed(1)} MB`;
const lectureDocuments = documents.filter((doc) => doc.kind === 'lecture');

export function MaterialsPage() {
  const refCount = (docId: string) =>
    questions.filter((q) => q.references.some((r) => r.documentId === docId)).length;
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="page-title">เอกสารประกอบการเรียน</h1>
        <p className="mt-2 text-muted">เปิดเอกสารทีละไฟล์ ระบบจะโหลดเฉพาะหน้าที่เปิดอ่าน</p>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {lectureDocuments.map((d) => (
          <li key={d.id}>
            <Link
              to={`/materials/${d.id}?page=1`}
              className="card flex h-full gap-4 p-5 transition-colors hover:border-primary/50"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <FileText className="h-6 w-6" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="text-sm font-semibold text-primary">{d.chapterLabel}</span>
                <span className="mt-1 block font-semibold">{d.title}</span>
                <span className="mt-1 block text-sm text-muted">
                  {d.pageCount} หน้า · {mb(d.sizeBytes)} · อ้างอิงใน {refCount(d.id)} ข้อ
                </span>
                {d.note && <span className="mt-1 block text-sm text-muted">{d.note}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
