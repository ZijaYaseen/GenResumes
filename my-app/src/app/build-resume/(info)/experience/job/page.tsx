'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft } from 'react-icons/fa';
import useResumeData, { ExperienceItem } from '@/src/hooks/useResumeData';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

const MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const YEARS = (() => { const now = new Date().getFullYear(); const arr = ['']; for (let y = now + 1; y >= 1980; y--) arr.push(String(y)); return arr; })();

function fmtMonthYear(m?: string, y?: string) {
  if (!m && !y) return '';
  const month = m ? MONTHS[Number(m)] ?? '' : '';
  return [month, y].filter(Boolean).join(' ').trim();
}

export default function JobPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, setData, saveNow } = useResumeData();
  const idxParam = searchParams?.get?.('index') ?? '0';
  const idx = Number.isFinite(Number(idxParam)) ? Math.max(0, Number(idxParam)) : 0;

  const [showReview, setShowReview] = useState(false);

  // initialise local from selected experience index (or defaults)
  const first: ExperienceItem = (data?.experience && data.experience[idx]) ?? {};

  const [local, setLocal] = useState({
    title: first.title ?? '',
    company: first.company ?? '',
    startMonth: first.startMonth ?? '',
    startYear: first.startYear ?? '',
    endMonth: first.endMonth ?? '',
    endYear: first.endYear ?? '',
    currentlyWorking: !!first.currentlyWorking,
    remote: !!first.remote,
  });

  useEffect(() => {
    const f = (data?.experience && data.experience[idx]) ?? {};
    setLocal({
      title: f.title ?? '',
      company: f.company ?? '',
      startMonth: f.startMonth ?? '',
      startYear: f.startYear ?? '',
      endMonth: f.endMonth ?? '',
      endYear: f.endYear ?? '',
      currentlyWorking: !!f.currentlyWorking,
      remote: !!f.remote,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, idxParam]);

  // helper to strip any existing (Remote) marker
  function stripRemoteMarker(t: string) {
    return String(t || '').replace(/\s*\(Remote\)\s*$/i, '').trim();
  }

  function update(field: string, value: any) {
    // compute new local state first
    setLocal((prev) => {
      const temp = { ...prev, [field]: value } as any;

      // if toggling remote, ensure title string in the input also reflects the marker
      if (field === 'remote') {
        const base = stripRemoteMarker(temp.title || '');
        temp.title = value ? `${base} (Remote)` : base;
      }

      // if user edits title while remote is already true, keep the (Remote) marker appended
      if (field === 'title') {
        const base = stripRemoteMarker(String(value || ''));
        temp.title = base + (temp.remote ? ' (Remote)' : '');
      }

      // persist to this experience slot (store title including marker)
      setData((prev) => {
        const arr = Array.isArray(prev.experience) ? [...prev.experience] : [];
        while (arr.length <= idx) arr.push({});
        const nextFirst: ExperienceItem = { ...(arr[idx] ?? {}), ...temp } as any;
        arr[idx] = nextFirst;
        return { ...prev, experience: arr };
      });

      return temp;
    });
  }

  async function handleNext() {
    // require at least job title (we store title including remote marker)
    if (!stripRemoteMarker(local.title)?.trim()) return;

    // final save (ensure from/to are up to date)
    const from = fmtMonthYear(local.startMonth, local.startYear);
    const to = local.currentlyWorking ? 'Present' : fmtMonthYear(local.endMonth, local.endYear);
    setData((prev) => {
      const arr = Array.isArray(prev.experience) ? [...prev.experience] : [];
      while (arr.length <= idx) arr.push({});
      arr[idx] = {
        ...(arr[idx] ?? {}),
        ...local,
        from,
        to,
      } as ExperienceItem;
      return { ...prev, experience: arr };
    });
    await saveNow?.();
    router.push('/build-resume/experience/job-summary?index=' + idx);
  }

  function handleBack() {
    router.push('/build-resume/basic-details');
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
                  <h1 className="md:text-3xl text-2xl font-semibold">Tell us about your most recent job</h1>
                  <p className="text-gray-500 mt-1">Fill title, company, dates and location. We’ll suggest a short summary next.</p>

                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className='grid gap-2'>
                      <div>
                        <label className="text-xs font-semibold">Job title *</label>
                        <input value={local.title} onChange={(e) => update('title', e.target.value)}
                          className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm" placeholder="e.g. Product Designer" />
                      </div>

                      <div className="flex items-center gap-3">
                        <input id="remote" type="checkbox" checked={local.remote} onChange={(e) => update('remote', e.target.checked)} />
                        <label htmlFor="remote" className="text-xs text-gray-600">Remote role</label>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold">Company</label>
                      <input value={local.company} onChange={(e) => update('company', e.target.value)}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm" placeholder="Company name (optional)" />
                    </div>

                    <div>
                      <label className="text-xs font-semibold">Start month</label>
                      <select value={local.startMonth} onChange={(e) => update('startMonth', e.target.value)}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm">
                        {MONTHS.map((m, i) => <option key={`sm-${i}`} value={i ? String(i) : ''}>{m || 'Month'}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold">Start year</label>
                      <select value={local.startYear} onChange={(e) => update('startYear', e.target.value)}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm">
                        {YEARS.map((y, i) => <option key={`sy-${i}`} value={y}>{y || 'Year'}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold">End month</label>
                      <select value={local.endMonth} onChange={(e) => update('endMonth', e.target.value)} disabled={local.currentlyWorking}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm disabled:opacity-60">
                        {MONTHS.map((m, i) => <option key={`em-${i}`} value={i ? String(i) : ''}>{m || 'Month'}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold">End year</label>
                      <select value={local.endYear} onChange={(e) => update('endYear', e.target.value)} disabled={local.currentlyWorking}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm disabled:opacity-60">
                        {YEARS.map((y, i) => <option key={`ey-${i}`} value={y}>{y || 'Year'}</option>)}
                      </select>
                    </div>

                    <div className="flex items-center gap-3 md:col-span-2">
                      <input id="current" type="checkbox" checked={local.currentlyWorking} onChange={(e) => update('currentlyWorking', e.target.checked)} />
                      <label htmlFor="current" className="text-xs text-gray-600">I currently work here</label>
                    </div>

                  </div>

                  <div className="mt-6 flex gap-3 justify-end">
                    <button
                      onClick={() => setShowReview(true)}
                      className="px-6 py-2 rounded-full border border-gray-200 text-sm"
                    >
                      Review
                    </button>
                    <button onClick={handleNext} className="px-6 py-2 rounded-full bg-darkPurple text-white">Next</button>
                  </div>
                </div>
              </section>

              <aside className="lg:col-span-4 hidden lg:block">
                <div className="sticky top-24">
                  <div>
                    <div className="text-lg font-semibold uppercase text-gray-500">Live preview</div>
                  </div>
                  <ResumePreviewPanel />
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>

      {/* REVIEW MODAL */}
      {showReview && (
        <div className="fixed inset-0 z-50 flex items-start justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowReview(false)}
            aria-hidden
          />
          <div className="relative z-10 w-full max-w-3xl mx-4 mt-20 bg-white rounded-lg shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-medium">Resume review</h3>
              <button
                onClick={() => setShowReview(false)}
                aria-label="Close review"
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
