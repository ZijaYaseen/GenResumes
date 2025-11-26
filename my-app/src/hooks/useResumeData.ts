'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

const KEY = 'resume:data';
const DEBOUNCE = 700; // ms

export type ExperienceItem = {
  id?: string;
  title?: string;
  company?: string;
  startMonth?: string; // '1'..'12' or ''
  startYear?: string;
  endMonth?: string;
  endYear?: string;
  currentlyWorking?: boolean;
  remote?: boolean;
  bullets?: string[];
};

// Education item: support both older and new fields (backwards-compatible)
export type EducationItem = {
  id?: string;
  schoolName?: string;        // preferred
  schoolLocation?: string;
  degree?: string;            // final normalized degree string shown on resume
  selectedDegree?: string;    // raw select value ('' | option | 'Other (Enter a different degree)')
  otherDegree?: string;       // if user typed a custom degree
  fieldOfStudy?: string;
  // new: year-only fields
  startYear?: string;
  endYear?: string;
  currentlyStudying?: boolean;

  // old / compatibility fields
  graduationMonth?: string;
  graduationYear?: string;
  years?: string;   // old freeform string some templates used
  details?: string;

  notes?: string;
  from?: string;  // optional range string '2017 - 2021' (we write this too)
  to?: string;    // optional '2021' or 'Present'
};

export type ResumeData = {
  contact?: {
    name?: string;
    surname?: string;
    title?: string;
    email?: string;
    phone?: string;
    city?: string;
    postcode?: string;
    country?: string;
    avatarUrl?: string | null;
    showPhoto?: 'yes' | 'no';
  };
  skills?: string[];
  education?: EducationItem[];
  experience?: Array<ExperienceItem>;
  summary?: string;
  languages?: Array<{ name: string; level?: string }>;
};

export default function useResumeData(initial?: ResumeData, opts?: { autosave?: boolean }) {
  const autosave = opts?.autosave ?? true;

  // Known degree options used by the editor (kept in sync with your component)
  const KNOWN_DEGREES = new Set([
    '', 'High School', "Associate's Degree", "Bachelor's Degree", "Bachelor of Science (BSc)",
    "Bachelor of Arts (BA)", "Master's Degree", "Master of Science (MSc)", "MBA",
    "Doctorate (PhD)", "Diploma", "Certificate", "Vocational", "Professional Degree",
    "Other (Enter a different degree)"
  ]);

  const readInitial = () => {
    if (typeof window === 'undefined') return initial ?? {};
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ResumeData;

        // lightweight migration: normalize education entries so newer fields exist
        if (Array.isArray(parsed.education)) {
          parsed.education = parsed.education.map((e) => {
            const ed = { ...(e as any) } as EducationItem;

            // map old graduationYear -> startYear if missing
            if (!ed.startYear && ed.graduationYear) {
              ed.startYear = ed.graduationYear;
            }

            // Normalize degree/select fields:
            // - If `selectedDegree` exists already, keep it.
            // - Else if `degree` equals a known option, set selectedDegree = degree and clear otherDegree.
            // - Else if `degree` exists but isn't a known option, mark selectedDegree = 'Other (...)' and put degree into otherDegree.
            if (!ed.selectedDegree) {
              if (ed.degree) {
                if (KNOWN_DEGREES.has(ed.degree)) {
                  ed.selectedDegree = ed.degree;
                  ed.otherDegree = ed.otherDegree ?? '';
                } else {
                  // legacy saved freeform degree (or custom string) -> treat as "Other"
                  ed.selectedDegree = 'Other (Enter a different degree)';
                  ed.otherDegree = ed.otherDegree ?? ed.degree;
                }
              } else {
                ed.selectedDegree = '';
                ed.otherDegree = ed.otherDegree ?? '';
              }
            } else {
              // selectedDegree present: ensure otherDegree exists when selectedDegree === Other
              if (ed.selectedDegree === 'Other (Enter a different degree)') {
                ed.otherDegree = ed.otherDegree ?? (ed.degree ?? '');
                // ensure final degree normalized too
                ed.degree = ed.otherDegree ?? ed.degree;
              } else {
                // If selectedDegree is a known option, prefer it for final degree and clear otherDegree
                ed.otherDegree = ed.otherDegree ?? '';
                ed.degree = ed.selectedDegree ?? ed.degree;
              }
            }

            // if there's a legacy 'years' string or startYear, try to populate `from`/`to`
            if (!ed.from) {
              if (ed.startYear || ed.years) {
                const s = ed.startYear ?? '';
                const ystr = ed.years ?? '';
                const end = ed.endYear ?? '';
                const currently = !!ed.currentlyStudying;
                if (s && (end || currently)) {
                  ed.from = currently ? `${s} - Present` : (end ? `${s} - ${end}` : s);
                  ed.to = currently ? 'Present' : end || '';
                } else if (ystr && ystr.includes('-')) {
                  ed.from = ystr.trim();
                } else if (s) {
                  ed.from = s + (end ? ` - ${end}` : '');
                  ed.to = end || '';
                }
              }
            }

            return ed;
          });
        }

        return parsed as ResumeData;
      }
    } catch (err) {
      // If parsing fails, fall back to initial
      console.error('useResumeData readInitial parse error', err);
    }
    return initial ?? {};
  };

  const [dataState, setDataState] = useState<ResumeData>(readInitial);

  // keep a ref to latest state so saveNow won't close over stale data
  const stateRef = useRef<ResumeData>(dataState);
  useEffect(() => {
    stateRef.current = dataState;
  }, [dataState]);

  const timer = useRef<number | null>(null);

  const dispatchDetailEvent = useCallback((name: string, detail?: any) => {
    if (typeof window === 'undefined') return;
    try {
      const ev = new CustomEvent(name, { detail });
      setTimeout(() => {
        try { window.dispatchEvent(ev); } catch {}
      }, 0);
    } catch {
      try {
        const ev = new Event(name);
        setTimeout(() => {
          try { (ev as any).__detail = detail; window.dispatchEvent(ev); } catch {}
        }, 0);
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    function onStorage(e: StorageEvent) {
      if (e.key === KEY) {
        try {
          setDataState(e.newValue ? (JSON.parse(e.newValue) as ResumeData) : {});
        } catch {}
      }
    }
    function onInPage(e: Event) {
      try {
        const ce = e as CustomEvent;
        const payload = ce?.detail ?? (e as any).__detail;
        if (payload) {
          setTimeout(() => {
            try { setDataState(payload as ResumeData); } catch {}
          }, 0);
        }
      } catch {}
    }

    window.addEventListener('storage', onStorage);
    window.addEventListener('resume:data-changed', onInPage as EventListener);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('resume:data-changed', onInPage as EventListener);
    };
  }, []);

  const saveNow = useCallback((payload?: ResumeData) => {
    if (typeof window === 'undefined') return;
    const toSave = payload ?? stateRef.current;
    try {
      localStorage.setItem(KEY, JSON.stringify(toSave));
      dispatchDetailEvent('resume:data-updated', toSave);
    } catch {}
  }, [dispatchDetailEvent]);

  useEffect(() => {
    if (!autosave || typeof window === 'undefined') return;
    if (timer.current !== null) window.clearTimeout(timer.current);

    timer.current = window.setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(dataState));
        dispatchDetailEvent('resume:data-updated', dataState);
      } catch {}
      timer.current = null;
    }, DEBOUNCE) as unknown as number;

    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, [dataState, autosave, dispatchDetailEvent]);

  const setData = useCallback((next: ResumeData | ((prev: ResumeData) => ResumeData)) => {
    setDataState((prev) => {
      const resolved = typeof next === 'function' ? (next as any)(prev) : next;
      stateRef.current = resolved;
      dispatchDetailEvent('resume:data-changed', resolved);
      return resolved;
    });
  }, [dispatchDetailEvent]);

  const setAvatarFromFile = useCallback((file?: File | null) => {
    if (typeof window === 'undefined') return;
    if (!file) {
      setData((prev) => ({ ...prev, contact: { ...(prev.contact ?? {}), avatarUrl: null } }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string | null;
      if (!result) return;
      setData((prev) => ({ ...prev, contact: { ...(prev.contact ?? {}), avatarUrl: result } }));
    };
    reader.onerror = () => {};
    reader.readAsDataURL(file);
  }, [setData]);

  const removeAvatar = useCallback(() => {
    setData((prev) => ({ ...prev, contact: { ...(prev.contact ?? {}), avatarUrl: null } }));
  }, [setData]);

  return {
    data: dataState,
    setData,
    saveNow,
    setAvatarFromFile,
    removeAvatar,
  };
}
