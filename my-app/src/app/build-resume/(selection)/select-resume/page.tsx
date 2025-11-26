// app/select-resume/page.tsx
'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FiUploadCloud, FiFileText, FiFilePlus } from 'react-icons/fi';

type Option = 'new' | 'upload';

const STORAGE_ONBOARD = 'resume:onboard';
const STORAGE_UPLOAD = 'resume:uploaded';

export default function SelectResumePage() {
  const router = useRouter();
  const [selected, setSelected] = useState<Option>('new'); // auto select new resume
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const liveRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // explicitly set default selection to "new"
    setSelected('new');
  }, []);

  function handleStartFromScratch() {
    try {
      const raw = localStorage.getItem(STORAGE_ONBOARD);
      if (!raw) {
        const seed = { updatedAt: new Date().toISOString() };
        localStorage.setItem(STORAGE_ONBOARD, JSON.stringify(seed));
      }
    } catch {
      // ignore storage errors
    }
    router.push('/build-resume/basic-details');
  }

  function openFilePicker() {
    setError(null);
    fileInputRef.current?.click();
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setFileName(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    const maxBytes = 5 * 1024 * 1024; // 5 MB

    if (!allowed.includes(file.type)) {
      setError('Please upload a PDF or Word document.');
      announce('File type not supported');
      return;
    }
    if (file.size > maxBytes) {
      setError('File is too large. Maximum allowed size is 5 megabytes.');
      announce('File too large');
      return;
    }

    setBusy(true);
    try {
      const meta = {
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_UPLOAD, JSON.stringify(meta));
      setFileName(file.name);
      setSelected('upload');

      // Small delay so user sees success, then go to import flow
      setTimeout(() => {
        router.push('/build-resume/import');
      }, 650);
    } catch {
      setError('There was a problem processing your file. Try again.');
      announce('File processing error');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function announce(msg: string) {
    if (!liveRef.current) return;
    liveRef.current.textContent = msg;
    setTimeout(() => {
      if (liveRef.current?.textContent === msg) liveRef.current.textContent = '';
    }, 1200);
  }

  return (
    <main className="flex items-center justify-center bg-white mt-[50px] px-2">
      <div className="w-full max-w-5xl mx-auto py-8">

        {/* Content */}
        <div className="px-2 md:px-12 text-center">
          <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 md:my-2">Start Your Resume</h1>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            Choose how you want to begin. Create a new resume using a modern template or upload an existing file to import.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Create new resume card: icon on top */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setSelected('new')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('new')}
              aria-pressed={selected === 'new'}
              className={`group relative flex flex-col items-center text-center rounded-sm md:p-8 p-4 transition-shadow duration-200 focus:outline-none cursor-pointer ${
                selected === 'new'
                  ? 'ring-4 ring-purple-200 shadow-lg bg-linear-to-b from-white to-purple-50'
                  : 'bg-white shadow-md'
              }`}
            >
              <div className="w-28 h-28 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center">
                <FiFilePlus className="text-purple-700 w-12 h-12" aria-hidden />
              </div>

              <div className="mt-6">
                <div className="text-xl font-semibold text-gray-900">Create new resume</div>
                <div className="mt-2 text-sm text-gray-600 max-w-[260px]">
                  Start from a modern, ATS-friendly template. We’ll guide you step-by-step with helpful examples.
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={(ev) => {
                    ev.stopPropagation();
                    handleStartFromScratch();
                  }}
                  className="inline-flex items-center cursor-pointer gap-2 px-6 py-3 rounded-full bg-purple-900 text-white font-semibold shadow hover:bg-purple-800 focus:outline-none"
                  aria-label="Start from scratch"
                >
                  Start from scratch
                </button>
              </div>
            </div>

            {/* Upload existing resume card: icon on top */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setSelected('upload')}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelected('upload')}
              aria-pressed={selected === 'upload'}
              className={`group relative flex flex-col items-center text-center rounded-sm md:p-8 p-4 transition-shadow duration-200 focus:outline-none cursor-pointer ${
                selected === 'upload'
                  ? 'ring-4 ring-purple-200 shadow-lg bg-linear-to-b from-white to-purple-50'
                  : 'bg-white shadow-md'
              }`}
            >
              <div className="w-28 h-28 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center">
                <FiFileText className="text-purple-700 w-12 h-12" aria-hidden />
              </div>

              <div className="mt-6">
                <div className="text-xl font-semibold text-gray-900">Upload existing resume</div>
                <div className="mt-2 text-sm text-gray-600 max-w-[260px]">
                  Upload a PDF or Word file and we’ll attempt to import your details automatically.
                </div>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf, .doc, .docx, application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleFile}
                  className="hidden"
                />
                <button
                  onClick={(ev) => {
                    ev.stopPropagation();
                    openFilePicker();
                  }}
                  disabled={busy}
                  className="inline-flex items-center gap-2 px-5 py-2 cursor-pointer rounded-full border border-gray-200 bg-white font-medium hover:bg-gray-50 focus:outline-none"
                  aria-label="Upload resume file"
                >
                  <FiUploadCloud className="w-5 h-5" />
                  <span>Upload file</span>
                </button>

                {fileName && <div className="text-sm text-gray-700">Uploading {fileName}</div>}
              </div>
            </div>
          </div>
        
        </div>
      </div>
    </main>
  );
}
