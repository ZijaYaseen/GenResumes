'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FaArrowLeft, FaSearch, FaEdit, FaCheck, FaPlus, FaClipboardList } from 'react-icons/fa';
import useResumeData from '@/src/hooks/useResumeData';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

// Profile summary page (with dummy AI summaries included). The UI and logic
// match the Skills page: single-selection behavior (selecting a summary
// replaces the previous one). Later you can replace DUMMY_PROFILE_SUMMARIES
// by wiring your AI or storing real results in data.profileSummaries.

const DUMMY_PROFILE_SUMMARIES = [
  'Senior Frontend Engineer with 6+ years of experience building scalable React applications. Skilled in TypeScript, performance optimization, and accessible UI design. Passionate about mentoring and building developer-friendly tooling.',
  'Product-focused Software Engineer specializing in modern web apps using Next.js and React. Proven track record of shipping features that increase user engagement and retention.',
  'Full-stack developer experienced in building end-to-end features, from API design to polished UI. Comfortable with Node.js, serverless, and DevOps practices to ensure reliable deployments.',
  'Engineer with a strong background in data-driven development and A/B testing. Experienced in improving conversion and optimizing user flows through instrumentation and analysis.',
];

export default function ProfileSummaryPageFromAI() {
  const router = useRouter();
  const { data, setData, saveNow } = useResumeData();

  // local states
  const [summaryText, setSummaryText] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [saved, setSaved] = useState(false);
  const [showReview, setShowReview] = useState(false);

  // suggestions & search
  // prefer real data.profileSummaries when provided, otherwise fall back to dummy data
  const suggestionsFromData = (DUMMY_PROFILE_SUMMARIES && DUMMY_PROFILE_SUMMARIES.length > 0)
    ? DUMMY_PROFILE_SUMMARIES.slice()
    : DUMMY_PROFILE_SUMMARIES.slice();

  const [query, setQuery] = useState('');
  const [selectedSuggestionIds, setSelectedSuggestionIds] = useState<Record<string, boolean>>({});

  // timers & refs
  const saveTimerRef = useRef<number | null>(null);
  const initializingRef = useRef(true);
  const typingTimerRef = useRef<number | null>(null);

  // initialize from saved data
  useEffect(() => {
    // summary saved in data.summary
    const existing = String(data?.summary ?? '').trim();
    setSummaryText(existing);

    // if saved summary matches one of suggestions, mark it selected
    const picked: Record<string, boolean> = {};
    if (existing) {
      suggestionsFromData.forEach((s) => {
        if (s.trim().toLowerCase() === existing.toLowerCase()) picked[s] = true;
      });
    }
    setSelectedSuggestionIds(picked);

    const t = window.setTimeout(() => {
      initializingRef.current = false;
    }, 0);

    return () => {
      clearTimeout(t);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.summary, JSON.stringify(suggestionsFromData)]);

  const suggestionPool = useMemo(() => suggestionsFromData.slice(), [suggestionsFromData]);

  const filteredSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return suggestionPool;
    return suggestionPool.filter((s) => s.toLowerCase().includes(q));
  }, [query, suggestionPool]);

  function scheduleSave() {
    setSaved(false);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(async () => {
      if (initializingRef.current) return;
      try {
        await saveNow?.();
        setSaved(true);
      } catch {
        setSaved(false);
      }
    }, 900);
  }

  function persistSummary(next: string) {
    setData((prev) => ({ ...(prev || {}), summary: String(next || '').trim() }));
    setSummaryText(String(next || ''));
    scheduleSave();
  }

  // When user clicks a suggestion: make it the single selection, replace summary
  function handleSelectSuggestion(suggestion: string) {
    const id = suggestion;
    const isAlready = !!selectedSuggestionIds[id];
    if (isAlready) {
      // deselect -> clear summary and allow typing
      setSelectedSuggestionIds({});
      persistSummary('');
      setIsEditing(true);
      return;
    }

    // Select clicked suggestion only
    setSelectedSuggestionIds({ [id]: true });
    persistSummary(suggestion);
    setIsEditing(false);
  }

  // Editing handlers
  function handleSummaryChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const v = e.target.value;
    setSummaryText(v);
    setIsEditing(true);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      // keep editing until blur
    }, 800);
  }

  function applyEditedSummary() {
    const next = String(summaryText || '').trim();
    persistSummary(next);
    // if edited text matches a suggestion, mark it selected; otherwise clear selection
    const picked: Record<string, boolean> = {};
    suggestionPool.forEach((s) => {
      if (s.trim().toLowerCase() === next.toLowerCase() && next) picked[s] = true;
    });
    setSelectedSuggestionIds(picked);
    setIsEditing(false);
  }

  async function handleSummaryBlur() {
    applyEditedSummary();

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    try {
      await saveNow?.();
      setSaved(true);
    } catch {
      setSaved(false);
      scheduleSave();
    }
  }

  async function handleSaveAndNext() {
    persistSummary(summaryText);
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    await saveNow?.();

    // ---------- START: section-complete tick logic ----------
    try {
      const raw = localStorage.getItem('resume:completed-sections');
      const arr: string[] = raw ? JSON.parse(raw) : [];
      if (!arr.includes('summary')) {
        arr.push('summary');
        localStorage.setItem('resume:completed-sections', JSON.stringify(arr));
      }
      localStorage.setItem('resume:section:summary', 'done');
    } catch {
      // ignore localStorage errors
    }

    window.dispatchEvent(new Event('resume:updated'));
    window.dispatchEvent(new Event('resume:section-updated'));
    // ---------- END: section-complete tick logic ----------

    router.push('/build-resume/language');
  }

  // derived preview: if editing show live text, otherwise show saved summary or hint
  const previewSummary = useMemo(() => {
    if (isEditing) return summaryText ? summaryText : '';
    if (summaryText) return summaryText;
    return '';
  }, [summaryText, isEditing]);

  // cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen flex">
      <main className="flex-1">
        <div className="max-w-7xl mx-auto">

            <div className="flex items-center">
              <button onClick={() => router.push("/build-resume/skills")} className="inline-flex items-center gap-2 text-sm text-darkPurple underline focus:outline-none">
                <FaArrowLeft /> Go Back
              </button>
            </div>
      

          <div className='md:mt-4 mt-2'>
            <h1 className="text-2xl md:text-3xl font-semibold">Profile summary</h1>
          <p className="text-gray-500 mb-6 md:max-w-4xl mt-1">
            Pick one of the AI-generated summaries or write your own. Selecting another suggestion will replace the current summary.</p>
          </div>
          

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
            {/* Summary editor/preview (desktop: right) */}
            <div className="md:col-span-2 order-1 md:order-2">
              <div className="bg-white rounded-lg shadow-sm p-4 border">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Your profile summary</div>
                    <div className="text-xs text-gray-400">This will appear at the top of your resume.</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setIsEditing((s) => !s); }}
                      className="inline-flex items-center gap-2 px-3 py-1 rounded-full border hover:bg-gray-100 text-sm"
                    >
                      <FaEdit /> {isEditing ? 'Editing' : 'Edit'}
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div>
                    <textarea
                      value={summaryText}
                      onChange={handleSummaryChange}
                      onBlur={handleSummaryBlur}
                      rows={6}
                      className="w-full p-3 border rounded-lg bg-gray-50 text-sm md:text-base resize-vertical focus:ring-2 focus:ring-indigo-100 min-h-[140px]"
                      placeholder="Type or paste a summary — you can also pick one from suggestions."
                      aria-label="Profile summary editor"
                      autoFocus
                    />

                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-sm text-gray-500">{summaryText ? `${summaryText.length} characters` : 'No text yet'}</div>
                      <div className="flex items-center gap-2">
                        <button onClick={applyEditedSummary} className="px-4 py-2 rounded-full bg-darkPurple text-white inline-flex items-center gap-2">Apply</button>
                        <button onClick={() => { setIsEditing(false); setSummaryText(String(data?.summary ?? '')); }} className="px-4 py-2 rounded-full border">Cancel</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className="min-h-[140px] p-4 rounded-lg bg-gray-50 border cursor-text"
                    onClick={() => setIsEditing(true)}
                  >
                    {previewSummary ? (
                      <p className="text-sm text-gray-800 leading-relaxed">{previewSummary}</p>
                    ) : (
                      <p className="text-sm text-gray-700">Click to add a profile summary or choose one from the suggestions on the left.</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Suggestions (desktop: left) */}
            <div className="md:col-span-2 order-2 md:order-1">
              <div className="bg-white rounded-lg shadow-sm p-4 border flex flex-col min-h-0">
                <div className="mb-3">
                  <div className="text-sm font-medium text-gray-700">AI-generated summaries</div>
                  <div className="text-xs text-gray-400">Select one to make it your profile summary. Only one can be selected at a time.</div>
                </div>

                <div className="relative mb-3">
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search summaries"
                    className="pl-9 pr-3 py-2 rounded-full border border-gray-200 text-sm w-full"
                    aria-label="Search summaries"
                  />
                  <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pr-1" style={{ maxHeight: 320 }}>
                  {filteredSuggestions.length === 0 && (
                    <div className="text-sm text-gray-500">No AI summaries available.</div>
                  )}

                  <div className="space-y-3">
                    {filteredSuggestions.map((s, i) => {
                      const id = s;
                      const isSelected = !!selectedSuggestionIds[id] || (String(data?.summary ?? '').trim().toLowerCase() === s.trim().toLowerCase());
                      return (
                        <div
                          key={`sum-${i}`}
                          className={`w-full grid items-start gap-3 p-3 rounded-lg transition-shadow duration-150 ${isSelected ? 'border-2 border-indigo-100 bg-indigo-50 shadow-sm' : 'border border-gray-100 hover:shadow-md'}`}
                        >
                          <div className="flex flex-col items-end gap-2">
                            <button
                              onClick={() => handleSelectSuggestion(s)}
                              aria-pressed={isSelected}
                              className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${isSelected ? 'bg-indigo-600 text-white' : 'border border-gray-200 bg-white'}`}
                            >
                              {isSelected ? <><FaCheck /> Selected</> : <><FaPlus /> Select</>}
                            </button>
                          </div>

                          <div className="flex-1 text-sm text-gray-800 leading-snug">
                            <div className="font-medium wrap-break-word">{s}</div>
                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 text-xs text-gray-400">Tip: you can edit a selected summary by clicking Edit on the right.</div>
              </div>
            </div>
            
          </div>

          <div className="mt-4 flex items-center justify-end gap-3">
            <button onClick={() => setShowReview(true)} className="px-4 py-2 rounded-full border inline-flex items-center gap-2"> Review</button>
            <button onClick={handleSaveAndNext} className="px-4 py-2 rounded-full bg-darkPurple text-white">Next: Language</button>
          </div>

          {/* Review modal */}
          {showReview && (
            <div className="fixed inset-0 z-50 flex items-start justify-center">
              <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowReview(false)} aria-hidden />
              <div className="relative z-10 w-full max-w-3xl mx-4 mt-20 bg-white rounded-lg shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="text-lg font-medium">Resume review</h3>
                  <button onClick={() => setShowReview(false)} aria-label="Close review" className="px-3 py-1 rounded-md border">Close</button>
                </div>

                <div className="p-4" style={{ maxHeight: '75vh', overflow: 'auto' }}>
                  <ResumePreviewPanel />
                </div>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
