// /hooks/useSelectedTemplate.ts
'use client';

import { useEffect, useState } from 'react';
import { ALL_TEMPLATES } from '@/src/components/templates';

const KEY = 'resume:selected-template';
const SCHEMA_VERSION = 1;
const EVENT_NAME = 'resume:selected-template-updated';

type SelectedPayloadV1 = {
  id: string;
  hasPhoto: boolean;
  title?: string;
  savedAt: string;
  schemaVersion: number;
  source?: string;
};

function parseStorage(): SelectedPayloadV1 | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    // try JSON parse
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && typeof parsed.id === 'string') return parsed as SelectedPayloadV1;
    } catch {
      // fallback: legacy string id
      const trimmed = raw.trim();
      if (!trimmed) return null;
      const found = ALL_TEMPLATES.find((t) => t.id === trimmed);
      return {
        id: trimmed,
        hasPhoto: !!found?.hasPhoto,
        title: found?.title,
        savedAt: new Date().toISOString(),
        schemaVersion: SCHEMA_VERSION,
        source: 'legacy-inferred',
      };
    }
  } catch {
    return null;
  }
  return null;
}

export default function useSelectedTemplate() {
  // keep both current selected id and full payload
  const [payload, setPayload] = useState<SelectedPayloadV1 | null>(() => {
    try {
      if (typeof window === 'undefined') return null;
      return parseStorage();
    } catch {
      return null;
    }
  });

  const selected = payload?.id ?? null;

  useEffect(() => {
    function onUpdateFromEvent() {
      try {
        setPayload(parseStorage());
      } catch {
        setPayload(null);
      }
    }

    function onStorageEvent(e: StorageEvent) {
      if (e.key && e.key !== KEY) return;
      onUpdateFromEvent();
    }

    window.addEventListener(EVENT_NAME, onUpdateFromEvent);
    window.addEventListener('storage', onStorageEvent);

    return () => {
      window.removeEventListener(EVENT_NAME, onUpdateFromEvent);
      window.removeEventListener('storage', onStorageEvent);
    };
  }, []);

  // save accepts either id string (common) or null to clear
  const save = (id: string | null, opts?: { source?: string }) => {
    try {
      if (!id) {
        localStorage.removeItem(KEY);
        // notify
        window.dispatchEvent(new Event(EVENT_NAME));
        setPayload(null);
        return true;
      }
      const found = ALL_TEMPLATES.find((t) => t.id === id);
      const next: SelectedPayloadV1 = {
        id,
        hasPhoto: !!found?.hasPhoto,
        title: found?.title,
        savedAt: new Date().toISOString(),
        schemaVersion: SCHEMA_VERSION,
        source: opts?.source ?? 'useSelectedTemplate',
      };
      localStorage.setItem(KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(EVENT_NAME));
      setPayload(next);
      return true;
    } catch (e) {
      console.warn('Could not save selected template', e);
      return false;
    }
  };

  return { selected, payload, save };
}
