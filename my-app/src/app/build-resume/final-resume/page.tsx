// final-resume/page.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FaDownload as FaDownloadIcon,
  FaShareAlt,
  FaEnvelope,
  FaCheck,
  FaPalette,
  FaEdit,
  FaUser,
  FaBriefcase,
  FaGraduationCap,
  FaTools,
  FaLanguage,
  FaTimes as FaTimesIcon,
} from 'react-icons/fa';
import { FiFileText, FiX } from 'react-icons/fi';
import { ALL_TEMPLATES } from '@/src/components/templates';
import useResumeData from '@/src/hooks/useResumeData';
import useSelectedTemplate from '@/src/hooks/useSelectedTemplate';
import Image from 'next/image';
import { FaArrowLeft } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

/** Portal helper for export menu */
function Portal({ children }: { children: React.ReactNode }) {
  const elRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = document.createElement('div');
    elRef.current = node;
    document.body.appendChild(node);
    return () => {
      if (node.parentNode) node.parentNode.removeChild(node);
    };
  }, []);
  if (!elRef.current) return null;
  return createPortal(children, elRef.current);
}

/** Inline external images (best-effort) */
async function inlineExternalImages(root: HTMLElement | null) {
  if (!root) return;
  const imgs = Array.from(root.querySelectorAll('img')) as HTMLImageElement[];
  await Promise.all(
    imgs.map(async (img) => {
      try {
        if (!img.src) return;
        if (img.src.startsWith('data:')) return;
        const loc = window.location;
        const sameOrigin =
          img.src.startsWith(loc.origin) || img.src.startsWith('/') || img.src.startsWith('./');
        if (sameOrigin) return;
        const resp = await fetch(img.src, { mode: 'cors' });
        if (!resp.ok) throw new Error('fetch failed');
        const blob = await resp.blob();
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        img.src = dataUrl;
      } catch {
        // ignore; best-effort only
      }
    })
  );
}

/** Offscreen render + export: clone node, inline images, html2canvas it */
async function exportNodeToPdf(root: HTMLElement, fileName: string, fontFamily: string, letterSpacing: number, baseFontSize: number) {
  const cloneContainer = document.createElement('div');
  cloneContainer.style.position = 'fixed';
  cloneContainer.style.left = '-9999px';
  cloneContainer.style.top = '0';
  cloneContainer.style.opacity = '0';
  cloneContainer.style.pointerEvents = 'none';
  document.body.appendChild(cloneContainer);

  const clone = root.cloneNode(true) as HTMLElement;
  const computed = window.getComputedStyle(root);
  clone.style.width = computed.width;
  clone.style.maxWidth = 'none';
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';

  const styleTag = document.createElement('style');
  styleTag.innerHTML = `
    .template-render-root, .template-render-root * {
      font-family: ${fontFamily} !important;
      font-size: ${baseFontSize}px !important;
      letter-spacing: ${letterSpacing}em !important;
      box-sizing: border-box !important;
    }
    html, body { background: white; }
  `;
  clone.appendChild(styleTag);
  cloneContainer.appendChild(clone);

  try {
    await inlineExternalImages(clone);
  } catch {}

  try {
    const html2canvas = (await import('html2canvas')).default;
    const { jsPDF } = await import('jspdf');

    const canvas = await html2canvas(clone, {
      scale: 2,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
    });

    // ensure not tainted
    canvas.toDataURL('image/png');

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    const pdfWidth = 210;
    const imgProps: any = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    const pageHeight = 297;

    if (pdfHeight <= pageHeight) {
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    } else {
      let position = 0;
      while (position < pdfHeight) {
        pdf.addImage(imgData, 'PNG', 0, -position, pdfWidth, pdfHeight);
        position += pageHeight;
        if (position < pdfHeight) pdf.addPage();
      }
    }
    pdf.save(fileName);
    return { ok: true };
  } finally {
    if (cloneContainer.parentNode) cloneContainer.parentNode.removeChild(cloneContainer);
  }
}

export default function FinalResumePanel() {
  const { data } = useResumeData();
  const router = useRouter();
  const { selected } = useSelectedTemplate();

  // refs
  const captureRef = useRef<HTMLDivElement | null>(null);
  const previewWrapperRef = useRef<HTMLDivElement | null>(null); // measures available width
  const exportBtnRef = useRef<HTMLButtonElement | null>(null);

  // UI state
  const [templatesOpen, setTemplatesOpen] = useState(true);
  const [designOpen, setDesignOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  // design controls (defaults)
  const DEFAULT_FONT = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  const [fontFamily, setFontFamily] = useState<string>(DEFAULT_FONT);
  const [letterSpacing, setLetterSpacing] = useState<number>(0); // em
  const [baseFontSize, setBaseFontSize] = useState<number>(14); // px

  // responsive scale
  const minScale = 0.35;
  const maxScale = 1;

  // export menu pos
  const [exportPos, setExportPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setIsMobile(w < 640);
      setIsTablet(w >= 640 && w < 1024);
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // inject Google Fonts (Roboto + Inter)
  useEffect(() => {
    const id = 'gfonts-roboto-inter';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Roboto:wght@300;400;700&display=swap';
    document.head.appendChild(link);
  }, []);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleDownloadPDF();
      }
      if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        handlePrint();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [captureRef.current, data, fontFamily, letterSpacing, baseFontSize]);

  function toast(text: string, ms = 1500) {
    setMsg(text);
    if (ms) setTimeout(() => setMsg(null), ms);
  }

  async function handleDownloadPDF() {
    if (!captureRef.current) {
      return toast('Nothing to export');
    }
    setLoadingPdf(true);
    toast('Preparing PDF...', 5000);

    try {
      const fileName = `${(data?.contact?.name || 'resume').replace(/\s+/g, '_')}.pdf`;
      await exportNodeToPdf(captureRef.current, fileName, fontFamily, letterSpacing, baseFontSize);
      toast('Download ready');
    } catch (err: any) {
      console.error(err);
      toast('PDF generation failed. Check images/CORS or try again.', 4000);
    } finally {
      setLoadingPdf(false);
    }
  }

  function handlePrint() {
    if (!captureRef.current) return toast('Nothing to print');
    const html = captureRef.current.outerHTML;
    const w = window.open('', '_blank', 'noopener,noreferrer');
    if (!w) return toast('Unable to open print window');
    const style = `
      <style>
        @page { size: A4; margin: 8mm; }
        body { margin: 0; -webkit-print-color-adjust: exact; background: white; font-family: ${fontFamily}; letter-spacing: ${letterSpacing}em; font-size: ${baseFontSize}px; color: black; }
      </style>`;
    w.document.open();
    w.document.write(`<html><head><title>Print resume</title>${style}</head><body>${html}</body></html>`);
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 500);
  }

  function handleEmail() {
    const subject = encodeURIComponent(`${data?.contact?.name || 'My Resume'}`);
    const body = encodeURIComponent(`Hi,\n\nPlease check my resume: ${window.location.href}\n\nThanks.`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  }

  async function handleShare() {
    try {
      if ((navigator as any).share) {
        await (navigator as any).share({
          title: data?.contact?.name ? `${data.contact.name} — Resume` : 'Resume',
          text: 'Check my resume',
          url: window.location.href,
        });
        toast('Shared');
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast('Link copied');
      }
    } catch (e) {
      console.error(e);
      toast('Unable to share');
    }
  }

  const selectedMeta = ALL_TEMPLATES.find((t) => t.id === selected);

  function openExportMenu() {
    if (!exportBtnRef.current) {
      setShowExportMenu(true);
      return;
    }
    const rect = exportBtnRef.current.getBoundingClientRect();
    setExportPos({ top: rect.bottom + 8, left: rect.left });
    setShowExportMenu(true);
  }

  // Edit sections mapping (icon + label + path + check)
  const EDIT_SECTIONS: { key: string; label: string; path: string; icon: React.ReactNode }[] = [
    { key: 'personal', label: 'Personal Details', path: '/build-resume/basic-details', icon: <FaUser /> },
    { key: 'experience', label: 'Experience', path: '/build-resume/experience', icon: <FaBriefcase /> },
    { key: 'education', label: 'Education', path: '/build-resume/education', icon: <FaGraduationCap /> },
    { key: 'skills', label: 'Skills', path: '/build-resume/skills', icon: <FaTools /> },
    { key: 'summary', label: 'Summary', path: '/build-resume/summary', icon: <FiFileText /> },
    { key: 'language', label: 'Language', path: '/build-resume/language', icon: <FaLanguage /> },
  ];

  function openOnly(panel: 'templates' | 'design' | 'edit' | null) {
    setTemplatesOpen(panel === 'templates');
    setDesignOpen(panel === 'design');
    setEditOpen(panel === 'edit');
  }

  function goToSection(path: string) {
    setTemplatesOpen(false);
    setDesignOpen(false);
    setEditOpen(false);
    router.push(path);
  }

  function resetDesignDefaults() {
    setFontFamily(DEFAULT_FONT);
    setLetterSpacing(0);
    setBaseFontSize(14);
    toast('Design reset to default');
  }

  // small helper to know if a section has data
  function sectionHasData(key: string) {
    try {
      if (!data) return false;
      if (key === 'personal') return !!(data.contact && (data.contact.name || data.contact.email || data.contact.phone));
      if (key === 'experience') return Array.isArray(data.experience) && data.experience.length > 0;
      if (key === 'education') return Array.isArray(data.education) && data.education.length > 0;
      if (key === 'skills') return Array.isArray(data.skills) && data.skills.length > 0;
      if (key === 'summary') return !!(data.summary && String(data.summary).trim());
      if (key === 'language') return Array.isArray(data.languages) && data.languages.length > 0;
      return false;
    } catch {
      return false;
    }
  }

  // captureStyle uses transform-origin center on mobile so scaled content stays centered
  const captureStyle: React.CSSProperties = {
    fontFamily,
    fontSize: `${baseFontSize}px`,
    letterSpacing: `${letterSpacing}em`,
  } as React.CSSProperties;

  // grid columns depending on which panel is open
  const gridCols = isMobile
    ? '1fr'
    : templatesOpen || designOpen || editOpen
    ? '72px 320px 1fr 140px'
    : '72px 1fr 220px';

  const overrideStyles = `
    .template-render-root, .template-render-root * {
      font-family: ${fontFamily} !important;
      font-size: ${baseFontSize}px !important;
      letter-spacing: ${letterSpacing}em !important;
      box-sizing: border-box !important;
    }
    /* prevent the preview from adding bottom margin at small widths */
    .template-render-root { margin: 0 !important; padding: 0 !important; }
  `;

  /* Mobile Drawer */
  function MobileDrawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
    if (!open) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
        <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden />
        <div className="relative w-full sm:max-w-lg bg-white rounded-t-lg sm:rounded-lg shadow-2xl max-h-[90vh] overflow-auto p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-medium">{title}</h3>
            <button onClick={onClose} aria-label="Close" className="p-2 rounded hover:bg-gray-100"><FaTimesIcon /></button>
          </div>
          <div>{children}</div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen overflow-x-hidden max-w-[1440px] w-full mx-aut">
      <style dangerouslySetInnerHTML={{ __html: overrideStyles }} />

      {/* header */}
      <header className="sticky top-0 z-40 bg-darkPurple border-b border-white/5">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push('/build-resume/language')} className="inline-flex items-center gap-2 text-sm underline focus:outline-none">
              <FaArrowLeft /> <span className="hidden sm:inline">Go Back</span>
            </button>
          </div>

          <div className="text-xl font-semibold tracking-wide text-white">GenResumes</div>

          <div className="flex items-center gap-3">
            {/* share & email inline on desktop, hidden on small screens */}
            <button onClick={handleShare} className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded bg-white/6">
              <FaShareAlt /> <span className="text-sm">Share</span>
            </button>

            <button onClick={handleEmail} className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded bg-white/6">
              <FaEnvelope /> <span className="text-sm">Email</span>
            </button>

            {/* Export hidden on mobile header (desktop shows it) */}
            <button ref={exportBtnRef} onClick={openExportMenu} className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded bg-white/6">
              <FaDownloadIcon /> <span className="text-sm">Export</span>
            </button>
          </div>
        </div>
      </header>

      {/* improved banner - paste in place of your existing banner */}
<div className="bg-lightPurple border-b border-white/5 w-full">
  <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
    {/* Left: Editing toggle */}
    <button
      onClick={() => openOnly(editOpen ? null : 'edit')}
      aria-pressed={!!editOpen}
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-md transition-shadow text-sm focus:outline-none
        ${editOpen ? 'bg-white/8 ring-1 ring-white/10 shadow-sm' : 'bg-white/3 hover:bg-white/6'}`}
      title="Edit sections"
    >
      <FaEdit className="w-4 h-4 text-darkPurple" />
      <span className="md:inline underline">Editing</span>
    </button>

    {/* Center: template info */}
    <div className="flex-1 text-center">
      <div className="text-sm text-purple-800">Template: <span className="font-medium">{selectedMeta?.title ?? 'Default'}</span></div>

      <div className="mt-1 flex flex-col items-center justify-center">
        <span className="text-xs text-purple-600 px-2 py-[2px] rounded-full bg-white/4">
          {selectedMeta ? `${selectedMeta.columns} column(s)` : 'Default'}
        </span>
        <span className="text-xs text-purple-600 px-2 py-[2px] rounded-full bg-white/4">
          {selectedMeta ? (selectedMeta.hasPhoto ? 'Photo' : 'No photo') : ''}
        </span>
      </div>
    </div>

    {/* Right: Swap Template */}
    <div className="flex items-center gap-2">
      <button
        onClick={() => openOnly(templatesOpen ? null : 'templates')}
        aria-pressed={!!templatesOpen}
        className={`inline-flex items-center gap-2 px-3 py-1 rounded-md transition-shadow text-sm focus:outline-none
          ${templatesOpen ? 'bg-white/8 ring-1 ring-white/10 shadow-sm' : 'bg-white/3 hover:bg-white/6'}`}
        title="Open templates"
      >
        <FiFileText className="w-4 h-4 text-darkPurple" />
        <span className="md:inline underline">Swap Template</span>
      </button>
    </div>
  </div>
</div>


      <div className="grid" style={{ gridTemplateColumns: gridCols, overflowX: 'hidden' }}>
        {/* left rail (desktop only) */}
        <aside className="hidden md:flex md:flex-col items-center gap-2 min-w-0 px-2 bg-lightPurple">
          <div className="flex md:flex-col flex-row items-center justify-between md:gap-10">
            <button title="Templates" onClick={() => openOnly(templatesOpen ? null : 'templates')} className={`w-14 h-14 rounded-lg border flex flex-col items-center justify-center hover:scale-105 transition ${templatesOpen ? 'bg-white/6 border-white/5' : 'bg-white/4 border-white/6'}`}>
              <FiFileText className="text-darkPurple w-5 h-5" />
              <div className="text-[12px] text-darkPurple mt-1">Templates</div>
            </button>

            <button title="Design" onClick={() => openOnly(designOpen ? null : 'design')} className={`w-14 h-14 rounded-lg border flex flex-col items-center justify-center hover:scale-105 transition ${designOpen ? 'bg-white/6 border-white/5' : 'bg-white/4 border-white/6'}`}>
              <FaPalette className="text-darkPurple w-5 h-5" />
              <div className="text-[12px] text-darkPurple mt-1">Design</div>
            </button>

            <button title="Edit" onClick={() => openOnly(editOpen ? null : 'edit')} className={`w-14 h-14 rounded-lg border flex flex-col items-center justify-center hover:scale-105 transition ${editOpen ? 'bg-white/6 border-white/5' : 'bg-white/4 border-white/6'}`}>
              <FaEdit className="text-darkPurple w-5 h-5" />
              <div className="text-[12px] text-darkPurple mt-1">Edit</div>
            </button>
          </div>
        </aside>

        {/* TEMPLATES panel */}
        {isMobile ? (
          <MobileDrawer open={templatesOpen} onClose={() => setTemplatesOpen(false)} title="Templates">
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-darkPurple">All templates</h4>
              <div className="grid grid-cols-2 gap-3">
                {ALL_TEMPLATES.slice(0, 8).map((t) => (
                  <button
                    key={t.id}
                    onClick={() => {
                      try {
                        localStorage.setItem('resume:selected-template', JSON.stringify({ id: t.id, hasPhoto: !!t.hasPhoto, savedAt: new Date().toISOString() }));
                      } catch {}
                      window.dispatchEvent(new Event('resume:selected-template-changed'));
                      toast(`${t.title} selected`);
                      setTemplatesOpen(false);
                    }}
                    className="block text-left border overflow-hidden bg-white/5 rounded"
                    aria-label={`Select template ${t.title}`}
                  >
                    <div className="relative h-[200px] w-full overflow-hidden bg-white/3">
                      <Image src={t.img} alt={`${t.title} preview`} width={360} height={720} style={{ objectFit: 'cover', objectPosition: 'left top' }} />
                    </div>
                    <div className="px-2 py-2 text-sm text-darkPurple">{t.title}</div>
                  </button>
                ))}
              </div>
            </div>
          </MobileDrawer>
        ) : (
          templatesOpen && (
            <aside className="bg-white rounded-lg overflow-hidden shadow-sm transition-all duration-300 p-4 min-w-0">
              <div className="p-2 flex items-center justify-between border-b">
                <h3 className="text-lg font-medium text-darkPurple">Templates</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => setTemplatesOpen(false)} className="text-gray-500"><FiX /></button>
                </div>
              </div>

              <div className="p-3 space-y-3">
                <h4 className="text-sm font-medium text-darkPurple">All templates</h4>
                <div className="grid grid-cols-2 gap-3">
                  {ALL_TEMPLATES.slice(0, 8).map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        try {
                          localStorage.setItem('resume:selected-template', JSON.stringify({ id: t.id, hasPhoto: !!t.hasPhoto, savedAt: new Date().toISOString() }));
                        } catch {}
                        window.dispatchEvent(new Event('resume:selected-template-changed'));
                        toast(`${t.title} selected`);
                      }}
                      className="block text-left border overflow-hidden bg-white/5 rounded"
                      aria-label={`Select template ${t.title}`}
                    >
                      <div className="relative h-[150px] w-full overflow-hidden bg-white/3">
                        <Image src={t.img} alt={`${t.title} preview`} fill style={{ objectFit: 'cover', objectPosition: 'left top' }} sizes="(max-width: 640px) 320px, 360px" priority={false} />
                      </div>
                      <div className="px-2 py-2 text-sm text-darkPurple">{t.title}</div>
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          )
        )}

        {/* DESIGN panel */}
        {isMobile ? (
          <MobileDrawer open={designOpen} onClose={() => setDesignOpen(false)} title="Design">
            <div className="p-1 space-y-4">
              <div>
                <div className="text-sm font-medium text-darkPurple">Typography</div>
                <div className="mt-2">
                  <label className="text-xs block mb-1">Font</label>
                  <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="w-full p-2 border rounded">
                    <option value={DEFAULT_FONT}>Inter / System</option>
                    <option value={'"Roboto", "Helvetica Neue", Arial, sans-serif'}>Roboto</option>
                    <option value={'"Helvetica Neue", Arial, sans-serif'}>Helvetica</option>
                    <option value={'"Times New Roman", Times, serif'}>Times</option>
                    <option value={'Georgia, serif'}>Georgia</option>
                    <option value={'Arial, Helvetica, sans-serif'}>Arial</option>
                  </select>
                </div>

                <div className="mt-3">
                  <div className="text-xs">Letter spacing</div>
                  <input aria-label="letter-spacing" type="range" min={-0.04} max={0.12} step={0.01} value={letterSpacing} onChange={(e) => setLetterSpacing(Number(e.target.value))} className="w-full" />
                  <div className="text-xs mt-1">{letterSpacing.toFixed(2)}em</div>
                </div>

                <div className="mt-3">
                  <div className="text-xs">Base font</div>
                  <select value={baseFontSize} onChange={(e) => setBaseFontSize(Number(e.target.value))} className="w-full p-2 border rounded mt-1">
                    <option value={12}>12px</option>
                    <option value={13}>13px</option>
                    <option value={14}>14px</option>
                    <option value={15}>15px</option>
                    <option value={16}>16px</option>
                  </select>
                </div>

                <div className="mt-4 flex justify-end">
                  <button onClick={() => { resetDesignDefaults(); }} className="px-4 py-2 rounded bg-gray-100 border">Reset</button>
                </div>
              </div>

              <div className="pt-2 border-t">
                <div className="text-xs text-darkPurple">Live preview</div>
                <div className="mt-3 rounded bg-white text-black p-3">
                  <div style={{ fontFamily, fontSize: `${baseFontSize}px`, letterSpacing: `${letterSpacing}em` }}>
                    <div className="font-medium">{(data?.contact?.name || '') + ' ' + (data?.contact?.surname || '') || 'Your Name'}</div>
                    <div className="text-sm opacity-80">{selectedMeta?.title ?? 'Template'} Preview</div>
                  </div>
                </div>
              </div>
            </div>
          </MobileDrawer>
        ) : (
          designOpen && (
            <aside className="bg-white rounded-lg overflow-hidden shadow-sm transition-all duration-300 p-4 min-w-0">
              <div className="p-2 flex items-center justify-between border-b">
                <h3 className="text-lg font-medium text-darkPurple">Design</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => setDesignOpen(false)} className="text-darkPurple"><FiX /></button>
                </div>
              </div>

              <div className="p-3 space-y-4">
                <div>
                  <div className="text-sm font-medium text-darkPurple">Typography</div>
                  <div className="flex flex-col gap-2 bg-white/6 rounded px-3 py-2 mt-2">
                    <label className="text-xs">Font</label>
                    <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)} className="bg-transparent outline-none text-sm border p-2">
                      <option value={DEFAULT_FONT}>Inter / System</option>
                      <option value={'"Roboto", "Helvetica Neue", Arial, sans-serif'}>Roboto</option>
                      <option value={'"Helvetica Neue", Arial, sans-serif'}>Helvetica</option>
                      <option value={'"Times New Roman", Times, serif'}>Times</option>
                      <option value={'Georgia, serif'}>Georgia</option>
                      <option value={'Arial, Helvetica, sans-serif'}>Arial</option>
                    </select>
                  </div>

                  <div className="flex flex-col items-stretch gap-3 mt-3">
                    <div className="flex-1 bg-white/6 rounded p-3">
                      <div className="text-xs">Letter spacing</div>
                      <input aria-label="letter-spacing" type="range" min={-0.04} max={0.12} step={0.01} value={letterSpacing} onChange={(e) => setLetterSpacing(Number(e.target.value))} className="w-full" />
                      <div className="text-xs mt-1">{letterSpacing.toFixed(2)}em</div>
                    </div>

                    <div className="w-full bg-white/6 rounded p-3 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-xs">Base font</div>
                        <select value={baseFontSize} onChange={(e) => setBaseFontSize(Number(e.target.value))} className="bg-transparent outline-none text-sm p-2 mt-1 border">
                          <option value={12}>12px</option>
                          <option value={13}>13px</option>
                          <option value={14}>14px</option>
                          <option value={15}>15px</option>
                          <option value={16}>16px</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button onClick={() => { resetDesignDefaults(); }} className="px-3 py-2 rounded bg-white border text-sm text-darkPurple">Reset to default</button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/6">
                  <div className="text-xs text-darkPurple">Live preview</div>
                  <div className="mt-3 rounded bg-white text-black p-3">
                    <div style={{ fontFamily, fontSize: `${baseFontSize}px`, letterSpacing: `${letterSpacing}em` }}>
                      <div className="font-medium">{(data?.contact?.name || '') + ' ' + (data?.contact?.surname || '') || 'Your Name'}</div>
                      <div className="text-sm opacity-80">{selectedMeta?.title ?? 'Template'} Preview</div>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          )
        )}

        {/* EDIT panel */}
        {isMobile ? (
          <MobileDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Edit sections">
            <div>
              <p className="text-xs text-gray-500">Jump to a section to edit its content. Changes auto-reflect in preview.</p>
              <div className="mt-2 space-y-2">
                {EDIT_SECTIONS.map((s) => {
                  const has = sectionHasData(s.key);
                  return (
                    <div key={s.key} className="flex items-center justify-between gap-2 p-2 rounded hover:bg-gray-50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-white/3 flex items-center justify-center text-darkPurple">{s.icon}</div>
                        <div>
                          <div className="text-sm font-medium text-darkPurple">{s.label}</div>
                          <div className="text-xs text-gray-500">{has ? 'Added' : 'Empty'}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {has && <div className="text-green-600" title="Has content"><FaCheck /></div>}
                        <button onClick={() => { goToSection(s.path); setEditOpen(false); }} className="px-3 py-1 rounded border text-sm text-darkPurple">Edit</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </MobileDrawer>
        ) : (
          editOpen && (
            <aside className="bg-white rounded-lg overflow-hidden shadow-sm transition-all duration-300 p-4 min-w-0">
              <div className="p-2 flex items-center justify-between border-b">
                <h3 className="text-lg font-medium text-darkPurple">Edit sections</h3>
                <div className="flex items-center gap-2">
                  <button onClick={() => setEditOpen(false)} className="text-gray-500"><FiX /></button>
                </div>
              </div>

              <div className="p-3 space-y-2">
                <p className="text-xs text-gray-500">Jump to a section to edit its content. Changes auto-reflect in preview.</p>

                <div className="mt-2 space-y-2">
                  {EDIT_SECTIONS.map((s) => {
                    const has = sectionHasData(s.key);
                    return (
                      <div key={s.key} className="flex items-center justify-between gap-2 p-2 rounded hover:bg-gray-50">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-white/3 flex items-center justify-center text-darkPurple">{s.icon}</div>
                          <div>
                            <div className="text-sm font-medium text-darkPurple">{s.label}</div>
                            <div className="text-xs text-gray-500">{has ? 'Added' : 'Empty'}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {has && <div className="text-green-600" title="Has content"><FaCheck /></div>}
                          <button onClick={() => goToSection(s.path)} className="px-3 py-1 rounded border text-sm text-darkPurple">Edit</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </aside>
          )
        )}

        {/* CENTER PREVIEW */}
        <section className="space-y-4 min-w-0">

    
<div ref={previewWrapperRef}>
  <div
    ref={captureRef}
    aria-label="Resume preview container"
  >
    <div className="p-4">
  <ResumePreviewPanel maxWidth={1000} maxHeight={2000} a4HeightMm={260} />
</div>

  </div>
</div>

        </section>

        {/* RIGHT ACTIONS (desktop) */}
        <aside className="hidden md:flex flex-col gap-3 items-center pt-4">
          <div className="relative">
            <button ref={exportBtnRef} onClick={() => openExportMenu()} disabled={loadingPdf} className="flex items-center gap-3 justify-center px-8 py-2 rounded-full border-2 border-transparent bg-darkPurple text-white shadow-lg">
              <FaDownloadIcon className="text-white" /> <span className="hidden xl:inline text-white">Export</span>
            </button>

            {showExportMenu && exportPos && (
              <Portal>
                <div style={{ position: 'fixed', top: exportPos.top, left: exportPos.left, zIndex: 9999 }}>
                  <div className="w-44 bg-[#0b0620] border border-white/6 rounded shadow-lg p-2 text-white">
                    <button onClick={handleDownloadPDF} className="w-full text-left px-3 py-2 rounded hover:bg-white/6 border">Download PDF</button>
                    <button onClick={() => toast('PNG not implemented')} className="w-full text-left px-3 py-2 rounded hover:bg-white/6">Export PNG</button>
                    <button onClick={handlePrint} className="w-full text-left px-3 py-2 rounded hover:bg-white/6">Print</button>
                  </div>
                </div>
              </Portal>
            )}
          </div>

          <button onClick={handleEmail} className="flex items-center gap-3 justify-center px-8 py-2 rounded-full border-2 border-darkPurple">
            <FaEnvelope className="text-darkPurple" /> <span className="hidden xl:inline">Email</span>
          </button>

          <button onClick={handleShare} className="flex items-center gap-3 justify-center px-8 py-2 rounded-full border-2 border-darkPurple ">
            <FaShareAlt className="text-darkPurple" /> <span className="hidden xl:inline">Share</span>
          </button>

          <button onClick={() => toast('Resume finished')} className="flex items-center gap-1 justify-center px-2 py-3 rounded-full bg-green-500 text-white shadow">
            <FaCheck /> <span className="hidden xl:inline">Finish resume</span>
          </button>
        </aside>
      </div>

      {/* MOBILE bottom action bar (fixed) */}
      {isMobile && (
        <div className="fixed left-0 right-0 bottom-0 z-50 bg-white/95 border-t border-gray-200 p-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button onClick={() => openOnly(templatesOpen ? null : 'templates')} className="p-2 rounded bg-white border">
              <FiFileText />
            </button>
            <button onClick={() => openOnly(designOpen ? null : 'design')} className="p-2 rounded bg-white border">
              <FaPalette />
            </button>
            <button onClick={() => openOnly(editOpen ? null : 'edit')} className="p-2 rounded bg-white border">
              <FaEdit />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleShare} className="px-3 py-2 rounded border">Share</button>
            <button onClick={handleDownloadPDF} className="px-3 py-2 rounded bg-darkPurple text-white">Export</button>
          </div>
        </div>
      )}

      {/* small toast */}
      <div aria-live="polite" className="fixed right-4 bottom-20 z-50">
        {msg && <div className="rounded-md bg-[#2f1650] px-4 py-2 text-sm shadow-lg border border-white/6">{msg}</div>}
      </div>
    </main>
  );
}
