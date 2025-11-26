// components/ResumePreviewPanel.tsx
'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import TemplateRenderer from '@/src/components/templates/TemplateRenderer';
import useSelectedTemplate from '@/src/hooks/useSelectedTemplate';
import useResumeData from '@/src/hooks/useResumeData';

function withPlaceholders(data: any) {
  return {
    contact: {
      name: data?.contact?.name || 'Your Name',
      surname: data?.contact?.surname || '',
      title: data?.contact?.title || 'Your Professional Title',
      email: data?.contact?.email || 'your.email@example.com',
      phone: data?.contact?.phone || 'Phone number',
      city: data?.contact?.city || '',
      postcode: data?.contact?.postcode || '',
      country: data?.contact?.country || '',
      avatarUrl: data?.contact?.avatarUrl || null,
      ...data?.contact,
    },
    profile:
      data?.profile ||
      'Write a short profile summary about your strengths, role you want, and top achievements.',
    skills: data?.skills?.length
      ? data.skills
      : ['Add 3–6 skills (example: JavaScript, Excel, Customer Support)'],
    education: data?.education?.length
      ? data.education
      : [{ years: 'Year – Year', school: 'Your School', details: 'Degree / Details' }],
    experience: data?.experience?.length
      ? data.experience
      : [{ id: 'stub', company: 'Company / Project', title: 'Role title', range: 'Year', bullets: ['One line achievement'] }],
    languages: data?.languages?.length ? data.languages : ['Add languages you speak'],
    ...data,
  };
}

type Props = {
  maxWidth?: number;  // px - available preview width cap
  maxHeight?: number; // px - available preview height cap
  minScale?: number;
  maxScale?: number;
  // new: allow overriding the A4 page size (in millimeters) from parent
  a4WidthMm?: number;  // default 210 mm (A4 width)
  a4HeightMm?: number; // default 297 mm (A4 height) - previously was incorrectly 150 in your file
};

export default function ResumePreviewPanel({
  maxWidth = 420,
  maxHeight = 900,
  minScale = 0.35,
  maxScale = 1,
  a4WidthMm = 210,
  a4HeightMm = 297,
}: Props) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const { selected } = useSelectedTemplate();
  const { data } = useResumeData();

  const [containerSize, setContainerSize] = useState<{ w: number; h: number } | null>(null);

  // A4 in px at ~96 DPI computed from props (mm -> px)
  const A4_PX_W = a4WidthMm * (96 / 25.4); // e.g. 210 mm -> ~793.7 px
  const A4_PX_H = a4HeightMm * (96 / 25.4); // e.g. 297 mm -> ~1122.5 px

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) {
      setContainerSize({
        w: Math.min(typeof window !== 'undefined' ? window.innerWidth : maxWidth, maxWidth),
        h: Math.min(typeof window !== 'undefined' ? window.innerHeight * 0.6 : maxHeight, maxHeight),
      });
      return;
    }

    setContainerSize({ w: Math.min(el.clientWidth, maxWidth), h: Math.min(el.clientHeight, maxHeight) });

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect?.width ?? el.clientWidth;
        const h = entry.contentRect?.height ?? el.clientHeight;
        setContainerSize({ w: Math.min(w, maxWidth), h: Math.min(h, maxHeight) });
      }
    });

    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidth, maxHeight]);

  const scale = useMemo(() => {
    if (!containerSize) return 0.86;
    const scaleX = containerSize.w / A4_PX_W;
    const scaleY = containerSize.h / A4_PX_H;
    const raw = Math.min(scaleX, scaleY);
    return Math.max(minScale, Math.min(maxScale, raw));
  }, [containerSize, minScale, maxScale, A4_PX_W, A4_PX_H]);

  // Build previewData with placeholders so the template can just render d.* directly
  const previewData = useMemo(() => withPlaceholders(data ?? {}), [data]);

  return (
    <div ref={wrapperRef}>
      <div className="w-full flex justify-center items-start overflow-hidden">
        <div style={{ width: '100%', maxWidth: maxWidth, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
          <div style={{ width: A4_PX_W, height: A4_PX_H, transformOrigin: 'top center' }}>
            <TemplateRenderer
              templateId={selected ?? undefined}
              data={previewData}
              className="mx-auto"
              scale={scale}
            />
          </div>
        </div>
      </div>

      <div className="mt-2 text-xs text-gray-500 flex justify-between">
        <div>Scale: {(scale * 100).toFixed(0)}%</div>
        <div>{containerSize ? `${Math.round(containerSize.w)}×${Math.round(containerSize.h)}px` : ''}</div>
      </div>
    </div>
  );
}
