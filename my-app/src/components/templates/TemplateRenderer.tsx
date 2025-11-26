'use client';

import React, { useMemo } from 'react';
import { TEMPLATES_MAP } from './index';
import useResumeData from '@/src/hooks/useResumeData';
import useSelectedTemplate from '@/src/hooks/useSelectedTemplate';

export type ResumeData = {
  contact?: {
    name?: string;
    surname?: string;
    title?: string;
    email?: string;
    phone?: string;
    city?: string;
  };
  skills?: string[];
  education?: Array<{ degree?: string; school?: string; from?: string; to?: string }>;
  experience?: Array<{ title?: string; company?: string; summary?: string; from?: string; to?: string }>;
  // extend as needed
};

type Props = {
  templateId?: string | null;
  data?: ResumeData;
  className?: string;
  scale?: number;
  storageKey?: string;
};

export default function TemplateRenderer({
  templateId,
  data,
  className = '',
  scale = 1,
  storageKey = 'resume:selected-template',
}: Props) {
  const hook = useResumeData();
  const resumeData: ResumeData = data ?? hook.data ?? {};

  const selectedHook = useSelectedTemplate();
  const chosenId = useMemo(() => {
    if (templateId) return templateId;
    if (selectedHook?.selected) return selectedHook.selected;
    try {
      if (typeof window !== 'undefined') {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return Object.keys(TEMPLATES_MAP)[0];
        try {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.id === 'string') return parsed.id;
        } catch {
          const trimmed = raw.trim();
          if (trimmed) return trimmed;
        }
      }
    } catch {}
    const keys = Object.keys(TEMPLATES_MAP);
    return keys.length ? keys[0] : undefined;
  }, [templateId, selectedHook, storageKey]);

  const Comp = (chosenId && (TEMPLATES_MAP as Record<string, any>)[chosenId]) || null;

  if (!Comp) {
    return (
      <div role="status" aria-live="polite" className={`p-6 bg-yellow-50 text-yellow-800 rounded-md border border-yellow-100 ${className}`}>
        No template available to preview.
      </div>
    );
  }

  // print-friendly A4 container (responsive)
  const containerStyle: React.CSSProperties = {
    display: 'block',
    margin: '0 auto',
    background: '#ffffff',
    width: '210mm',
    maxWidth: '100%',
    boxSizing: 'border-box',
    boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
    transformOrigin: 'top center',  // ensure centered scaling
    transform: scale !== 1 ? `scale(${scale})` : undefined,
  };

  return (
    <div className={`template-render-root ${className}`} aria-label="Resume template preview">
      <div style={{ padding: 12, display: 'flex', justifyContent: 'center' }}>
        <div style={containerStyle}>
          <Comp data={resumeData} />
        </div>
      </div>
    </div>
  );
}
