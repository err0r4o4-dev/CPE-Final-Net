import { Layers3, Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { useSettings } from '@/hooks/useAppData';
import { cn } from '@/lib/utils';
import { MOBILE_NAV, NAV_ITEMS, isActive } from './nav-items';

const SIDEBAR_KEY = 'cpe330.ui.sidebar';

function readCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'collapsed';
  } catch {
    return false;
  }
}

function NavList({ collapsed, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  const { pathname } = useLocation();
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = isActive(item, pathname);
        const Icon = item.icon;
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                'flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition-colors',
                active ? 'bg-primary-soft text-primary' : 'text-fg hover:bg-surface-2',
                collapsed && 'justify-center px-0',
              )}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden />
              <span className={cn(collapsed && 'sr-only')}>{item.label}</span>
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
}

export function ThemeToggle() {
  const [settings, setSettings] = useSettings();
  const dark = settings.theme === 'dark';
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
      onClick={() => setSettings({ ...settings, theme: dark ? 'light' : 'dark' })}
    >
      {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </Button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const inExam = pathname === '/exam/session';

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'open');
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-primary px-4 py-2 text-primary-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
        <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="เปิดเมนู">
                <Menu className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent title="เมนู" className="top-4 max-h-[calc(100vh-32px)] translate-y-0">
              <nav aria-label="เมนูหลัก (มือถือ)">
                <NavList onNavigate={() => setMenuOpen(false)} />
              </nav>
            </DialogContent>
          </Dialog>
          <Link to="/" className="flex items-center gap-2.5 rounded-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-fg">
              <Layers3 className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-lg font-bold tracking-tight">CPE330 Exam Studio</span>
          </Link>
          <span className="hidden border-l border-border pl-3 text-sm text-muted xl:inline">
            Data Communications and Computer Networks
          </span>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex">
        {!inExam && (
          <aside
            className={cn(
              'sticky top-16 hidden h-[calc(100vh-64px)] shrink-0 flex-col border-r border-border bg-surface p-3 lg:flex',
              collapsed ? 'w-[76px]' : 'w-64',
            )}
          >
            <nav aria-label="เมนูหลัก" className="flex-1 overflow-y-auto">
              <NavList collapsed={collapsed} />
            </nav>
            <Button
              variant="ghost"
              className={cn('mt-2', collapsed ? 'justify-center px-0' : 'justify-start')}
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'ขยายแถบด้านข้าง' : 'ยุบแถบด้านข้าง'}
            >
              {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
              {!collapsed && <span>ยุบแถบด้านข้าง</span>}
            </Button>
          </aside>
        )}
        <main id="main" className="min-w-0 flex-1 px-4 pb-28 pt-6 md:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>

      {!inExam && <MobileNav />}
    </div>
  );
}

function MobileNav() {
  const { pathname } = useLocation();
  if (pathname === '/practice/session') return null; // session has its own sticky bar
  return (
    <nav
      aria-label="เมนูด่วน"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
    >
      <ul className="grid grid-cols-5">
        {MOBILE_NAV.map((item) => {
          const active = isActive(item, pathname);
          const Icon = item.icon;
          return (
            <li key={item.to}>
              <NavLink
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[13px] font-medium',
                  active ? 'text-primary' : 'text-muted',
                )}
              >
                <Icon className="h-5 w-5" aria-hidden />
                {item.label}
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
