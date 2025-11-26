// app/(layouts)/DashboardLayout.tsx  (adjust path to match your app)
'use client';

import { ReactNode, useEffect, useState } from 'react';
import Sidebar from '@/src/components/Sidebar';
import { FiMenu } from 'react-icons/fi';
import { usePathname} from 'next/navigation';

const COMPLETED_KEY = 'resume:completed-sections';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const pathname = usePathname() ?? '';

  const NAV_KEYS = ['personal', 'experience', 'education', 'skills', 'summary', 'language'];

  useEffect(() => {
    function refresh() {
      try {
        const raw = localStorage.getItem(COMPLETED_KEY);
        setCompleted(raw ? JSON.parse(raw) : []);
      } catch {
        setCompleted([]);
      }
    }
    refresh();

    // Listen to both events for compatibility
    window.addEventListener('resume:updated', refresh);
    window.addEventListener('resume:data-updated', refresh);
    window.addEventListener('resume:section-updated', refresh);
    window.addEventListener('storage', (e) => {
      if (e.key === COMPLETED_KEY) refresh();
    });

    return () => {
      window.removeEventListener('resume:updated', refresh);
      window.removeEventListener('resume:data-updated', refresh);
      window.removeEventListener('resume:section-updated', refresh);
    };
  }, []);

  const activeKey = NAV_KEYS.find((k) => pathname.includes(k)) ?? NAV_KEYS[0];
  const currentIndex = Math.max(0, NAV_KEYS.indexOf(activeKey));
  const total = NAV_KEYS.length;

  return (
    <div className="min-h-screen text-darkPurple">
      {/* mobile topbar */}
      <div className="lg:hidden fixed inset-x-0 top-0 z-50 border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center justify-center p-2 rounded-md bg-darkPurple"
          >
            <FiMenu className="w-5 h-5 text-white" />
          </button>

          <div className="flex-1 flex flex-col">

            <div className="mt-2 w-full">
              <div className="flex items-center justify-between text-xs text-gray-700 mb-1">
                <span>{activeKey.replace('-', ' ')}</span>
                <span>{currentIndex + 1} of {total}</span>
              </div>

              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-2 bg-darkPurple rounded-full transition-all"
                  style={{ width: `${Math.round(((currentIndex + 1) / total) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-0 lg:pt-0">
        <div className="flex">
          <div className="hidden lg:block">
            <Sidebar
              collapsed={collapsed}
              onToggle={() => setCollapsed((s) => !s)}
              completedSections={completed}
            />
          </div>

          {mobileOpen && (
            <div className="fixed inset-0 z-60 lg:hidden">
              <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
              <div className="absolute left-0 top-0 bottom-0 shadow-lg">
                <div className="h-full overflow-auto">
                  <Sidebar
                    onToggle={() => setMobileOpen(false)}
                    completedSections={completed}
                  />
                </div>
              </div>
            </div>
          )}

          <main className="flex-1 lg:pl-0 pt-16 lg:pt-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
