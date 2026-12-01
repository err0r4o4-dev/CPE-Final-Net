import { AlertTriangle, BadgeCheck, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Question } from '@/data/schema';

export const STATUS_LABEL: Record<Question['status'], string> = {
  verified: 'ตรวจสอบแล้ว',
  verified_with_note: 'ตรวจสอบแล้ว (มีหมายเหตุ)',
  needs_review: 'ต้องตรวจสอบเพิ่มเติม',
};

export function VerificationBadge({ status }: { status: Question['status'] }) {
  if (status === 'verified')
    return (
      <Badge tone="success">
        <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> {STATUS_LABEL[status]}
      </Badge>
    );
  if (status === 'verified_with_note')
    return (
      <Badge tone="primary">
        <Info className="h-3.5 w-3.5" aria-hidden /> {STATUS_LABEL[status]}
      </Badge>
    );
  return (
    <Badge tone="warning">
      <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> {STATUS_LABEL[status]}
    </Badge>
  );
}
