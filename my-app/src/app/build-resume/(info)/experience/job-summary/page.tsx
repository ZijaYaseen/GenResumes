'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft, FaPlus, FaCheck, FaSearch, FaEdit, FaTimes } from 'react-icons/fa';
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

function generateSuggestions(exp: any) {
  const suggestions = [
    `Improved page load time by 35% through optimizing images and lazy-loading assets.`,
    `Built a reusable component library used across multiple apps that reduced duplicate work.`,
    `Led a cross-functional team of 4 to deliver a key feature that increased engagement.`,
    `Designed and executed experiments that improved conversion.`,
  ];

  return { suggestions };
}

export default function DetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, setData, saveNow } = useResumeData();

  const idxParam = searchParams?.get?.('index') ?? '0';
  const idx = Number.isFinite(Number(idxParam)) ? Math.max(0, Number(idxParam)) : 0;

  const exp = (data?.experience && data.experience[idx]) ?? null;

  // single source of truth for bullets
  const [bullets, setBullets] = useState<string[]>([]);
  // summary textarea shown to the user (starts empty unless saved bullets exist)
  const [summaryText, setSummaryText] = useState<string>('');
  const [isEditingSummary, setIsEditingSummary] = useState<boolean>(false);

  const [saved, setSaved] = useState(false);
  const [showReview, setShowReview] = useState(false);

  // suggestions UI
  const [query, setQuery] = useState('');
  const [selectedSuggestionIds, setSelectedSuggestionIds] = useState<Record<string, boolean>>({});

  // timers
  const saveTimerRef = useRef<number | null>(null);
  const initializingRef = useRef(true);
  const summaryTypingTimer = useRef<number | null>(null);

  // textarea ref to handle Enter insertion & caret
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // NO dummy bullets prefilled: start empty
  const DUMMY_BULLETS: string[] = [];

  const suggestionsObj = useMemo(() => generateSuggestions(exp), [exp]);

  function buildSummaryFromBullets(bulletsList: string[]) {
    const filled = (bulletsList || []).map((b) => b?.trim()).filter(Boolean);
    if (filled.length === 0) return '';
    const sentences = filled.map((b) => (/[.!?]$/.test(b) ? b : `${b}.`));
    return sentences.join(' ');
  }

  // Build textarea content using dot "• " prefix per line
  function buildTextareaFromBullets(bulletsList: string[]) {
    const filled = (bulletsList || []).map((b) => b?.trim()).filter(Boolean);
    if (filled.length === 0) return '';
    return filled.map((b) => `• ${b}`).join('\n');
  }

  // initialize from saved data only — otherwise keep empty
  useEffect(() => {
    const e = (data?.experience && data.experience[idx]) ?? null;
    if (e?.bullets && Array.isArray(e.bullets) && e.bullets.length > 0) {
      setBullets(e.bullets.slice());
      setSummaryText(buildSummaryFromBullets(e.bullets));
    } else if (DUMMY_BULLETS.length > 0) {
      setBullets(DUMMY_BULLETS.slice());
      setSummaryText(buildSummaryFromBullets(DUMMY_BULLETS));
      setData((prev) => {
        const arr = Array.isArray(prev.experience) ? [...prev.experience] : [];
        while (arr.length <= idx) arr.push({});
        const base = arr[idx] ?? {};
        arr[idx] = { ...base, bullets: DUMMY_BULLETS.map((b) => b.trim()).filter(Boolean) };
        return { ...prev, experience: arr };
      });
    } else {
      setBullets([]);
      setSummaryText('');
    }

    const t = window.setTimeout(() => {
      initializingRef.current = false;
    }, 0);

    return () => {
      clearTimeout(t);
      if (summaryTypingTimer.current) {
        clearTimeout(summaryTypingTimer.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exp, idxParam]);

  const suggestionPool = useMemo(() => suggestionsObj.suggestions || [], [suggestionsObj]);

  const filteredSuggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return suggestionPool;
    return suggestionPool.filter((s) => s.toLowerCase().includes(q));
  }, [query, suggestionPool]);

  function handleBack() {
    router.push('/build-resume/experience/job?index=' + idx);
  }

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

  // persist only bullets into experience[idx]
  function persistBullets(nextBullets: string[]) {
    setData((prev) => {
      const arr = Array.isArray(prev.experience) ? [...prev.experience] : [];
      while (arr.length <= idx) arr.push({});
      const base = arr[idx] ?? {};
      const trimmed = nextBullets.map((b) => b.trim()).filter(Boolean);
      arr[idx] = { ...base, bullets: trimmed };
      return { ...prev, experience: arr };
    });

    // update non-editing summary text when user is NOT actively editing
    if (!isEditingSummary) {
      setSummaryText(buildSummaryFromBullets(nextBullets));
    }

    scheduleSave();
  }

  function handleBulletChange(idxB: number, value: string) {
    setBullets((prev) => {
      const next = [...prev];
      next[idxB] = value;
      persistBullets(next);
      return next;
    });
  }

  function handleAddBullet(afterIndex?: number, text = '') {
    setBullets((prev) => {
      const next = [...prev];
      const insertAt = typeof afterIndex === 'number' ? afterIndex + 1 : next.length;
      next.splice(insertAt, 0, text);
      persistBullets(next);
      return next;
    });
  }

  function handleRemoveBullet(idxB: number) {
    setBullets((prev) => {
      const next = [...prev];
      const removed = next.splice(idxB, 1)[0];
      setSelectedSuggestionIds((s) => {
        const copy = { ...s };
        Object.keys(copy).forEach((k) => {
          if (k.trim() === (removed ?? '').trim()) delete copy[k];
        });
        return copy;
      });
      persistBullets(next);
      return next;
    });
  }

  function handleToggleSuggestion(suggestion: string) {
    const id = suggestion;
    setBullets((prev) => {
      const found = prev.find((b) => b.trim() === suggestion.trim());
      if (found) {
        const next = prev.filter((b) => b.trim() !== suggestion.trim());
        persistBullets(next);
        setSelectedSuggestionIds((s) => {
          const copy = { ...s };
          delete copy[id];
          return copy;
        });
        return next;
      } else {
        const next = [...prev, suggestion];
        persistBullets(next);
        setSelectedSuggestionIds((s) => ({ ...s, [id]: true }));
        return next;
      }
    });
  }

  // Parse textarea (which may have "• " prefixes or "- " or simple sentences) into clean bullets
  function parseSummaryToBullets(text: string): string[] {
    if (!text) return [];
    // split into lines if newlines exist, otherwise try sentences
    let items: string[] = [];
    if (text.includes('\n')) {
      items = text.split('\n').map((s) => s.trim()).filter(Boolean);
    } else {
      const sentences = text.match(/[^.!?]+[.!?]?/g)?.map((s) => s.trim()).filter(Boolean) ?? [];
      if (sentences.length > 1) items = sentences.map((s) => s.trim());
      else if (text.trim()) items = [text.trim()];
    }

    // clean bullet markers (•, -, • with spaces), remove trailing punctuation
    const cleaned: string[] = [];
    const seen = new Set<string>();
    items.forEach((it) => {
      let v = it.replace(/^[\-\u2022•\s]+/, ''); // remove leading -, •, bullet char and spaces
      v = v.replace(/[.!?]$/, '').trim(); // remove trailing punctuation
      if (v) {
        const key = v.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          cleaned.push(v);
        }
      }
    });

    return cleaned;
  }

  // SUMMARY editing: open editor with dot-prefixed lines
  function openEditor() {
    setSummaryText(buildTextareaFromBullets(bullets));
    setIsEditingSummary(true);
    // focus will be handled by autoFocus; put caret at end after render
    setTimeout(() => {
      const t = textareaRef.current;
      if (t) {
        t.focus();
        t.selectionStart = t.selectionEnd = t.value.length;
      }
    }, 0);
  }

  function handleSummaryTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setSummaryText(val);

    setIsEditingSummary(true);
    if (summaryTypingTimer.current) window.clearTimeout(summaryTypingTimer.current);
    summaryTypingTimer.current = window.setTimeout(() => {
      /* keep editing */
    }, 800);
  }

  // When user presses Enter inside textarea, insert newline + "• " and keep caret after it
  function handleTextareaKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter') {
      const t = textareaRef.current;
      if (!t) return;
      const start = t.selectionStart ?? 0;
      const end = t.selectionEnd ?? 0;
      // Insert newline + bullet prefix
      const prefix = '\n• ';
      const before = t.value.slice(0, start);
      const after = t.value.slice(end);
      const newVal = before + prefix + after;
      // update state and set caret after inserted prefix
      setSummaryText(newVal);
      // Prevent default add newline (we handled)
      e.preventDefault();
      // Using setTimeout to let React update DOM then set caret
      setTimeout(() => {
        if (textareaRef.current) {
          const pos = start + prefix.length;
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = pos;
        }
      }, 0);
    }
  }

  function applySummaryToBullets() {
    const newBullets = parseSummaryToBullets(summaryText);
    setBullets(newBullets);
    persistBullets(newBullets);
    setIsEditingSummary(false);
    setSummaryText(buildSummaryFromBullets(newBullets));
  }

  function handleSummaryBlur() {
    // apply when user leaves the textarea
    applySummaryToBullets();
  }

  async function handleSaveAndNext() {
    const nextBullets = bullets.map((b) => b.trim()).filter(Boolean);
    setData((prev) => {
      const arr = Array.isArray(prev.experience) ? [...prev.experience] : [];
      while (arr.length <= idx) arr.push({});
      const base = arr[idx] ?? {};
      arr[idx] = { ...base, bullets: nextBullets };
      return { ...prev, experience: arr };
    });

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    await saveNow?.();
    router.push('/build-resume/experience/experiences-data');
  }

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (summaryTypingTimer.current) window.clearTimeout(summaryTypingTimer.current);
    };
  }, []);

  // preview bullets: prefer explicit bullets state, otherwise try parse from summaryText
  const previewBullets = useMemo(() => {
    if (bullets && bullets.length > 0) return bullets;
    const parsed = parseSummaryToBullets(summaryText);
    if (parsed.length > 0) return parsed;
    return [] as string[];
  }, [summaryText, bullets]);

  return (
    <>
      <div className="min-h-screen flex">
        <main className="flex-1">
          <div className="max-w-7xl mx-auto">
     
              <div className="flex items-center">
                <button onClick={handleBack} className="inline-flex items-center gap-2 text-sm text-darkPurple underline focus:outline-none">
                  <FaArrowLeft /> Go Back
                </button>
              </div>
  
            
            <div>
              <h1 className="md:mt-4 mt-2 text-2xl md:text-3xl font-semibold">Tell us about what you Worked on and what you Achieved.</h1>
            <p className="text-gray-500 mb-6 md:max-w-3xl w-full mt-1">
              Focus on results, key contributions, and any measurable impact you made. Include results, projects, or improvements you led.
            </p>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <section className="lg:col-span-8">
                <div className="grid grid-cols-1 md:grid-cols-2  gap-6">
                  <div>
                    <div className="flex flex-col gap-2 mb-6">
                      <div className="text-sm font-medium text-gray-700">Suggested job description</div>
                      <div className="flex items-center gap-2">
                        <div className="relative w-full">
                          <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search suggestions"
                            className="pl-9 pr-3 py-2 rounded-full border border-gray-200 text-sm w-full focus:ring-2 focus:ring-indigo-200"
                            aria-label="Search suggestions"
                          />
                          <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                        </div>
                      </div>
                    </div>

                    <div className="border rounded-lg bg-white p-3 shadow-sm h-[360px] overflow-auto">
                      {filteredSuggestions.length === 0 && (
                        <div className="text-sm text-gray-500">No suggestions found.</div>
                      )}

                      <div className="space-y-3">
                        {filteredSuggestions.map((s, idxS) => {
                          const id = s;
                          const isSelected = !!selectedSuggestionIds[id] || bullets.some((b) => b.trim() === s.trim());
                          return (
                            <div
                              key={`suggestion-${idxS}`}
                              className={`flex items-start gap-3 p-3 rounded-lg transition-shadow duration-150 ${isSelected ? 'border-2 border-indigo-100 bg-indigo-50 shadow' : 'border border-gray-100 hover:shadow-md'}`}
                            >
                              <div className="flex-1 text-sm text-gray-800 leading-snug">
                                <div className="font-medium">{s}</div>
                              </div>

                              <div className="flex flex-col items-end gap-2">
                                <button
                                  onClick={() => handleToggleSuggestion(s)}
                                  aria-pressed={isSelected}
                                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${isSelected ? 'bg-indigo-600 text-white' : 'border border-gray-200 bg-white'}`}
                                >
                                  {isSelected ? <><FaCheck /> Selected</> : <><FaPlus /> Add</>}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="">
                      <div className="flex items-center justify-between">
                        <div className='border w-full p-3 rounded-sm bg-white'>
                          <div className="text-xs text-gray-600">Role</div>
                          <div className="font-medium">{exp?.title ?? '—'}{exp?.remote ? ' (Remote)' : ''}</div>
                          <div className="text-xs text-gray-500">{formatRange(exp)}</div>
                        </div>
                      </div>

                      <div className="mt-4 border p-4 rounded-md">
                        <div className="flex  justify-between">
                          <div className="text-base font-medium text-gray-700">Summary (will appear on resume)</div>
                        

                        <div className="flex items-start justify-between mb-3">
                              <div className="flex-1" />
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => {
                                    if (isEditingSummary) {
                                      setIsEditingSummary(false);
                                      setSummaryText(buildSummaryFromBullets(bullets));
                                    } else {
                                      openEditor();
                                    }
                                  }}
                                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full border hover:bg-gray-100 text-sm"
                                  aria-pressed={isEditingSummary}
                                >
                                  <FaEdit /> {isEditingSummary ? 'Editing' : 'Edit'}
                                </button>
                              </div>
                            </div>
                            </div>

                        {/* SUMMARY AREA - behavior updated to match Skills page: click-to-edit, edit button toggles, chips for quick remove */}
                        {isEditingSummary ? (
                          <div>
                            <textarea
                              ref={textareaRef}
                              value={summaryText}
                              onChange={handleSummaryTextChange}
                              onBlur={handleSummaryBlur}
                              onKeyDown={handleTextareaKeyDown}
                              rows={10}
                              className="w-full p-3 border rounded-sm bg-gray-50 text-sm md:text-base lg:text-lg resize-vertical focus:ring-2 focus:ring-indigo-100 min-h-[220px]"
                              placeholder="Each line will become a bullet. Type on a new line and press Enter — new line will start with '• '."
                              aria-label="Resume summary editor"
                              autoFocus
                            />

                            <div className="mt-3 flex items-center justify-between gap-3">
                              <div className="text-sm text-gray-500">{bullets.length} bullets</div>
                              <div className="flex gap-2">
                                <button onClick={applySummaryToBullets} className="px-4 py-2 rounded-full bg-darkPurple text-white inline-flex items-center gap-2"><FaCheck /> Apply</button>
                                <button onClick={() => { setIsEditingSummary(false); setSummaryText(buildSummaryFromBullets(bullets)); }} className="px-4 py-2 rounded-full border">Cancel</button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div>
                      

                            <div
                              className="min-h-[220px] p-4 border rounded-sm bg-white text-sm md:text-base lg:text-lg xl:text-xl leading-relaxed cursor-text"
                              onClick={() => openEditor()}
                            >
                              {previewBullets.length > 0 ? (
                                <div>
                                  <ul className="list-disc pl-6 space-y-2">
                                    {previewBullets.map((b, i) => (
                                      <li key={`preview-b-${i}`} className="wrap-break-word">{b}</li>
                                    ))}
                                  </ul>

                                  {/* Chips row for quick removals */}
                                  <div className="mt-4 flex flex-wrap gap-2">
                                    {bullets.map((s, i) => (
                                      <button
                                        key={`chip-${i}`}
                                        onClick={(ev) => { ev.stopPropagation(); handleRemoveBullet(i); }}
                                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm border bg-white shadow-sm"
                                        title={`Remove ${s}`}
                                      >
                                        <span className="truncate max-w-40">{s}</span>
                                        <FaTimes className="text-xs" />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              ) : (
                                <p className="whitespace-pre-line text-gray-700">{summaryText || 'Write a short summary here — click Edit to add bullets.'}</p>
                              )}
                            </div>

                          </div>
                        )}

                      </div>
                    </div>
                  </div>

                </div>
                <div className="mt-6 flex items-center justify-end gap-3">
                  <button onClick={() => setShowReview(true)} className="px-6 py-2 rounded-full border">Review</button>
                  <button onClick={handleSaveAndNext} className="px-8 py-2 rounded-full bg-darkPurple text-white">Next</button>
                </div>

              </section>
            </div>
          </div>
        </main>
      </div>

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
