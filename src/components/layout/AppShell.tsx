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
                'flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-1 text-[15px] font-medium transition-colors',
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
  const hasQuickNav = !inExam && pathname !== '/practice/session';

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_KEY, collapsed ? 'collapsed' : 'open');
    } catch {
      /* ignore */
    }
  }, [collapsed]);

  return (
    <div className="flex min-h-screen flex-col supports-[height:100dvh]:min-h-[100dvh]">
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-primary px-4 py-2 text-primary-fg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>
      <header className="sticky top-0 z-30 bg-surface pt-[env(safe-area-inset-top)] shadow-[0_1px_rgb(var(--border))]">
        <div className="app-inset flex h-16 items-center gap-1.5 sm:gap-3">
          <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0 lg:hidden" aria-label="เปิดเมนู">
                <Menu className="h-5 w-5" />
              </Button>
            </DialogTrigger>
            <DialogContent
              title="เมนู"
              className="top-[max(1rem,env(safe-area-inset-top))] translate-y-0"
            >
              <nav aria-label="เมนูหลัก (มือถือ)">
                <NavList onNavigate={() => setMenuOpen(false)} />
              </nav>
            </DialogContent>
          </Dialog>
          <Link to="/" className="flex min-h-11 min-w-0 items-center gap-2 rounded-xl sm:gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-fg">
              <Layers3 className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-sm font-bold leading-tight tracking-tight sm:text-lg">CPE330 Exam Studio</span>
          </Link>
          <span className="hidden border-l border-border pl-3 text-sm text-muted xl:inline">
            Data Communications and Computer Networks
          </span>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {!inExam && (
          <aside
            className={cn(
              'sticky top-[var(--app-header-height)] hidden h-[calc(100dvh-var(--app-header-height))] shrink-0 flex-col border-r border-border bg-surface p-3 lg:flex',
              collapsed ? 'w-[76px]' : 'w-52 xl:w-60 2xl:w-64',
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
        <main
          id="main"
          tabIndex={-1}
          className={cn(
            'app-inset min-w-0 flex-1 pt-5 sm:pt-7 lg:pb-10',
            hasQuickNav ? 'pb-[calc(var(--app-nav-height)+1.5rem)]' : 'pb-[max(1.5rem,env(safe-area-inset-bottom))]',
          )}
        >
          {children}
        </main>
      </div>

      {hasQuickNav && <MobileNav />}
    </div>
  );
}

function MobileNav() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="เมนูด่วน"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] lg:hidden"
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
                  'flex min-h-14 flex-col items-center justify-center gap-0.5 text-center text-[13px] font-medium transition-colors',
                  active ? 'bg-primary-soft text-primary' : 'text-muted',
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
