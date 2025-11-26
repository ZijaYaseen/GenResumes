// app/templates/page.tsx
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiCheckCircle } from 'react-icons/fi';
import { ALL_TEMPLATES } from '@/src/components/templates';

/**
 * Best-practices:
 * - Keep a versioned JSON schema in localStorage so we can evolve it safely.
 * - Small helper functions to read/write and validate storage.
 * - Store metadata (savedAt ISO timestamp, title snapshot, schemaVersion).
 * - Graceful fallback if localStorage isn't available or parsing fails.
 */

const SELECTED_TEMPLATE_KEY = 'resume:selected-template';
const SELECTED_TEMPLATE_SCHEMA_VERSION = 1;

type SelectedTemplatePayloadV1 = {
  id: string;
  hasPhoto: boolean;
  title?: string; // snapshot of template title when saved
  savedAt: string; // ISO timestamp
  schemaVersion: number; // allow migrations in future
  source?: string; // optional metadata (e.g. which page saved it)
};

function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__ls_test__';
    localStorage.setItem(testKey, '1');
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    return false;
  }
}

function validatePayload(obj: any): obj is SelectedTemplatePayloadV1 {
  return (
    obj &&
    typeof obj === 'object' &&
    typeof obj.id === 'string' &&
    typeof obj.hasPhoto === 'boolean' &&
    typeof obj.savedAt === 'string' &&
    typeof obj.schemaVersion === 'number'
  );
}

function loadSelectedTemplate(): SelectedTemplatePayloadV1 | null {
  if (!isLocalStorageAvailable()) return null;
  try {
    const raw = localStorage.getItem(SELECTED_TEMPLATE_KEY);
    if (!raw) return null;

    // First try parse JSON (new format)
    try {
      const parsed = JSON.parse(raw);
      if (validatePayload(parsed)) return parsed;
    } catch {
      // fallthrough to attempt legacy support
    }

    // Backwards compatibility: previous app stored the template id as a plain string
    // If `raw` is simple id, infer the rest of fields from ALL_TEMPLATES
    const trimmed = raw.trim();
    if (trimmed.length > 0) {
      const found = ALL_TEMPLATES.find((t) => t.id === trimmed);
      const inferred: SelectedTemplatePayloadV1 = {
        id: trimmed,
        hasPhoto: !!found?.hasPhoto,
        title: found?.title,
        savedAt: new Date().toISOString(),
        schemaVersion: SELECTED_TEMPLATE_SCHEMA_VERSION,
        source: 'legacy-inferred',
      };
      return inferred;
    }
  } catch (e) {
    console.warn('Could not load selected template from localStorage', e);
  }
  return null;
}

function saveSelectedTemplate(payload: Omit<SelectedTemplatePayloadV1, 'savedAt' | 'schemaVersion'> & { source?: string } ) {
  if (!isLocalStorageAvailable()) return false;
  try {
    const full: SelectedTemplatePayloadV1 = {
      ...payload,
      savedAt: new Date().toISOString(),
      schemaVersion: SELECTED_TEMPLATE_SCHEMA_VERSION,
      source: payload.source ?? 'templates-page',
    };
    localStorage.setItem(SELECTED_TEMPLATE_KEY, JSON.stringify(full));
    return true;
  } catch (e) {
    console.warn('Could not save selected template to localStorage', e);
    return false;
  }
}

export default function TemplatesPage() {
  const router = useRouter();

  const [headshotFilter, setHeadshotFilter] = useState<'any' | 'with' | 'without'>('any');
  const [columnsFilter, setColumnsFilter] = useState<0 | 1 | 2>(0);
  const [filterOpen, setFilterOpen] = useState(false);

  const LOAD_BATCH = 8;
  const [visibleCount, setVisibleCount] = useState<number>(LOAD_BATCH);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const [onboard, setOnboard] = useState<{ experience?: string; student?: string; education?: string } | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem('resume:onboard');
      setOnboard(raw ? JSON.parse(raw) : null);
    } catch {
      setOnboard(null);
    }
  }, []);

  const personalizedHeading = useMemo(() => {
    if (!onboard) return 'Templates recommended for you';
    const exp = onboard.experience;
    const student = onboard.student;
    if (exp === 'none' && student === 'yes') return 'Best templates for students with little experience';
    if (exp === 'none' && student === 'no') return 'Entry-level templates';
    if ((exp === '<3' || exp === '3-5') && student === 'yes') return 'Templates for students and early-career professionals';
    if ((exp === '<3' || exp === '3-5') && student === 'no') return 'Junior and mid-level templates';
    if ((exp === '5-10' || exp === '10+') && student === 'yes') return 'Experienced students and professionals';
    if (exp === '5-10' || exp === '10+') return 'Experienced professional templates';
    return 'Templates recommended for you';
  }, [onboard]);

  const filtered = useMemo(() => {
    return ALL_TEMPLATES.filter((t) => {
      if (headshotFilter === 'with' && !t.hasPhoto) return false;
      if (headshotFilter === 'without' && t.hasPhoto) return false;
      if (columnsFilter === 1 && t.columns !== 1) return false;
      if (columnsFilter === 2 && t.columns !== 2) return false;
      return true;
    }).sort((a, b) => {
      if (a.recommended && !b.recommended) return -1;
      if (!a.recommended && b.recommended) return 1;
      return 0;
    });
  }, [headshotFilter, columnsFilter]);

  const visibleTemplates = filtered.slice(0, visibleCount);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    if (visibleCount >= filtered.length) return;
    let mounted = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!mounted) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isLoadingMore && visibleCount < filtered.length) {
            setIsLoadingMore(true);
            setTimeout(() => {
              setVisibleCount((prev) => Math.min(prev + LOAD_BATCH, filtered.length));
              setIsLoadingMore(false);
            }, 300);
          }
        });
      },
      { root: null, rootMargin: '220px', threshold: 0.3 }
    );
    observer.observe(el);
    return () => {
      mounted = false;
      observer.disconnect();
    };
  }, [filtered.length, visibleCount, isLoadingMore]);

  // Selected state (keeps both raw selection and latest saved snapshot)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [selectedHasPhoto, setSelectedHasPhoto] = useState<boolean | null>(null);
  const [selectedTitleSnapshot, setSelectedTitleSnapshot] = useState<string | undefined>(undefined);
  const [savedPayload, setSavedPayload] = useState<SelectedTemplatePayloadV1 | null>(null);

  // restore selected template from localStorage (with validation & versioning)
  useEffect(() => {
    try {
      const loaded = loadSelectedTemplate();
      if (loaded) {
        setSelectedTemplateId(loaded.id);
        setSelectedHasPhoto(loaded.hasPhoto);
        setSelectedTitleSnapshot(loaded.title);
        setSavedPayload(loaded);
      }
    } catch (e) {
      console.warn('Failed to restore selected template', e);
    }
  }, []);

  function clearFilters() {
    setHeadshotFilter('any');
    setColumnsFilter(0);
  }

  // Save when user explicitly chooses "Use this template"
  function handleUseTemplate() {
    if (!selectedTemplateId) return;

    // infer missing fields defensively
    const inferredHasPhoto =
      selectedHasPhoto !== null
        ? selectedHasPhoto
        : !!ALL_TEMPLATES.find((t) => t.id === selectedTemplateId)?.hasPhoto;

    const title = ALL_TEMPLATES.find((t) => t.id === selectedTemplateId)?.title;

    const ok = saveSelectedTemplate({ id: selectedTemplateId, hasPhoto: inferredHasPhoto, title, source: 'templates-page' });
    if (ok) {
      // update local saved snapshot (useful to show immediate confirmation)
      const newPayload: SelectedTemplatePayloadV1 = {
        id: selectedTemplateId,
        hasPhoto: inferredHasPhoto,
        title,
        savedAt: new Date().toISOString(),
        schemaVersion: SELECTED_TEMPLATE_SCHEMA_VERSION,
        source: 'templates-page',
      };
      setSavedPayload(newPayload);
    }

    // navigate away (explicit user action)
    router.push('/build-resume/select-resume');
  }

  // choose later: don't save anything, just redirect
  function handleChooseLater() {
    router.push('/build-resume/select-resume');
  }

  function toggleFilterDrawer() {
    setFilterOpen((s) => !s);
  }

  return (
    <div className="min-h-screen text-gray-800 pb-24">
      {/* header */}
      <header className="md:pt-24 pt-20 pb-6">
        <div className="max-w-6xl text-center mx-auto px-4">
          <h1 className="text-2xl md:text-4xl font-semibold text-gray-900">{personalizedHeading}</h1>
          <p className="mt-2 text-gray-600">Select a template that suits your experience. You can change it later.</p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 grid md:grid-cols-[260px_1fr] gap-8">
        {/* Desktop sidebar (hidden on small) */}
        <aside className="hidden md:block sticky top-28 self-start p-4 bg-white border border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-gray-800">Filters</h2>
            <button onClick={clearFilters} className="text-sm text-purple-700 hover:underline focus:outline-none">Clear</button>
          </div>

          <div className="mt-5">
            <h3 className="text-sm font-medium text-gray-700">Headshot</h3>
            <div className="mt-3 space-y-2">
              <label className="flex items-center gap-3 text-sm">
                <input type="radio" name="headshot" checked={headshotFilter === 'any'} onChange={() => setHeadshotFilter('any')} />
                <span>Any</span>
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input type="radio" name="headshot" checked={headshotFilter === 'with'} onChange={() => setHeadshotFilter('with')} />
                <span>With photo</span>
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input type="radio" name="headshot" checked={headshotFilter === 'without'} onChange={() => setHeadshotFilter('without')} />
                <span>Without photo</span>
              </label>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-700">Columns</h3>
            <div className="mt-3 space-y-2">
              <label className="flex items-center gap-3 text-sm">
                <input type="radio" name="columns" checked={columnsFilter === 0} onChange={() => setColumnsFilter(0)} />
                <span>Any</span>
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input type="radio" name="columns" checked={columnsFilter === 1} onChange={() => setColumnsFilter(1)} />
                <span>1 column</span>
              </label>
              <label className="flex items-center gap-3 text-sm">
                <input type="radio" name="columns" checked={columnsFilter === 2} onChange={() => setColumnsFilter(2)} />
                <span>2 columns</span>
              </label>
            </div>
          </div>
        </aside>

        {/* templates grid + mobile filter button */}
        <section>
          {/* Mobile filter button */}
          <div className="flex items-center justify-between mb-4 md:hidden">
            <button onClick={toggleFilterDrawer} className="px-3 py-2 border border-gray-200 rounded-md text-sm bg-white">
              Filters
            </button>
            <button onClick={clearFilters} className="px-3 py-2 text-sm text-purple-700">Clear</button>
          </div>

          <div className="mt-4">
            <div className="grid grid-cols-2 md:grid-cols-3 md:gap-6 gap-2">
              {visibleTemplates.length === 0 ? (
                <div className="col-span-full text-center py-12 text-gray-500">No templates match your filters.</div>
              ) : (
                visibleTemplates.map((t) => {
                  const active = selectedTemplateId === t.id;
                  return (
                    <div
                      key={t.id}
                      role="button"
                      onClick={() => {
                        setSelectedTemplateId(t.id);
                        setSelectedHasPhoto(!!t.hasPhoto);
                        setSelectedTitleSnapshot(t.title);
                      }}
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === 'Enter') { setSelectedTemplateId(t.id); setSelectedHasPhoto(!!t.hasPhoto); setSelectedTitleSnapshot(t.title); } }}
                      className={`group block border ${active ? 'border-[#4c1d95]' : 'border-transparent'} transition-shadow focus:outline-none`}
                      aria-pressed={active}
                      aria-label={`Select template ${t.title}`}>
                      <article className="relative overflow-hidden">
                        {t.recommended && (
                          <span className="absolute bottom-3 right-3 bg-[#f0ebff] text-[#6c39ec] text-xs font-semibold px-2 py-1 rounded z-10">RECOMMENDED</span>
                        )}

                        <div className="relative w-full h-[220px] sm:h-[280px] md:h-80 overflow-hidden bg-white border border-gray-100">
                          <img src={t.img} alt={t.title} className="w-full h-auto block" style={{ display: 'block' }} />
                          <div className="absolute right-3 top-6 -translate-y-1/2 w-6 h-6 flex items-center justify-center">
                            {active ? <FiCheckCircle className="text-darkPurple w-5 h-5" /> : <span className="w-5 h-5 block" />}
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="px-3 py-2">
                            <div className="text-sm font-medium">{t.title}</div>
                          </div>

                          <div className="relative">
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center">
                              {active ? (
                                <svg className="w-5 h-5 text-[#4c1d95]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                  <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                              ) : (
                                <span className="w-5 h-5 block" />
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mt-8 flex flex-col items-center">
              <div aria-live="polite" className="sr-only">{isLoadingMore ? 'Loading more templates' : `${visibleTemplates.length} of ${filtered.length} visible`}</div>

              {isLoadingMore && (
                <div className="flex items-center gap-2 text-gray-600">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" aria-hidden>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
                  </svg>
                  <span className="text-sm">Loading more templates...</span>
                </div>
              )}

              <div className="text-sm text-gray-500 mt-3">Showing {visibleTemplates.length} of {filtered.length}</div>

              <div ref={sentinelRef} className="w-full h-6" />
            </div>
          </div>
        </section>
      </main>

      {/* mobile filter drawer */}
      {filterOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFilterOpen(false)} />
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white p-4 border-l border-gray-100 overflow-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-xl">Filters</h3>
              <button onClick={() => { clearFilters(); setFilterOpen(false); }}  className="text-sm px-4 py-2 border border-gray-200">Clear</button>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-2">Headshot</h4>
              <label className="flex items-center gap-3 text-sm mb-2">
                <input type="radio" name="mobile-headshot" checked={headshotFilter === 'any'} onChange={() => setHeadshotFilter('any')} />
                <span>Any</span>
              </label>
              <label className="flex items-center gap-3 text-sm mb-2">
                <input type="radio" name="mobile-headshot" checked={headshotFilter === 'with'} onChange={() => setHeadshotFilter('with')} />
                <span>With photo</span>
              </label>
              <label className="flex items-center gap-3 text-sm mb-2">
                <input type="radio" name="mobile-headshot" checked={headshotFilter === 'without'} onChange={() => setHeadshotFilter('without')} />
                <span>Without photo</span>
              </label>
            </div>

            <div className="mt-4">
              <h4 className="text-sm font medium mb-2">Columns</h4>
              <label className="flex items-center gap-3 text-sm mb-2">
                <input type="radio" name="mobile-columns" checked={columnsFilter === 0} onChange={() => setColumnsFilter(0)} />
                <span>Any</span>
              </label>
              <label className="flex items-center gap-3 text-sm mb-2">
                <input type="radio" name="mobile-columns" checked={columnsFilter === 1} onChange={() => setColumnsFilter(1)} />
                <span>1 column</span>
              </label>
              <label className="flex items-center gap-3 text-sm mb-2">
                <input type="radio" name="mobile-columns" checked={columnsFilter === 2} onChange={() => setColumnsFilter(2)} />
                <span>2 columns</span>
              </label>
            </div>

            <div className="mt-6">
              <button onClick={() => setFilterOpen(false)} className="w-full px-4 py-2 border border-gray-200 text-sm">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* bottom bar */}
      <div className="fixed left-0 right-0 bottom-0 bg-white border-t border-gray-200 z-40">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center gap-3 justify-between">
          <div className="text-sm text-gray-600">
            Selected:{' '}
            {selectedTemplateId ? (
              <>
                {ALL_TEMPLATES.find(t => t.id === selectedTemplateId)?.title ?? selectedTemplateId}
                {' '}({selectedHasPhoto ? 'Photo: yes' : selectedHasPhoto === false ? 'Photo: no' : 'Photo: unknown'})
                {savedPayload && (
                  <span className="ml-2 text-xs text-gray-500">(saved: {new Date(savedPayload.savedAt).toLocaleString()})</span>
                )}
              </>
            ) : (
              'None'
            )}
          </div>

          <div className="flex w-full sm:w-auto gap-3">
            <button
              onClick={handleChooseLater}
              className="flex-1 sm:flex-none px-4 py-3 border cursor-pointer border-gray-200 text-sm bg-white"
            >
              Choose later
            </button>

            <button
              onClick={handleUseTemplate}
              disabled={!selectedTemplateId}
              className={`flex-1 sm:flex-none px-4 py-3 text-sm font-medium ${selectedTemplateId ? 'bg-[#4c1d95] text-white' : 'bg-gray-300 text-gray-600 cursor-not-allowed'}`}
            >
              Use this template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
