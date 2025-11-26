'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FaArrowLeft, FaPlus, FaSearch, FaCheck, FaClipboardList } from 'react-icons/fa';
import useResumeData, { ResumeData as HookResumeData } from '@/src/hooks/useResumeData';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';

type LanguageItem = { name: string; level?: string };

const POPULAR_LANGS = [
  'English', 'Chinese', 'Hindi', 'Spanish', 'Urdu', 'Bengali', 'Russian', 'German'
];

const ALL_LANGS_POOL = [
  ...POPULAR_LANGS,
  'Polish', 'Ukrainian', 'Dutch', 'Romanian', 'Greek', 'Hungarian', 'Czech', 'Malay', 'Kannada', 'Gujarati',
  'Burmese', 'Hebrew', 'Thai', 'Punjabi', 'Yoruba', 'Amharic', 'Odia (Oriya)', 'Filipino (Tagalog)', 'Azerbaijani',
  'Bulgarian', 'Sinhala (Sinhalese)', 'Khmer (Cambodian)', 'Lao', 'Serbian', 'Nepali', 'Swedish', 'Finnish', 'Danish',
  'Norwegian', 'Slovak', 'Lithuanian', 'Latvian', 'Estonian', 'Icelandic'
];

const LEVELS = ['Native', 'Bilingual', 'Fluent', 'Professional', 'Conversational', 'Basic'];

export default function LanguagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data, setData, saveNow } = useResumeData();

  const idxParam = searchParams?.get?.('index') ?? '0';

  // persisted languages
  const [languages, setLanguages] = useState<LanguageItem[]>([]);

  // saved indicator and review modal
  const [saved, setSaved] = useState(false);
  const [showReview, setShowReview] = useState(false);

  // dynamic input rows — user must click "Add" on each row to persist
  type InputRow = {
    id: string;
    value: string;
    level?: string;
    query: string;
    showSuggestions: boolean;
    inputError?: string | null;
  };
  const [inputRows, setInputRows] = useState<InputRow[]>([
    { id: String(Date.now()), value: '', level: undefined, query: '', showSuggestions: false, inputError: null },
  ]);

  const suggestionPool = useMemo(() => ALL_LANGS_POOL.slice(), []);
  const topChips = POPULAR_LANGS.slice(0, 8);

  // refs for suggestion clicks
  const suggestionsRef = useRef<Record<string, HTMLUListElement | null>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // initialize persisted languages from hook data
  useEffect(() => {
    const raw = data?.languages ?? null;
    if (Array.isArray(raw) && raw.length > 0) {
      const normalized: LanguageItem[] = (raw as any[]).map((it) => {
        if (!it) return null as any;
        if (typeof it === 'string') return { name: String(it).trim() };
        return { name: String(it.name ?? '').trim(), level: it.level ?? undefined };
      }).filter(Boolean);
      setLanguages(normalized);
    } else {
      setLanguages([]);
    }
    // mark saved true on load (we're in sync with remote/local hook data)
    setSaved(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  function isValidPoolEntry(name?: string) {
    if (!name) return false;
    const trimmed = name.trim().toLowerCase();
    return suggestionPool.some((s) => s.toLowerCase() === trimmed);
  }

  async function persistLanguagesArray(next: LanguageItem[]) {
    // patch shared data and save
    setData((prev) => {
      const base = (prev ?? {}) as HookResumeData;
      const nextObj = { ...base, languages: next };
      return nextObj;
    });

    try {
      await saveNow?.();
      setSaved(true);
    } catch {
      // if save fails, mark as unsaved (UI can show that)
      setSaved(false);
    }

    // update local copy
    setLanguages(next);
    try { window.dispatchEvent(new Event('resume:data-updated')); } catch { }
  }

  // Add language immediately (called from Add buttons and popular chips)
  function addLanguageImmediate(name: string, level?: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    if (!isValidPoolEntry(trimmed)) {
      // find any open input row referencing this name and set error
      setInputRows((prev) =>
        prev.map((r) => (r.value.trim().toLowerCase() === trimmed.toLowerCase() ? { ...r, inputError: 'Please choose a language from the suggestions.' } : r))
      );
      return;
    }
    // avoid duplicate persisted names
    const exists = languages.some((l) => l.name.toLowerCase() === trimmed.toLowerCase());
    if (exists) return;

    const cleaned = [...languages, { name: trimmed, level }];
    persistLanguagesArray(cleaned);
  }

  // Remove persisted language immediately
  function removeLanguageImmediate(name: string) {
    const cleaned = languages.filter((l) => l.name.toLowerCase() !== name.toLowerCase());
    persistLanguagesArray(cleaned);
  }

  // Update level for persisted language (immediate save)
  function updateLevelImmediate(name: string, level?: string) {
    const next = languages.map((l) => (l.name === name ? { ...l, level } : l));
    persistLanguagesArray(next);
  }

  // Input row handlers
  function addNewInputRow() {
    setInputRows((prev) => [...prev, { id: String(Date.now()) + Math.random().toString(36).slice(2, 6), value: '', level: undefined, query: '', showSuggestions: false, inputError: null }]);
    // focus will happen on next render; user can click
  }

  function removeInputRow(id: string) {
    setInputRows((prev) => prev.filter((r) => r.id !== id));
  }

  function updateRowValue(id: string, v: string) {
    setInputRows((prev) => prev.map((r) => (r.id === id ? { ...r, value: v, query: v, inputError: null } : r)));
    // typing means unsaved local input (not persisted) — keep saved true as it refers to persisted data
  }
  function updateRowLevel(id: string, level?: string) {
    setInputRows((prev) => prev.map((r) => (r.id === id ? { ...r, level } : r)));
  }

  function openSuggestionsForRow(id: string) {
    setInputRows((prev) => prev.map((r) => (r.id === id ? { ...r, showSuggestions: true } : { ...r, showSuggestions: false })));
  }
  function closeAllSuggestions() {
    setInputRows((prev) => prev.map((r) => ({ ...r, showSuggestions: false })));
  }

  // handle pressing Add on a row — adds and persists immediately, then removes that row
  function handleAddFromRow(id: string) {
    const row = inputRows.find((r) => r.id === id);
    if (!row) return;

    const trimmed = row.value.trim();
    if (!trimmed) {
      setInputRows((prev) => prev.map((r) => (r.id === id ? { ...r, inputError: 'Please select a language.' } : r)));
      inputRefs.current[id]?.focus();
      return;
    }
    if (!isValidPoolEntry(trimmed)) {
      setInputRows((prev) => prev.map((r) => (r.id === id ? { ...r, inputError: 'Please choose a language from the suggestions.' } : r)));
      inputRefs.current[id]?.focus();
      return;
    }
    // add and persist
    addLanguageImmediate(trimmed, row.level);
    // remove the row after adding (user can click "Add new language" to create another)
    removeInputRow(id);
  }

  // suggestion click for a row
  function handleSuggestionClickForRow(id: string, s: string) {
    setInputRows((prev) => prev.map((r) => (r.id === id ? { ...r, value: s, query: s, inputError: null, showSuggestions: false } : r)));
    // focus the input again
    setTimeout(() => inputRefs.current[id]?.focus(), 0);
  }

  // popular chip handler (immediate add / toggle remove if exists)
  function togglePopular(lang: string) {
    const exists = languages.some((l) => l.name.toLowerCase() === lang.toLowerCase());
    if (exists) {
      // remove immediately
      removeLanguageImmediate(lang);
      return;
    }
    // add immediately (no level)
    addLanguageImmediate(lang, undefined);
  }

  // click outside suggestions to close them
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      // if click on any suggestion list or input, ignore; otherwise close all
      const isInsideAnySuggestion = Object.values(suggestionsRef.current).some((el) => el && el.contains(e.target as Node));
      const isInsideAnyInput = Object.values(inputRefs.current).some((el) => el && el.contains(e.target as Node));
      if (isInsideAnySuggestion || isInsideAnyInput) return;
      closeAllSuggestions();
    }
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  async function handleSaveAndNext() {
    // ensure latest persisted state is saved (persistLanguagesArray already calls saveNow on changes,
    // but calling saveNow here is harmless and provides a final sync before navigation)
    try {
      await saveNow?.();
      setSaved(true);
    } catch {
      setSaved(false);
    }

    // ---------- START: section-complete tick logic ----------
    try {
      const raw = localStorage.getItem('resume:completed-sections');
      const arr: string[] = raw ? JSON.parse(raw) : [];
      if (!arr.includes('language')) {
        arr.push('language');
        localStorage.setItem('resume:completed-sections', JSON.stringify(arr));
      }
      localStorage.setItem('resume:section:language', 'done');
    } catch {
      // ignore localStorage errors
    }

    window.dispatchEvent(new Event('resume:updated'));
    window.dispatchEvent(new Event('resume:section-updated'));
    // ---------- END: section-complete tick logic ----------

    router.push('/build-resume/final-resume');
  }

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
            <h1 className="text-2xl md:text-3xl font-semibold">Tell Us About The Languages You Speak.</h1>
          <p className="text-gray-500 mb-6 md:max-w-3xl mt-1">Choose languages from the list (typing filters suggestions). Level is optional. Clicking <strong>Add</strong> will save the language immediately to your resume.</p>
          </div>

          <div className='flex flex-col md:flex-row justify-between items-start'>
            {/* LEFT: form */}
            <div className="space-y-4 w-full md:w-[620px]">
              <div className="bg-white py-3 px-4 rounded-lg border shadow-sm">
                <div className="text-md font-medium text-gray-700 mb-2">Popular languages</div>
                <div className="grid md:grid-cols-4 grid-cols-3 gap-2 auto-rows-min items-start">
                  {topChips.map((c) => {
                    const isSelectedPersisted = languages.some((l) => l.name.toLowerCase() === c.toLowerCase());
                    const isActive = isSelectedPersisted;
                    return (
                      <button
                        key={c}
                        onClick={() => togglePopular(c)}
                        className={`h-9 px-2 md:text-sm text-xs rounded-full border inline-flex items-center justify-center ${isActive ? 'bg-darkPurple text-white border-darkPurple' : 'bg-white text-gray-700 border-gray-200'}`}
                        title={isActive ? `Remove ${c}` : `Add ${c}`}
                      >
                        <span className="truncate">{c}</span>
                        {isActive ? <FaCheck className="ml-2" /> : <FaPlus className="ml-2" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Persisted languages list (saved) — MOVED above inputs as requested */}
              {languages.length > 0 && (
                <div className="bg-white p-4 rounded-lg border shadow-sm">
                  <div className="text-md font-medium text-gray-700 mb-2">Saved languages</div>
                  <div className="space-y-2">
                    {languages.map((l, i) => {
                      const effectiveLevel = l.level ?? '';
                      return (
                        <div key={`${l.name}-${i}`} className="flex items-center justify-between gap-3 border rounded-md p-2">
                          <div className="flex items-center gap-3">
                            <div className="font-medium">{l.name}</div>

                            {/* inline level selector for persisted items (saves immediately) */}
                            <div className="relative">
                              <select
                                value={effectiveLevel}
                                onChange={(e) => updateLevelImmediate(l.name, e.target.value || undefined)}
                                className="text-xs border rounded px-2 py-1"
                              >
                                <option value=''>No level</option>
                                {LEVELS.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
                              </select>
                            </div>
                          </div>
                          <button onClick={() => removeLanguageImmediate(l.name)} className="text-xs px-2 py-1 border rounded text-red-400">Remove</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Dynamic input rows area (Add controls) */}
              <div className="bg-white p-4 rounded-lg border shadow-sm relative">
                <div className="space-y-3">
                  {inputRows.map((row) => (
                    <div key={row.id} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
                      <div className="md:col-span-2 relative">
                        <label className="text-sm font-medium text-gray-600">Add language</label>
                        <div className="relative mt-1">
                          <input
                            ref={(el) => { inputRefs.current[row.id] = el; }}
                            value={row.value}
                            onChange={(e) => updateRowValue(row.id, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') { e.preventDefault(); handleAddFromRow(row.id); }
                              if (e.key === 'ArrowDown') { e.preventDefault(); setInputRows((prev) => prev.map((r) => r.id === row.id ? { ...r, showSuggestions: true } : r)); }
                            }}
                            onFocus={() => openSuggestionsForRow(row.id)}
                            placeholder="Choose a language"
                            className="w-full rounded-md border px-3 py-2 text-sm"
                            aria-label="Language name"
                          />
                          <FaSearch className="absolute right-3 top-3 text-gray-400 pointer-events-none" />

                          {row.showSuggestions && suggestionPool.length > 0 && (
                            <ul
                              ref={(el) => { suggestionsRef.current[row.id] = el; }}
                              role="listbox"
                              className="absolute left-0 right-0 z-20 mt-1 max-h-48 overflow-auto border rounded-md bg-white shadow-lg text-sm"
                            >
                              {suggestionPool.filter((s) => s.toLowerCase().includes(row.query.trim().toLowerCase())).map((s) => (
                                <li key={s}>
                                  <button
                                    onClick={() => handleSuggestionClickForRow(row.id, s)}
                                    className="w-full text-left px-3 py-2 hover:bg-gray-50"
                                    role="option"
                                  >
                                    {s}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}

                          {row.inputError && <div className="mt-2 text-xs text-red-500">{row.inputError}</div>}
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray-600">Level (optional)</label>
                        <select value={row.level ?? ''} onChange={(e) => updateRowLevel(row.id, e.target.value || undefined)} className="w-full mt-1 rounded-md border px-3 py-2 text-sm">
                          <option value="">Select</option>
                          {LEVELS.map((lv) => <option key={lv} value={lv}>{lv}</option>)}
                        </select>
                      </div>

                      <div className="md:col-span-1 text-left">
                        <div className="flex gap-1 items-center">
                          <button onClick={() => handleAddFromRow(row.id)} disabled={!isValidPoolEntry(row.value)} className={`px-4 py-2 rounded-full bg-darkPurple text-white inline-flex items-center gap-2 text-sm ${!isValidPoolEntry(row.value) ? 'opacity-60 cursor-not-allowed' : ''}`}>
                            <FaPlus /> Add
                          </button>

                          <button onClick={() => removeInputRow(row.id)} className="px-3 py-2 rounded-full border text-sm">Cancel</button>
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="mt-2">
                    <button onClick={addNewInputRow} className="text-sm px-4 py-2 rounded-full bg-darkPurple text-white cursor-pointer inline-flex items-center gap-2">
                      <FaPlus /> Add new language
                    </button>
                  </div>
                </div>
              </div>

              {/* bottom actions */}
              <div className="mt-6 flex items-center justify-end gap-3">
                <button onClick={() => setShowReview(true)} className="px-4 py-2 rounded-full border cursor-pointer"> Review</button>

                <button onClick={handleSaveAndNext} className="px-4 py-2 rounded-full bg-darkPurple text-white cursor-pointer">Next: Summary</button>
              </div>
            </div>

            {/* RIGHT: preview (kept) */}
            <aside className="hidden md:block">


              <div className="text-lg font-semibold uppercase text-gray-500">Live preview</div>

              <ResumePreviewPanel />

            </aside>
          </div>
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

      </main>
    </div>
  );
}
