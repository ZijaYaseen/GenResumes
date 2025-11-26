'use client';

import React from 'react';
import {
  FiUser,
  FiBookOpen,
  FiBriefcase,
  FiFileText,
  FiLayers,
  FiChevronsLeft,
  FiMenu,
  FiCheckCircle,
} from 'react-icons/fi';
import { usePathname } from 'next/navigation';
import { BsGlobe } from 'react-icons/bs';

type NavItem = { key: string; label: string; icon: React.ReactNode; route: string };

const NAV: NavItem[] = [
  { key: 'personal', label: 'Personal Details', icon: <FiUser />, route: '/build-resume/basic-details' },
  { key: 'experience', label: 'Experience', icon: <FiBriefcase />, route: '/build-resume/experience' },
  { key: 'education', label: 'Education', icon: <FiBookOpen />, route: '/build-resume/education' },
  { key: 'skills', label: 'Skills', icon: <FiLayers />, route: '/build-resume/skills' },
  { key: 'summary', label: 'Summary', icon: <FiFileText />, route: '/build-resume/summary' },
  { key: 'language', label: 'Language', icon: <BsGlobe />, route: '/build-resume/language' },
];

export default function Sidebar({
  collapsed = false,
  onToggle,
  completedSections = [],
}: {
  collapsed?: boolean;
  onToggle?: () => void;
  completedSections?: string[];
}) {
  const pathname = usePathname() || '';

  // find active nav by matching pathname prefix
  const active = NAV.find((n) => pathname.startsWith(n.route))?.key ?? NAV[0].key;

  const total = NAV.length;
  const percent = Math.round((completedSections.length / total) * 100);

  return (
    <aside
      className={`shrink-0 h-screen sticky top-0 z-30 text-white ${
        collapsed ? 'w-[70px]' : 'w-56'
      } transition-all duration-200 bg-darkPurple`}
    >
      <div className="flex flex-col h-full justify-between p-3">
        <div>
          {/* TOP: when collapsed -> center only the toggle; when expanded -> original layout */}
          {collapsed ? (
            <div className="flex items-center justify-center mb-6">
              <button
                aria-label="Toggle sidebar"
                onClick={onToggle}
                className="p-3 rounded-full bg-white/10"
                title="Collapse / expand"
              >
                <FiMenu size={20}/>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 mb-6">
              <div className="text-xl py-3 font-bold">Resume Builder</div>

              <button
                aria-label="Toggle sidebar"
                onClick={onToggle}
                className="ml-auto p-1 rounded-full bg-white/10"
                title="Collapse / expand"
              >
                <FiChevronsLeft size={20}/>
              </button>
            </div>
          )}

          {/* Navigation */}
          <nav className="mt-2">
            <ul className="flex flex-col gap-2">
              {NAV.map((n, idx) => {
                const isActive = active === n.key;
                const completed = completedSections.includes(n.key);
                return (
                  <li key={n.key}>
                    <button
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                        isActive ? 'bg-white/10 font-semibold' : 'text-white'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="text-lg">{n.icon}</span>

                      {!collapsed ? (
                        <>
                          <span className="flex-1 text-sm text-left">{n.label}</span>

                          <span className="text-xs w-6 h-6 flex items-center justify-center">
                            {completed ? (
                              <FiCheckCircle className="w-4 h-4 text-white" />
                            ) : (
                              <span className="text-xs opacity-80">{idx + 1}</span>
                            )}
                          </span>
                        </>
                      ) : (
                        <span className="sr-only">{n.label}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Bottom */}
        <div>
          <div className="mb-4 px-2">
            {!collapsed && <div className="text-xs uppercase tracking-wider mb-2">Resume completeness</div>}
            <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
              <div
                className="h-2 bg-lightPurple rounded-full transition-all duration-300"
                style={{ width: `${Math.max(0, Math.min(100, percent))}%` }}
              />
            </div>
            {!collapsed && <div className="text-xs mt-2">{percent}% complete</div>}
          </div>

          {!collapsed && (
            <div className="text-xs space-y-1 px-2 mb-3">
              <button className="block text-left w-full">Terms & Conditions</button>
              <button className="block text-left w-full">Privacy Policy</button>
              <button className="block text-left w-full">Contact Us</button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
