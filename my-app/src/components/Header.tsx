'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Cover Letters', href: '#' },
  { label: 'Feature', href: '#' },
  { label: 'Blog', href: '#' },
  { label: 'About', href: '#' },
  { label: 'Contact', href: '#' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const portalRootRef = useRef<HTMLElement | null>(null);

  // create a portal root element attached to body
  useEffect(() => {
    const existing = document.getElementById('mobile-menu-portal');
    if (existing) {
      portalRootRef.current = existing as HTMLElement;
      return;
    }
    const el = document.createElement('div');
    el.id = 'mobile-menu-portal';
    document.body.appendChild(el);
    portalRootRef.current = el;
    return () => {
      // keep portal element (safe), but remove if you prefer cleanup:
      // if (el.parentNode) el.parentNode.removeChild(el);
    };
  }, []);

  // Close menu on Escape or click outside, lock scroll when open
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    function onDocClick(e: MouseEvent) {
      if (!open) return;
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDocClick);
    document.body.style.overflow = open ? 'hidden' : '';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDocClick);
      document.body.style.overflow = '';
    };
  }, [open]);

  // mobile overlay + panel markup (rendered via portal)
  const mobileMenu = (
    <>
      {/* overlay */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={() => setOpen(false)}
        aria-hidden
      />

      {/* panel */}
      <div
        id="mobile-menu-panel"
        ref={panelRef}
        className="fixed left-0 top-0 bottom-0 z-60 w-[72%] min-w-[260px] bg-white p-6 overflow-auto shadow-md transition-transform duration-300"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-start justify-end">
          <button
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="rounded-full bg-white w-9 h-9 flex items-center justify-center border border-gray-200"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-3.5 h-3.5"
              viewBox="0 0 320.591 320.591"
              aria-hidden
            >
              <path
                d="M30.391 318.583a30.37 30.37 0 0 1-21.56-7.288c-11.774-11.844-11.774-30.973 0-42.817L266.643 10.665c12.246-11.459 31.462-10.822 42.921 1.424 10.362 11.074 10.966 28.095 1.414 39.875L51.647 311.295a30.366 30.366 0 0 1-21.256 7.288z"
                fill="currentColor"
              />
              <path
                d="M287.9 318.583a30.37 30.37 0 0 1-21.257-8.806L8.83 51.963C-2.078 39.225-.595 20.055 12.143 9.146c11.369-9.736 28.136-9.736 39.504 0l259.331 257.813c12.243 11.462 12.876 30.679 1.414 42.922-.456.487-.927.958-1.414 1.414a30.368 30.368 0 0 1-23.078 7.288z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>

        <div className="mb-6">
          <Link href="/">
            <img
              src="https://readymadeui.com/readymadeui.svg"
              alt="logo"
              className="w-32"
            />
          </Link>
        </div>

        <ul className="flex flex-col gap-3">
          {NAV_LINKS.map((link) => (
            <li key={link.label} className="border-b border-gray-300 pb-3">
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className="block font-medium text-[15px] text-slate-900 hover:text-purple-700 whitespace-nowrap"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/signin"
            onClick={() => setOpen(false)}
            className="w-full text-center px-4 py-2 rounded-full font-medium border border-gray-300 text-slate-900 hover:bg-gray-50 transition"
          >
            Sign in
          </Link>

          <Link
            href="/build-resume/guides"
            onClick={() => setOpen(false)}
            className="w-full inline-flex items-center justify-center bg-linear-to-b from-purple-800 to-purple-900 text-white px-4 py-3 rounded-full text-sm font-medium shadow hover:opacity-95 transition"
          >
            Build my resume
          </Link>
        </div>
      </div>
    </>
  );

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-10 py-3 md:min-h-[70px] min-h-10 flex items-center gap-4 tracking-wide">
        {/* Left: logo */}
        <div>
          <Image src="/logos/GenResumes-Logo.png" alt="Logo" width={200} height={50} />

       
        </div>

        {/* Center: nav (desktop only) */}
        <nav className="hidden lg:flex items-center gap-x-8 justify-center flex-1 flex-nowrap">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-[15px] font-medium text-slate-900 hover:text-purple-900 whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right: actions + mobile toggle */}
        <div className="flex items-center gap-2 justify-end flex-1">
          {/* Desktop actions */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/signin"
              className="px-5 py-3 text-sm rounded-full font-medium tracking-wide text-slate-900 border border-gray-300 bg-white hover:bg-gray-50 transition"
            >
              Sign in
            </Link>

            <Link
              href="/build-resume/guides"
              className="inline-flex items-center justify-center bg-linear-to-b from-purple-800 to-purple-900 text-white px-5 py-3 rounded-full text-sm font-medium shadow hover:scale-[1.02] hover:opacity-95 transition-transform"
              aria-label="Build my resume"
            >
              Build my resume
            </Link>
          </div>

          {/* Mobile compact version */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              href="/build-resume/guides"
              className="inline-flex items-center justify-center bg-purple-900 text-white px-3 py-2 rounded-md text-sm font-medium shadow hover:bg-purple-800 transition-colors"
              aria-label="Build my resume"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-4 h-4 mr-1"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M7 2h7l5 5v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7 7h8"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-xs">Build</span>
            </Link>

            <button
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-controls="mobile-menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="p-1 rounded-md"
              type="button"
            >
              {open ? (
                <svg
                  className="w-7 h-7"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden
                >
                  <path
                    d="M6 18L18 6M6 6l12 12"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg
                  className="w-7 h-7"
                  fill="none"
                  viewBox="0 0 24 24"
                  aria-hidden
                >
                  <path
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* render portal content into body so it's not clipped */}
        {portalRootRef.current && open
          ? createPortal(mobileMenu, portalRootRef.current)
          : null}
      </div>
    </header>
  );
}
