'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft, FaPlus, FaSearch, FaCheck, FaTimes, FaEdit } from 'react-icons/fa';
import useResumeData from '@/src/hooks/useResumeData';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

const DUMMY_SUGGESTIONS = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript (ES6+)',
  'HTML & CSS',
  'Tailwind CSS',
  'Node.js',
  'Express',
  'GraphQL',
  'REST APIs',
  'Unit testing',
];

export default function SkillsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, setData, saveNow } = useResumeData();

  const idxParam = searchParams?.get?.('index') ?? '0';
  const idx = Number.isFinite(Number(idxParam)) ? Math.max(0, Number(idxParam)) : 0;

  const [skills, setSkills] = useState<string[]>([]);
  const [summaryText, setSummaryText] = useState<string>(''); // used as paragraph or textarea content
  const [isEditingSummary, setIsEditingSummary] = useState<boolean>(false);

  const [saved, setSaved] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const [query, setQuery] = useState('');
  const [selectedSuggestionIds, setSelectedSuggestionIds] = useState<Record<string, boolean>>({});

  const saveTimerRef = useRef<number | null>(null);
  const initializingRef = useRef(true);
  const summaryTypingTimer = useRef<number | null>(null);

  // textarea ref for handling Enter insertion & caret
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const s = (data && Array.isArray(data.skills) && data.skills.length > 0) ? data.skills : null;
    if (s) {
      setSkills(s.slice());
      setSummaryText(s.join(', '));
      const picked: Record<string, boolean> = {};
      s.forEach((sk) => (picked[sk] = true));
      setSelectedSuggestionIds(picked);
    } else {
      setSkills([]);
      setSummaryText('');
      setSelectedSuggestionIds({});
    }

    const t = window.setTimeout(() => {
      initializingRef.current = false;
    }, 0);

    return () => {
      clearTimeout(t);
      if (summaryTypingTimer.current) clearTimeout(summaryTypingTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idxParam, data]);

  const suggestionPool = useMemo(() => DUMMY_SUGGESTIONS.slice(), []);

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

  function persistSkills(nextSkills: string[]) {
    setData((prev) => {
      const copy = { ...prev };
      copy.skills = (nextSkills || []).map((s) => s.trim()).filter(Boolean);
      return copy;
    });
    if (!isEditingSummary) {
      setSummaryText((nextSkills || []).join(', '));
    }
    scheduleSave();
  }

  function handleToggleSuggestion(suggestion: string) {
    const id = suggestion;
    setSkills((prev) => {
      const found = prev.find((p) => p.trim().toLowerCase() === suggestion.trim().toLowerCase());
      if (found) {
        const next = prev.filter((p) => p.trim().toLowerCase() !== suggestion.trim().toLowerCase());
        persistSkills(next);
        setSelectedSuggestionIds((s) => {
          const copy = { ...s };
          delete copy[id];
          return copy;
        });
        return next;
      } else {
        const next = [...prev, suggestion];
        persistSkills(next);
        setSelectedSuggestionIds((s) => ({ ...s, [id]: true }));
        return next;
      }
    });
  }

  function handleAddSkill(text = '') {
    const trimmed = String(text || '').trim();
    if (!trimmed) return;
    setSkills((prev) => {
      const lower = prev.map((p) => p.toLowerCase());
      if (lower.includes(trimmed.toLowerCase())) return prev;
      const next = [...prev, trimmed];
      persistSkills(next);
      return next;
    });
  }

  function handleRemoveSkill(idxS: number) {
    setSkills((prev) => {
      const next = [...prev];
      const removed = next.splice(idxS, 1)[0];
      setSelectedSuggestionIds((s) => {
        const copy = { ...s };
        if (removed) delete copy[removed];
        return copy;
      });
      persistSkills(next);
      return next;
    });
  }

  // Helpers: build textarea content from skills using "• " prefix
  function buildTextareaFromSkills(list: string[]) {
    const filled = (list || []).map((s) => s?.trim()).filter(Boolean);
    if (filled.length === 0) return '';
    return filled.map((s) => `• ${s}`).join('\n');
  }

  // Parse textarea or pasted text into clean skill names
  function parseSummaryToSkills(text: string): string[] {
    const val = String(text || '').trim();
    if (!val) return [];
    let items: string[] = [];
    if (val.includes('\n')) {
      items = val.split('\n').map((s) => s.trim()).filter(Boolean);
    } else if (val.includes(',')) {
      items = val.split(',').map((s) => s.trim()).filter(Boolean);
    } else {
      items = [val];
    }

    const uniq: string[] = [];
    const seen = new Set<string>();
    items.forEach((it) => {
      // remove bullet markers (•, -, • with spaces), remove trailing punctuation
      let v = it.replace(/^[\-\u2022•\s]+/, '').replace(/[.!?]$/, '').trim();
      if (!v) return;
      const key = v.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        uniq.push(v);
      }
    });
    return uniq;
  }

  function applySummaryToSkills() {
    const newSkills = parseSummaryToSkills(summaryText);
    setSkills(newSkills);
    persistSkills(newSkills);
    setIsEditingSummary(false);
    const picked: Record<string, boolean> = {};
    newSkills.forEach((sk) => (picked[sk] = true));
    setSelectedSuggestionIds(picked);
  }

  async function handleSummaryBlur() {
    applySummaryToSkills();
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

  // open editor: show "• " prefixed lines and focus caret at end
  function openEditor() {
    setSummaryText(buildTextareaFromSkills(skills));
    setIsEditingSummary(true);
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
      // keep editing mode until blur
    }, 800);
  }

  // When user presses Enter inside textarea, insert "\n• " and keep caret after it
  function handleTextareaKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter') {
      const t = textareaRef.current;
      if (!t) return;
      const start = t.selectionStart ?? 0;
      const end = t.selectionEnd ?? 0;
      const prefix = '\n• ';
      const before = t.value.slice(0, start);
      const after = t.value.slice(end);
      const newVal = before + prefix + after;
      e.preventDefault();
      setSummaryText(newVal);
      setTimeout(() => {
        if (textareaRef.current) {
          const pos = start + prefix.length;
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = pos;
        }
      }, 0);
    }
  }

  async function handleSaveAndNext() {
    const nextSkills = skills.map((s) => s.trim()).filter(Boolean);
    setData((prev) => ({ ...prev, skills: nextSkills }));

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    await saveNow?.();

    // ---------- START: section-complete tick logic ----------
    try {
      const raw = localStorage.getItem('resume:completed-sections');
      const arr: string[] = raw ? JSON.parse(raw) : [];
      if (!arr.includes('skills')) {
        arr.push('skills');
        localStorage.setItem('resume:completed-sections', JSON.stringify(arr));
      }
      localStorage.setItem('resume:section:skills', 'done');
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event('resume:updated'));
    window.dispatchEvent(new Event('resume:section-updated'));
    // ---------- END: section-complete tick logic ----------

    router.push('/build-resume/summary');
  }

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      if (summaryTypingTimer.current) window.clearTimeout(summaryTypingTimer.current);
    };
  }, []);

  const liveParsed = useMemo(() => parseSummaryToSkills(summaryText), [summaryText]);

  const previewSkills = useMemo(() => {
    if (isEditingSummary && liveParsed.length > 0) return liveParsed;
    if (skills && skills.length > 0) return skills;
    if (liveParsed.length === 1 && skills.length === 0) return liveParsed;
    return [] as string[];
  }, [summaryText, skills, isEditingSummary, liveParsed]);

  return (
    <div className="min-h-screen flex">
      <main className="flex-1">
        <div className="max-w-7xl mx-auto">
            <div className="flex items-center">
              <button onClick={() => router.push('/build-resume/education/educ-data')} className="inline-flex items-center gap-2 text-sm text-darkPurple underline focus:outline-none">
                <FaArrowLeft /> Go Back
              </button>
            </div>

          <div className='md:mt-4 mt-2'>
            <h1 className="text-2xl md:text-3xl font-semibold">Tell Us About Your Skills</h1>
          <p className="text-gray-500 mb-6 md:max-w-4xl">Add the technologies, tools, and abilities you want recruiters to see. Use suggestions or type your own. You can paste a comma- or newline-separated list.</p>
          </div>

          {/* Responsive grid: on mobile summary first, on desktop side-by-side */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

            {/* Summary (on mobile show first) */}
            <div className="md:col-span-2 order-1 md:order-2">
              <div className="bg-white rounded-lg shadow-sm p-4 border">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="text-sm font-medium text-gray-700">Skills summary</div>
                    <div className="text-xs text-gray-400">Quickly paste or type your core skills.</div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (isEditingSummary) {
                          // cancel editing
                          setIsEditingSummary(false);
                          setSummaryText(skills.join(', '));
                        } else {
                          // open editor with bullet lines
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

                {isEditingSummary ? (
                  <div>
                    <textarea
                      ref={textareaRef}
                      value={summaryText}
                      onChange={handleSummaryTextChange}
                      onBlur={handleSummaryBlur}
                      onKeyDown={handleTextareaKeyDown}
                      rows={6}
                      className="w-full p-3 border rounded-lg bg-gray-50 text-sm md:text-base lg:text-lg resize-none focus:ring-2 focus:ring-indigo-100 min-h-[140px]"
                      placeholder="Type each skill on a new line. Press Enter to start a new line that begins with '• '."
                      aria-label="Skills summary editor"
                      autoFocus
                    />

                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-sm text-gray-500">{skills.length} skills added</div>
                      <div className="flex items-center gap-2">
                        <button onClick={applySummaryToSkills} className="px-4 py-2 rounded-full bg-darkPurple text-white inline-flex items-center gap-2"><FaCheck /> Apply</button>
                        <button onClick={() => { setIsEditingSummary(false); setSummaryText(skills.join(', ')); }} className="px-4 py-2 rounded-full border">Cancel</button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className="min-h-40 p-4 rounded-lg bg-gray-50 border cursor-text"
                    onClick={() => openEditor()}
                  >
                    {previewSkills.length > 0 ? (
                      <div>
                        <ul className="list-disc pl-6 space-y-2 marker:text-gray-700">
                          {previewSkills.map((b, i) => (
                            <li key={`preview-s-${i}`} className="wrap-break-word">{b}</li>
                          ))}
                        </ul>

                        {/* Chips row for quick removals */}
                        <div className="mt-4 flex flex-wrap gap-2">
                          {skills.map((s, i) => (
                            <button
                              key={`chip-${i}`}
                              onClick={(ev) => { ev.stopPropagation(); handleRemoveSkill(i); }}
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
                      <p className="whitespace-pre-line text-gray-700">{summaryText || 'Click here to type skills, or add them from suggestions.'}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Suggestions */}
            <div className="md:col-span-2 order-2 md:order-1">
              <div className="bg-white rounded-lg shadow-sm p-4 border h-full flex flex-col">
                <div className="flex flex-col mb-3">
                  <div className="text-lg font-medium text-gray-700 mb-2">Search by job title for pre-written examples</div>
                  <div className="w-full">
                    <div className="relative">
                      <input
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search suggestions"
                        className="pl-9 pr-3 py-2 rounded-full border border-gray-200 text-sm w-full"
                        aria-label="Search suggestions"
                      />
                      <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
                    </div>
                  </div>
                </div>

                <div className="flex-1 min-h-0 overflow-y-auto pr-1" style={{ maxHeight: 400 }}>
                  {filteredSuggestions.length === 0 && (
                    <div className="text-sm text-gray-500">No suggestions found.</div>
                  )}

                  <div className="space-y-3">
                    {filteredSuggestions.map((s, idxS) => {
                      const id = s;
                      const isSelected = !!selectedSuggestionIds[id] || skills.some((b) => b.trim().toLowerCase() === s.trim().toLowerCase());
                      return (
                        <div
                          key={`suggestion-${idxS}`}
                          className={`flex items-start gap-3 p-3 rounded-lg transition-shadow duration-150 ${isSelected ? 'border-2 border-indigo-100 bg-indigo-50 shadow-sm' : 'border border-gray-100 hover:shadow-md'}`}
                        >
                          <div className="flex-1 text-sm text-gray-800 leading-snug">
                            <div className="font-medium">{s}</div>
                            <div className="text-xs text-gray-400">Popular skill</div>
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
            </div>

          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button onClick={() => setShowReview(true)} className="px-6 py-2 rounded-full border">Review</button>
            <button onClick={handleSaveAndNext} className="px-4 py-2 rounded-full bg-darkPurple text-white">Next: Summary</button>
          </div>

        </div>
      </main>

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
    </div>
  );
}
