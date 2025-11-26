// components/questionnaire/OnboardForm.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type {
  OnboardAnswers,
  ExperienceOption,
  StudentOption,
  EducationOption,
} from '@/src/data/index';
import { FiCheckCircle } from 'react-icons/fi';

const EXP_OPTIONS: { id: ExperienceOption; label: string; sub?: string }[] = [
  { id: 'none', label: 'No experience', sub: 'New to job hunting' },
  { id: '<3', label: 'Less than 3 years', sub: 'Junior or internship level' },
  { id: '3-5', label: '3 to 5 years', sub: 'Mid level' },
  { id: '5-10', label: '5 to 10 years', sub: 'Experienced' },
  { id: '10+', label: '10 plus years', sub: 'Senior leadership' },
];

const EDUC_OPTIONS: { id: EducationOption; label: string }[] = [
  { id: 'highschool', label: 'High school or certificate' },
  { id: 'vocational', label: 'Technical or vocational' },
  { id: 'related', label: 'Related courses' },
  { id: 'certs', label: 'Certificates or diplomas' },
  { id: 'associates', label: 'Associates' },
  { id: 'bachelors', label: 'Bachelors' },
  { id: 'masters', label: 'Masters or specialized' },
  { id: 'doctoral', label: 'Doctoral or J.D.' },
  { id: 'prefer_not', label: 'Prefer not to say' },
];

const STORAGE_KEY = 'resume:onboard';

export default function OnboardForm() {
  const router = useRouter();
  const [experience, setExperience] = useState<ExperienceOption | null>(null);
  const [student, setStudent] = useState<StudentOption | null>(null);
  const [education, setEducation] = useState<EducationOption | null>(null);

  // restore existing (optional)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as OnboardAnswers;
      if (parsed?.experience) setExperience(parsed.experience);
      if (parsed?.student) setStudent(parsed.student);
      if (parsed?.education) setEducation(parsed.education);
    } catch {}
  }, []);

  const canContinue = experience !== null && student !== null;

  // Save only when user clicks Continue
  function handleContinue() {
    if (!canContinue) return;
    const payload: Partial<OnboardAnswers> = {
      experience: experience ?? undefined,
      student: student ?? undefined,
      education: education ?? undefined,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      console.warn('Could not save onboard to localStorage', e);
    }
    router.push('/build-resume/select-template');
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-2">
      {/* EXPERIENCE */}
      <section aria-labelledby="exp-heading" className="mb-12">
        <h3 id="exp-heading" className="md:text-4xl text-2xl font-medium text-gray-700 md:mb-4 text-center">
          How long have you been working?
        </h3>
        <p className="text-base text-gray-500 mb-8 text-center">
          We will recommend templates that match your experience level.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
          {EXP_OPTIONS.map((opt) => {
            const active = experience === opt.id;
            return (
              <button
                key={opt.id}
                onClick={() => setExperience(opt.id)}
                className={`flex items-center gap-2 md:gap-3 p-4 h-20 w-full text-center bg-white border  ${
                  active ? 'border-darkPurple' : 'border-gray-100'
                } focus:outline-none focus-visible:ring-2 focus-visible:ring-darkPurple`}
                aria-pressed={active}
                aria-label={opt.label}
              >
                <div className="flex-1">
                  <div className={`${active ? 'text-darkPurple font-semibold' : 'text-gray-800'} text-base`}>
                    {opt.label}
                  </div>
                  <div className="text-sm text-gray-500">{opt.sub}</div>
                </div>

                <div className="w-6 h-6 flex items-center justify-center">
                  {active ? <FiCheckCircle className="text-darkPurple w-5 h-5" /> : <span className="w-5 h-5 block" />}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* STUDENT */}
      {experience && (
        <section className="mb-12 max-w-4xl mx-auto">
          <h3 className="md:text-4xl text-2xl font-medium text-gray-700 mb-4 text-center">
            Are you a student?
          </h3>
          <p className="text-base text-gray-500 mb-8 text-center">
            This helps us suggest Projects and Coursework sections.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: 'yes', label: 'Yes' },
              { id: 'no', label: 'No' },
            ].map((opt) => {
              const active = student === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setStudent(opt.id as 'yes' | 'no')}
                  className={`relative flex items-center justify-center px-4 pr-12 h-16 bg-white text-base border transition-all duration-200
                    ${
                      active
                        ? 'border-darkPurple text-darkPurple font-semibold'
                        : 'border-gray-200 text-gray-800 hover:border-gray-400'
                    }
                    focus:outline-none focus-visible:ring-2 focus-visible:ring-darkPurple`}
                  aria-pressed={active}
                >
                  <span className="pointer-events-none">{opt.label}</span>

                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center">
                    {active ? <FiCheckCircle className="text-darkPurple w-5 h-5" /> : <span className="w-5 h-5 block" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* EDUCATION (optional) */}
      {student && (
        <section className="mb-12 max-w-6xl mx-auto">
          <div className="flex flex-col items-center gap-2 mb-4 text-center">
            <h3 className="md:text-4xl text-2xl font-medium text-gray-700">
              What describes your education? <span className="text-base text-gray-500">(Optional)</span>
            </h3>
          </div>
          <p className="text-base text-gray-500 mb-8 text-center">
            Choose if you want education-specific suggestions.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-4">
            {EDUC_OPTIONS.map((opt) => {
              const active = education === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setEducation(opt.id)}
                  className={`relative flex items-center justify-center px-4 pr-12 h-16 bg-white text-base border ${
                    active ? 'border-darkPurple text-darkPurple font-semibold' : 'border-gray-200 text-gray-800'
                  } focus:outline-none focus-visible:ring-2 focus-visible:ring-darkPurple`}
                  aria-pressed={active}
                >
                  <span className="pointer-events-none text-center">{opt.label}</span>

                  <div className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center">
                    {active ? <FiCheckCircle className="text-darkPurple w-5 h-5" /> : <span className="w-5 h-5 block" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Footer actions */}
      <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={handleContinue}
            disabled={!canContinue}
            className={`px-5 py-2 text-white font-medium ${canContinue ? 'bg-darkPurple hover:brightness-105' : 'bg-gray-300 cursor-not-allowed'}`}
            aria-disabled={!canContinue}
          >
            Continue
          </button>

          <button
            onClick={() => {
              localStorage.removeItem(STORAGE_KEY);
              router.push('/select-template');
            }}
            className="text-sm text-darkPurple underline"
          >
            Skip and browse templates
          </button>
        </div>
      </div>
    </div>
  );
}
