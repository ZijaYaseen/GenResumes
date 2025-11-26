'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft, FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import useResumeData from '@/src/hooks/useResumeData';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

function monthName(m?: string | number) {
  if (!m) return '';
  const MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = Number(m);
  return Number.isFinite(idx) && idx >= 1 && idx <= 12 ? MONTHS[idx] : String(m || '');
}

function formatRange(exp: any) {
  if (!exp) return '';
  const s = [monthName(exp.startMonth), exp.startYear].filter(Boolean).join(' ');
  const e = exp.currentlyWorking ? 'Present' : [monthName(exp.endMonth), exp.endYear].filter(Boolean).join(' ');
  if (s && e) return `${s} — ${e}`;
  if (s) return s;
  return '';
}

export default function SummaryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, setData, saveNow } = useResumeData();

  const [showPreview, setShowPreview] = useState(false);

  // support optional index param (default 0) for backwards compatibility but we'll list all
  const idxParam = searchParams?.get?.('index') ?? '0';
  const idxFallback = Number.isFinite(Number(idxParam)) ? Math.max(0, Number(idxParam)) : 0;

  const experiences = Array.isArray(data?.experience) ? data.experience : [];

  function handleEdit(index: number) {
    router.push(`/build-resume/experience/job?index=${index}`);
  }

  async function handleAddMore() {
    setData((prev) => {
      const arr = Array.isArray(prev.experience) ? [...prev.experience] : [];
      const newItem = {
        // defaults can be added here (e.g. title: '', company: '', bullets: [] etc.)
        bullets: [],
      };
      arr.push(newItem);
      return { ...prev, experience: arr };
    });

    await saveNow?.();

    // navigate to the new last item's edit page
    const newIndex = experiences.length; // experiences is the old array; new item appended at this index
    router.push(`/build-resume/experience/job?index=${newIndex}`);
  }

  async function handleDelete(index: number) {
    const ok = window.confirm('Are you sure you want to delete this experience?');
    if (!ok) return;
    setData((prev) => {
      const arr = Array.isArray(prev.experience) ? [...prev.experience] : [];
      arr.splice(index, 1);
      return { ...prev, experience: arr };
    });
    await saveNow?.();
  }

  async function handleNext() {
    // attempt to persist any pending changes then mark section complete
    try {
      await saveNow?.();
    } catch {}

    try {
      const raw = localStorage.getItem('resume:completed-sections');
      const arr = raw ? JSON.parse(raw) : [];
      if (!arr.includes('experience')) {
        arr.push('experience');
        localStorage.setItem('resume:completed-sections', JSON.stringify(arr));
      }
      localStorage.setItem('resume:section:experience', 'done');
    } catch {}

    // notify layout/sidebar to refresh
    window.dispatchEvent(new Event('resume:updated'));
    window.dispatchEvent(new Event('resume:section-updated'));

    router.push('/build-resume/education/educ');
  }

  function handleBack() {
    // go back to the job entry page for the fallback index
    router.push(`/build-resume/experience/job?index=${idxFallback}`);
  }

  return (
    <>
      <div className="min-h-screen flex">
        <main className="flex-1">
          <div className="max-w-7xl mx-auto">
            <button className="text-sm text-darkPurple underline cursor-pointer" onClick={handleBack}>
              <div className="flex gap-1 items-center"><FaArrowLeft size={14} /> Go Back</div>
            </button>

            <div className="md:mt-4 mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-8">
                <div className="">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="md:text-3xl text-2xl font-semibold">Your Experiences</h1>
                      <p className="text-gray-500 mt-1">Manage the experiences that will appear on your resume. Edit, delete, or add more.</p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-4">
                    {experiences.length === 0 && (
                      <div className="p-4 border rounded-md bg-gray-50 text-sm text-gray-600">No experiences added yet. Click Add experience to start.</div>
                    )}

                    {experiences.map((exp: any, i: number) => (
                      <div
                        key={i}
                        className="md:p-4 p-2 border rounded-md bg-white shadow-sm w-full relative pt-10 md:pt-0"
                      >
                        {/* ACTIONS: absolute on mobile (top-right), static on md+ */}
                        <div className="absolute top-3 right-3 flex gap-2 z-20">
                          <button
                            onClick={() => handleEdit(i)}
                            className="px-3 py-1 cursor-pointer rounded-full border inline-flex items-center gap-2 text-sm bg-white"
                            aria-label={`Edit experience ${i}`}
                          >
                            <FaEdit /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(i)}
                            className="px-3 py-1 cursor-pointer rounded-full border text-red-600 inline-flex items-center gap-2 text-sm bg-white"
                            aria-label={`Delete experience ${i}`}
                          >
                            <FaTrash /> Delete
                          </button>
                        </div>

                        {/* Mobile index small (bottom-right) */}
                        <div className="absolute bottom-3 right-3 text-xs text-gray-500 md:hidden">Index: {i}</div>

                        {/* MAIN CONTENT: column layout on mobile, row on md+ */}
                        <div className="md:flex md:items-start md:justify-between w-full mt-2">
                          <div className="flex-1">
                            <div className="text-lg font-semibold">
                              {exp?.title ?? '—'}{exp?.remote ? ' (Remote)' : ''}
                            </div>
                            <div className="text-sm text-gray-700 mt-1">{[exp?.company, exp?.location].filter(Boolean).join(' • ')}</div>
                            <div className="text-xs text-gray-500 mt-1">{formatRange(exp)}</div>

                            <div className="text-xs font-semibold text-gray-600 mt-3">Saved summary</div>

                            {Array.isArray(exp?.bullets) && exp.bullets.length > 0 ? (
                              <ul className="mt-2 text-sm text-gray-800 list-disc pl-5 space-y-1 w-full">
                                {exp.bullets.map((b: string, bi: number) => (
                                  <li key={bi} className="wrap-break-word leading-relaxed">
                                    {b}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <div className="mt-1 text-sm text-gray-800">{typeof exp?.bullets === 'string' ? exp.bullets : 'No summary saved.'}</div>
                            )}
                          </div>

                          {/* Desktop index (shown on md+) */}
                          <div className="hidden  md:items-end md:ml-4">
                            <div className="text-xs text-gray-500">Index: {i}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6">
                    <div className="flex justify-center w-full">
                      <div className="w-full md:w-1/2">
                        <button onClick={handleAddMore} className="w-full inline-flex border underline items-center cursor-pointer gap-2 px-6 py-2 rounded-full bg-white text-darkPurple justify-center">
                          <FaPlus /> Add experience
                        </button>
                      </div>
                    </div>

                    <div className="md:mt-12 mt-4 flex justify-end gap-3">
                      <button onClick={() => setShowPreview(true)} className="px-6 py-2 rounded-full border cursor-pointer">Preview</button>
                      <button onClick={handleNext} className="px-6 py-2 rounded-full bg-darkPurple text-white cursor-pointer">Next: Education</button>
                    </div>
                  </div>
                </div>
              </section>

              <aside className="lg:col-span-4 hidden lg:block">
                <div className="sticky top-24">
                  <div className="mb-4 text-sm text-gray-600">
                    <div className="text-xs text-gray-500">Live preview</div>
                    <div className="text-sm font-medium">How the resume will look</div>
                  </div>
                  <ResumePreviewPanel />
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>

      {/* PREVIEW MODAL */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-start justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowPreview(false)}
            aria-hidden
          />
          <div className="relative z-10 w-full max-w-3xl mx-4 mt-20 bg-white rounded-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-medium">Resume preview</h3>
              <button
                onClick={() => setShowPreview(false)}
                aria-label="Close preview"
                className="px-3 py-1 rounded-md border"
              >
                Close
              </button>
            </div>

            <div className="p-4" style={{ maxHeight: '75vh', overflow: 'auto' }}>
              <ResumePreviewPanel />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
