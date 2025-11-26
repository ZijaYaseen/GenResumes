
'use client';

// === EducationEntryPage.tsx ===

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft } from 'react-icons/fa';
import useResumeData from '@/src/hooks/useResumeData';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

const YEARS = (() => { const now = new Date().getFullYear(); const arr = ['']; for (let y = now + 1; y >= 1980; y--) arr.push(String(y)); return arr; })();

const DEGREE_OPTIONS = [
  '', 'High School', "Associate's Degree", "Bachelor's Degree", "Bachelor of Science (BSc)",
  "Bachelor of Arts (BA)", "Master's Degree", "Master of Science (MSc)", "MBA",
  "Doctorate (PhD)", "Diploma", "Certificate", "Vocational", "Professional Degree",
  "Other (Enter a different degree)"
];

function fmtYearRange(start?: string, end?: string, currently?: boolean) {
  if (!start && !end && !currently) return '';
  if (currently && start) return `${start} - Present`;
  if (start && end) return `${start} - ${end}`;
  return start || end || '';
}

export default function EducationEntryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, setData, saveNow } = useResumeData();

  const idxParam = searchParams?.get?.('index') ?? '0';
  const idx = Number.isFinite(Number(idxParam)) ? Math.max(0, Number(idxParam)) : 0;

  const [showReview, setShowReview] = useState(false);

  // initialise local from selected education index (or defaults)
  const first: any = (data?.education && data.education[idx]) ?? {};

  const [local, setLocal] = useState({
    schoolName: first.schoolName ?? '',
    // selectedDegree is the raw select value; degree (in persisted data) will be a normalized single string
    selectedDegree: (first.selectedDegree ?? (DEGREE_OPTIONS.includes(first.degree ?? '') ? first.degree : (first.degree ? 'Other (Enter a different degree)' : ''))) as string,
    otherDegree: first.otherDegree ?? (DEGREE_OPTIONS.includes(first.degree ?? '') ? '' : (first.degree ?? '')) as string,
    fieldOfStudy: first.fieldOfStudy ?? '',
    startYear: first.startYear ?? first.graduationYear ?? '',
    endYear: first.endYear ?? '',
    currentlyStudying: !!first.currentlyStudying,
  });

  useEffect(() => {
    const f = (data?.education && data.education[idx]) ?? {};
    setLocal({
      schoolName: f.schoolName ?? '',
      selectedDegree: (f.selectedDegree ?? (DEGREE_OPTIONS.includes(f.degree ?? '') ? f.degree : (f.degree ? 'Other (Enter a different degree)' : ''))) as string,
      otherDegree: f.otherDegree ?? (DEGREE_OPTIONS.includes(f.degree ?? '') ? '' : (f.degree ?? '')) as string,
      fieldOfStudy: f.fieldOfStudy ?? '',
      startYear: f.startYear ?? f.graduationYear ?? '',
      endYear: f.endYear ?? '',
      currentlyStudying: !!f.currentlyStudying,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, idxParam]);

  function update(field: string, value: any) {
    const nextLocal = { ...local, [field]: value } as any;
    // if user types in otherDegree we also want selectedDegree to stay 'Other...'
    if (field === 'otherDegree' && nextLocal.selectedDegree !== 'Other (Enter a different degree)') {
      nextLocal.selectedDegree = 'Other (Enter a different degree)';
    }

    setLocal(nextLocal);

    // compute the single degree string to store/display: if user chose Other, prefer otherDegree
    const finalDegree = nextLocal.selectedDegree === 'Other (Enter a different degree)'
      ? (nextLocal.otherDegree ?? '')
      : (nextLocal.selectedDegree ?? '');

    // persist to this education slot (so resume preview updates live and local-storage saves)
    setData((prev) => {
      const arr = Array.isArray(prev.education) ? [...prev.education] : [];
      while (arr.length <= idx) arr.push({});

      const from = fmtYearRange(nextLocal.startYear, nextLocal.endYear, nextLocal.currentlyStudying);
      const to = nextLocal.currentlyStudying ? 'Present' : (nextLocal.endYear || '');

      const nextItem = {
        ...(arr[idx] ?? {}),
        ...nextLocal,
        // write normalized degree for easy template rendering
        degree: finalDegree,
        // also store raw select value so we don't clobber UI
        selectedDegree: nextLocal.selectedDegree,
        otherDegree: nextLocal.otherDegree,
        from,
        to,
        startYear: nextLocal.startYear,
        endYear: nextLocal.currentlyStudying ? '' : nextLocal.endYear,
        currentlyStudying: !!nextLocal.currentlyStudying,
      };

      arr[idx] = nextItem;
      return { ...prev, education: arr };
    });
  }

  async function handleNext() {
    if (!local.schoolName?.trim()) return; // require school name at least

    // final save (ensure from/to are up to date)
    setData((prev) => {
      const arr = Array.isArray(prev.education) ? [...prev.education] : [];
      while (arr.length <= idx) arr.push({});

      const finalDegree = local.selectedDegree === 'Other (Enter a different degree)'
        ? (local.otherDegree ?? '')
        : (local.selectedDegree ?? '');

      const from = fmtYearRange(local.startYear, local.endYear, local.currentlyStudying);
      const to = local.currentlyStudying ? 'Present' : (local.endYear || '');

      arr[idx] = {
        ...(arr[idx] ?? {}),
        ...local,
        degree: finalDegree,
        selectedDegree: local.selectedDegree,
        otherDegree: local.otherDegree,
        from,
        to,
      } as any;
      return { ...prev, education: arr };
    });

    await saveNow?.();
    // go to summary/list for education
    router.push(`/build-resume/education/educ-data?index=${idx}`);
  }

  function handleBack() {
    router.push("/build-resume/experience/experiences-data");
  }

  const showOtherDegree = local.selectedDegree === 'Other (Enter a different degree)';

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
                <h1 className="md:text-3xl text-2xl font-semibold">Tell Us About Your Education</h1>
                <p className="text-gray-500 mt-1">Enter your education experience so far. We’ll show this on your resume.</p>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Row 1: School name | Field of study */}
                  <div>
                    <label className="text-xs font-semibold">School name *</label>
                    <input value={local.schoolName} onChange={(e) => update('schoolName', e.target.value)}
                      className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm" placeholder="School / University name" />
                  </div>

                  <div>
                    <label className="text-xs font-semibold">Field of study</label>
                    <input value={local.fieldOfStudy} onChange={(e) => update('fieldOfStudy', e.target.value)}
                      className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm" placeholder="Computer Science, Economics..." />
                  </div>

                  {/* Row 2: Degree select | Other-degree free text (always present, empty when not using Other) */}
                  <div>
                    <label className="text-xs font-semibold">Degree</label>
                    <select value={local.selectedDegree} onChange={(e) => update('selectedDegree', e.target.value)}
                      className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm">
                      {DEGREE_OPTIONS.map((d, i) => <option key={i} value={d}>{d || 'Select degree'}</option>)}
                    </select>
                  </div>

                  <div>
                    
                    {showOtherDegree ? (
                        <div>
                        <label className="text-xs font-semibold">Enter a different degree</label>
                      <input
                        value={local.otherDegree}
                        onChange={(e) => update('otherDegree', e.target.value)}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm"
                        placeholder="e.g. BEng in Mechanical Engineering"
                      />
                      </div>
                    ) : (
                      // completely empty space (no input shown)
                      <div className="mt-2 h-11" aria-hidden />
                    )}
                  </div>

                  {/* Row 3: Start year | End year (match input widths) */}
                  <div>
                    <label className="text-xs font-semibold">Start year</label>
                    <select value={local.startYear} onChange={(e) => update('startYear', e.target.value)}
                      className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm">
                      {YEARS.map((y, i) => <option key={`sy-${i}`} value={y}>{y || 'Year'}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold">End year</label>
                    <select value={local.endYear} onChange={(e) => update('endYear', e.target.value)} disabled={local.currentlyStudying}
                      className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm disabled:opacity-60">
                      {YEARS.map((y, i) => <option key={`ey-${i}`} value={y}>{y || 'Year'}</option>)}
                    </select>
                  </div>

                  <div className="md:col-span-2 flex items-center gap-3 mt-2">
                    <input id="currently" type="checkbox" checked={local.currentlyStudying} onChange={(e) => update('currentlyStudying', e.target.checked)} />
                    <label htmlFor="currently" className="text-xs text-gray-600">I am currently studying here</label>
                  </div>
                </div>

                <div className="mt-6 flex gap-3 justify-end">
                  <button onClick={() => setShowReview(true)} className="px-6 py-2 rounded-full border border-gray-200 text-sm">Review</button>
                  <button onClick={handleNext} className="px-6 py-2 rounded-full bg-darkPurple text-white">Next</button>
                </div>
              </section>

              <aside className="lg:col-span-4 hidden lg:block">
                <div className="sticky top-24">
                  <div className="mb-4 text-sm text-gray-600">
                    <div className="text-xs text-gray-500">Live preview</div>
                    <div className="text-sm font-medium">Updates as you type</div>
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
