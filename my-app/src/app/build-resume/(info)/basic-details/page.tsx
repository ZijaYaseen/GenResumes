// app/build-resume/basic-details/page.tsx
'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import useResumeData from '@/src/hooks/useResumeData';
import useSelectedTemplate from '@/src/hooks/useSelectedTemplate';
import ResumePreviewPanel from '@/src/components/ResumePreviewPanel';
import { FaArrowLeft } from "react-icons/fa";

const SECTION_KEY = 'resume:section:basic-info';
const COMPLETED_KEY = 'resume:completed-sections';

function isValidEmail(email?: string) {
  if (!email) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function PersonalPage() {
  const router = useRouter();
  const { data, setData, saveNow, setAvatarFromFile, removeAvatar } = useResumeData();
  const selectedTemplate = useSelectedTemplate();
  const templateAllowsPhotoClient = selectedTemplate?.payload?.hasPhoto ?? true;

  // mount guard for SSR/hydration differences
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  // local form state
  const contact = data?.contact ?? {};
  const [local, setLocal] = useState({
    name: contact.name ?? '',
    surname: contact.surname ?? '',
    title: contact.title ?? '',
    city: contact.city ?? '',
    postcode: contact.postcode ?? '',
    country: contact.country ?? '',
    phone: contact.phone ?? '',
    email: contact.email ?? '',
    showPhoto: (contact.showPhoto as 'yes' | 'no') ?? 'yes',
  });

  // preview avatar
  const [avatarPreview, setAvatarPreview] = useState<string | null>(contact.avatarUrl ?? null);

  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    const c = data?.contact ?? {};
    setLocal({
      name: c.name ?? '',
      surname: c.surname ?? '',
      title: c.title ?? '',
      city: c.city ?? '',
      postcode: c.postcode ?? '',
      country: c.country ?? '',
      phone: c.phone ?? '',
      email: c.email ?? '',
      showPhoto: (c.showPhoto as 'yes' | 'no') ?? 'yes',
    });
    setAvatarPreview(c.avatarUrl ?? null);
  }, [data]);

  // If template disables photo, force showPhoto = no (after mount)
  useEffect(() => {
    if (!isMounted) return;
    if (!templateAllowsPhotoClient) {
      setLocal((s) => ({ ...s, showPhoto: 'no' }));
      // update shared data as well
      setData((prev) => ({ ...prev, contact: { ...(prev.contact ?? {}), showPhoto: 'no' } }));
    }
  }, [templateAllowsPhotoClient, isMounted, setData]);

  // update lastSavedAt on data-updated
  useEffect(() => {
    function onSaved() {
      setLastSavedAt(new Date());
    }
    window.addEventListener('resume:data-updated', onSaved);
    return () => window.removeEventListener('resume:data-updated', onSaved);
  }, []);

  // helper to compose full address and update shared data
  const updateShared = useCallback((partial: Partial<typeof local>) => {
    const nextLocal = { ...local, ...partial };
    const composedAddress = [nextLocal.city, nextLocal.postcode, nextLocal.country].filter(Boolean).join(', ');
    setData((prev) => ({
      ...prev,
      contact: {
        ...(prev.contact ?? {}),
        ...nextLocal,
        address: composedAddress,
      },
    }));
    setLocal(nextLocal);
  }, [local, setData]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
    updateShared({ [name]: value } as any);
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    const tmp = URL.createObjectURL(file);
    setAvatarPreview(tmp);
    setAvatarFromFile(file);
    setTimeout(() => URL.revokeObjectURL(tmp), 30000);
  }

  function handleRemoveAvatar() {
    removeAvatar();
    setAvatarPreview(null);
  }

  // NEXT: persist and mark section complete
  async function handleNext() {
    setTouched({ name: true, email: true });
    if (!local.name || !isValidEmail(local.email)) return;

    setSaving(true);
    try {
      await saveNow?.();

      // mark complete
      try {
        const raw = localStorage.getItem(COMPLETED_KEY);
        const arr: string[] = raw ? JSON.parse(raw) : [];
        if (!arr.includes('personal')) {
          arr.push('personal');
          localStorage.setItem(COMPLETED_KEY, JSON.stringify(arr));
        }
        localStorage.setItem(SECTION_KEY, 'done');
      } catch {}

      window.dispatchEvent(new Event('resume:updated'));
      window.dispatchEvent(new Event('resume:section-updated'));

      router.push('/build-resume/experience/job');
    } finally {
      setSaving(false);
    }
  }

  function handleBack() {
    router.back();
  }

  const isFormValid = !!local.name && isValidEmail(local.email);
  const templateAllowsPhoto = isMounted ? templateAllowsPhotoClient : true;

  return (
    <>
      <div className="min-h-screen flex">
        <main className="flex-1">
          <div className="max-w-7xl mx-auto">
            <button
              className="text-sm text-darkPurple underline cursor-pointer"
              onClick={() => handleBack()}
              aria-label="Go back"
            >
                <div className='flex gap-1 text-darkPurple items-center'>
                    <FaArrowLeft size={14}/>
               Go Back
                </div>
            </button>

            <div className="md:mt-4 mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <section className="lg:col-span-8">
                <div className="bg-white">
                  <h1 className="md:text-3xl text-2xl font-semibold">Contact & personal details</h1>
                  <p className="text-gray-500 mt-1">
                    How should employers contact you? We recommend including an email and phone number.
                  </p>

                  {/* Avatar / photo row */}
                  {!isMounted ? (
                    <div className="mt-6 flex items-start gap-6" aria-hidden>
                      <div className="w-28 h-28 rounded-lg border border-gray-200 bg-gray-50" />
                      <div className="flex-1 space-y-3">
                        <div className="h-4 bg-gray-100 rounded w-48" />
                        <div className="h-3 bg-gray-100 rounded w-40" />
                      </div>
                    </div>
                  ) : templateAllowsPhoto ? (
                    <div className="mt-6 flex items-start gap-6">
                      <div className="w-28 h-28 rounded-lg border border-gray-200 overflow-hidden flex items-center justify-center bg-gray-50">
                        {avatarPreview ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={avatarPreview} alt="avatar preview" className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-xs text-gray-400">No Photo</div>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <label className="inline-flex items-center gap-2">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleFile}
                              className="hidden"
                              aria-label="Upload profile photo"
                            />
                            <button className="px-3 py-2 rounded-md bg-darkPurple text-white text-sm">
                              Upload photo
                            </button>
                          </label>

                          <button
                            onClick={handleRemoveAvatar}
                            className="px-3 py-2 rounded-md border border-gray-200 text-sm"
                          >
                            Remove
                          </button>

                          <select
                            name="showPhoto"
                            value={local.showPhoto}
                            onChange={handleChange}
                            className="ml-4 rounded-md border px-2 py-2 text-sm"
                            aria-label="Show photo in resume"
                          >
                            <option value="yes">Show photo in resume</option>
                            <option value="no">Do not show photo</option>
                          </select>
                        </div>

                        <div className="text-xs text-gray-500 mt-2">
                          A small professional headshot is optional. Square crop recommended.
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 p-4 rounded-md bg-gray-50 text-sm text-gray-600">
                      This template does not include a profile photo. Photo options are hidden.
                    </div>
                  )}

                  {/* Form */}
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold">Name *</label>
                      <input
                        name="name"
                        value={local.name}
                        onChange={handleChange}
                        onBlur={() => setTouched((t) => ({ ...t, name: true }))}
                        className={`mt-2 w-full rounded-md border px-3 py-3 text-sm ${touched.name && !local.name ? 'border-red-300' : 'border-gray-200'}`}
                        placeholder="First name"
                      />
                      {touched.name && !local.name && (
                        <div className="text-xs text-red-600 mt-1">Please enter your name.</div>
                      )}
                    </div>

                    <div>
                      <label className="text-xs font-semibold">Surname</label>
                      <input
                        name="surname"
                        value={local.surname}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm"
                        placeholder="Surname / family name"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold">Title</label>
                      <input
                        name="title"
                        value={local.title}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm"
                        placeholder="Title / professional designation"
                      />
                    </div>

                     <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-semibold">City</label>
                      <input
                        name="city"
                        value={local.city}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm"
                        placeholder="City"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold">Country</label>
                      <input
                        name="country"
                        value={local.country}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm"
                        placeholder="Country"
                      />
                    </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold">Postcode</label>
                      <input
                        name="postcode"
                        value={local.postcode}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm"
                        placeholder="Postal code"
                      />
                    </div>

                    

                    <div>
                      <label className="text-xs font-semibold">Phone</label>
                      <input
                        name="phone"
                        value={local.phone}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-md border border-gray-200 px-3 py-3 text-sm"
                        placeholder="+92 300 0000000"
                        inputMode="tel"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-xs font-semibold">Email *</label>
                      <input
                        name="email"
                        value={local.email}
                        onChange={handleChange}
                        onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                        className={`mt-2 w-full rounded-md border px-3 py-3 text-sm ${touched.email && !isValidEmail(local.email) ? 'border-red-300' : 'border-gray-200'}`}
                        placeholder="your.email@example.com"
                        inputMode="email"
                      />
                      {touched.email && !isValidEmail(local.email) && (
                        <div className="text-xs text-red-600 mt-1">Please enter a valid email address.</div>
                      )}
                    </div>

                    <div className="md:col-span-2 flex mt-2 justify-end items-center">
                       <div>
                      </div>
                      <div className='flex gap-3'>
                      <button
                        onClick={() => setShowReview(true)}
                        className="px-4 py-2 rounded-full border border-gray-200 text-sm"
                      >
                        Review
                      </button>

                      <button
                        onClick={handleNext}
                        disabled={saving || !isFormValid}
                        className={`px-4 py-2 rounded-full text-white font-semibold ${isFormValid ? 'bg-darkPurple' : 'bg-gray-300 cursor-not-allowed'}`}
                      >
                        Next: Experience
                      </button>

                      </div>

                      
                    </div>
                  </div>
                  <div className="justify-end mt-3 text-xs text-gray-500 flex items-center gap-3">
                        {lastSavedAt ? (
                          <span>Saved {lastSavedAt.toLocaleTimeString()}</span>
                        ) : (
                          <span>Not saved yet</span>
                        )}
                      </div>
                </div>
              </section>

              {/* Right column preview */}
              <aside className="lg:col-span-4 hidden lg:block">
                <div className="sticky top-24">
                    <div>
                      <div className="text-lg font-semibold uppercase text-gray-500">Live preview</div>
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
          {/* backdrop blur + dark overlay */}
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
