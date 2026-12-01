import {
  BarChart3,
  Bookmark,
  BookOpen,
  FileText,
  History,
  Home,
  Layers,
  Library,
  PencilLine,
  RotateCcw,
  Settings,
  Timer,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Also active for these path prefixes. */
  match?: string[];
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'หน้าหลัก', icon: Home },
  { to: '/practice/setup', label: 'ฝึกทำข้อสอบ', icon: PencilLine, match: ['/practice'] },
  { to: '/exam/setup', label: 'จำลองการสอบ', icon: Timer, match: ['/exam'] },
  { to: '/questions', label: 'คลังข้อสอบ', icon: Library },
  { to: '/chapters', label: 'สรุปเนื้อหารายบท', icon: Layers },
  { to: '/materials', label: 'เอกสารประกอบ', icon: FileText },
  { to: '/review', label: 'ทบทวนข้อผิด', icon: RotateCcw },
  { to: '/bookmarks', label: 'ข้อที่บันทึกไว้', icon: Bookmark },
  { to: '/history', label: 'ประวัติและสถิติ', icon: History },
  { to: '/settings', label: 'ตั้งค่า', icon: Settings },
];

export const MOBILE_NAV: NavItem[] = [
  { to: '/', label: 'หน้าหลัก', icon: Home },
  { to: '/practice/setup', label: 'ฝึก', icon: PencilLine, match: ['/practice'] },
  { to: '/exam/setup', label: 'สอบ', icon: Timer, match: ['/exam'] },
  { to: '/questions', label: 'คลัง', icon: BookOpen },
  { to: '/history', label: 'สถิติ', icon: BarChart3 },
];

export function isActive(item: NavItem, pathname: string) {
  if (item.to === '/') return pathname === '/';
  return [item.to, ...(item.match ?? [])].some((p) => pathname === p || pathname.startsWith(p + '/') || pathname.startsWith(p));
}
