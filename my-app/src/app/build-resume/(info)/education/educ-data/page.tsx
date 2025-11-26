'use client';

import React, { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft, FaPlus, FaTrash, FaEdit } from 'react-icons/fa';
import useResumeData from '@/src/hooks/useResumeData';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

const SECTION_KEY = 'resume:section:education';
const COMPLETED_KEY = 'resume:completed-sections';

function formatYears(ed: any) {
  if (!ed) return '';
  if (ed.from) return ed.from;
  if (ed.startYear) {
    if (ed.currentlyStudying) return `${ed.startYear} - Present`;
    if (ed.endYear) return `${ed.startYear} - ${ed.endYear}`;
    return ed.startYear;
  }
  return ed.years ?? '';
}

export default function EducationSummaryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, setData, saveNow } = useResumeData();

  const [showPreview, setShowPreview] = useState(false);
  const [saving, setSaving] = useState(false);

  const idxParam = searchParams?.get?.('index') ?? '0';
  const idxFallback = Number.isFinite(Number(idxParam)) ? Math.max(0, Number(idxParam)) : 0;

  const education = Array.isArray(data?.education) ? data.education : [];

  function handleEdit(index: number) {
    router.push(`/build-resume/education/educ?index=${index}`);
  }

  async function handleAddMore() {
    setData((prev) => {
      const arr = Array.isArray(prev.education) ? [...prev.education] : [];
      arr.push({}); // empty new entry
      return { ...prev, education: arr };
    });

    await saveNow?.();

    const newIndex = education.length; // old length => new item index
    router.push(`/build-resume/education/educ?index=${newIndex}`);
  }

  async function handleDelete(index: number) {
    const ok = typeof window !== 'undefined' ? window.confirm('Delete this education entry?') : true;
    if (!ok) return;
    setData((prev) => {
      const arr = Array.isArray(prev.education) ? [...prev.education] : [];
      arr.splice(index, 1);
      return { ...prev, education: arr };
    });
    await saveNow?.();
  }

  async function handleNext() {
    setSaving(true);
    try {
      await saveNow?.();
    } catch (e) {
      console.error('saveNow failed', e);
    } finally {
      setSaving(false);
    }

    try {
      const raw = localStorage.getItem(COMPLETED_KEY);
      const arr: string[] = raw ? JSON.parse(raw) : [];
      if (!arr.includes('education')) {
        arr.push('education');
        localStorage.setItem(COMPLETED_KEY, JSON.stringify(arr));
      }
      localStorage.setItem(SECTION_KEY, 'done');
    } catch (e) {
      console.error('Failed to update completed sections', e);
    }

    window.dispatchEvent(new Event('resume:updated'));
    window.dispatchEvent(new Event('resume:section-updated'));

    router.push('/build-resume/skills');
  }

  function goBack() {
    if (idxFallback || idxFallback === 0) {
      router.push(`/build-resume/education/educ?index=${idxFallback}`);
    } else {
      router.back();
    }
  }

  return (
    <>
      <div className="min-h-screen flex">
        <main className="flex-1">
          <div className="max-w-7xl mx-auto">
            <button className="text-sm text-darkPurple underline" onClick={goBack}>
              <div className="flex gap-2 items-center"><FaArrowLeft /> Go Back</div>
            </button>

            <div className="md:mt-4 mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6">
              <section className="lg:col-span-8">
                <h1 className="md:text-3xl text-2xl font-semibold">Your Education</h1>
                <p className="text-gray-500 mt-1">Manage the education entries that will appear on your resume.</p>

                <div className="mt-6 space-y-4">
                  {education.length === 0 && (
                    <div className="p-4 border rounded-md bg-gray-50 text-sm text-gray-600">
                      No education added yet. Click Add education to start.
                    </div>
                  )}

                  {education.map((ed: any, i: number) => (
                    <div key={i} className="p-4 border rounded-md bg-white shadow-sm">
                      <div className="grid items-start">

                        <div className="flex flex-col items-end gap-2">
                          <div className="flex gap-2">
                            <button onClick={() => handleEdit(i)} className="px-3 py-1 rounded-full border inline-flex items-center gap-2">
                              <FaEdit /> Edit
                            </button>
                            <button onClick={() => handleDelete(i)} className="px-3 py-1 rounded-full border text-red-600 inline-flex items-center gap-2">
                              <FaTrash /> Delete
                            </button>
                          </div>
                          {/* <div className="text-xs text-gray-500">Index: {i+1}</div> */}
                        </div>
                        
                        <div>
                          <div className="text-lg font-semibold">{ed.schoolName ?? '—'}</div>
                          <div className="text-sm text-gray-700 mt-1">{ed.degree ?? ''}{ed.fieldOfStudy ? ` • ${ed.fieldOfStudy}` : ''}</div>
                          <div className="text-xs text-gray-500 mt-1">{formatYears(ed)}</div>
                          {ed.notes ? <div className="mt-2 text-sm text-gray-700">{ed.notes}</div> : null}
                        </div>

                        
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-col gap-3">
                  <button onClick={handleAddMore} className="inline-flex items-center gap-2 px-6 py-2 rounded-full border bg-white text-darkPurple justify-center w-full md:w-1/2 mx-auto">
                    <FaPlus /> Add education
                  </button>

                  <div className="mt-4 flex justify-end gap-3">
                    <button onClick={() => setShowPreview(true)} className="px-6 py-2 rounded-full border">Preview</button>
                    <button
                      onClick={handleNext}
                      disabled={saving}
                      className={`px-6 py-2 rounded-full text-white ${saving ? 'bg-gray-300 cursor-not-allowed' : 'bg-darkPurple'}`}
                    >
                      {saving ? 'Saving...' : 'Next: Skills'}
                    </button>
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

      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-start justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowPreview(false)} aria-hidden />
          <div className="relative z-10 w-full max-w-3xl mx-4 mt-20 bg-white rounded-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-medium">Resume preview</h3>
              <button onClick={() => setShowPreview(false)} className="px-3 py-1 rounded-md border">Close</button>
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
