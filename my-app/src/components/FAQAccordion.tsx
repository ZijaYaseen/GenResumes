// FAQAccordion.tsx
// Put this file in `components/FAQAccordion.tsx` (Next 16 app dir, TypeScript)

'use client';

import React, { useState } from 'react';
import { FiChevronRight, FiChevronDown } from 'react-icons/fi';
import { RiQuestionLine } from 'react-icons/ri';

type FAQ = {
  id: string;
  question: string;
  answer: string;
};

const FAQS: FAQ[] = [
  {
    id: 'f1',
    question: 'How does ATS scanning work?',
    answer:
      'Applicant Tracking Systems (ATS) parse resumes to find relevant keywords, dates, and section headings. Use clear headings (Work Experience, Education), simple formatting, and include keywords from the job description so your resume ranks higher in automated scans.',
  },
  {
    id: 'f2',
    question: 'Is your service really free?',
    answer:
      'Yes. You can create, customize, and download a basic PDF resume for free. We offer optional premium features (advanced templates, AI suggestions, and cloud storage) that you can subscribe to if you want extra tools.',
  },
  {
    id: 'f3',
    question: 'How long should my resume be?',
    answer:
      "For most job seekers a one-page resume is ideal, especially if you have under 10 years of experience. Two pages are acceptable for senior roles or very technical CVs. Keep the most relevant info on the first page.",
  },
  {
    id: 'f4',
    question: 'Should I include a photo on my resume?',
    answer:
      "In many countries (for example US/UK) it's better to avoid a photo to prevent bias. In some countries (Europe, parts of Asia) photos are common. Check the local custom and job listing requirements before adding one.",
  },
  {
    id: 'f5',
    question: 'What if I have employment gaps?',
    answer:
      "Be honest and focus on achievements. Use a functional or hybrid layout to highlight skills and projects. Briefly explain gaps (study, caregiving, travel) and show what you learned or accomplished during that time.",
  },
  {
    id: 'f6',
    question: 'Can I customize templates?',
    answer:
      'Absolutely! All templates are fully customizable. Change colors, section order, fonts, and spacing to match your personal brand and the job you are applying for.',
  },
];

export default function FAQAccordion() {
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  function toggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <section className="bg-purple-white py-16 px-2 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h2 className="font-body font-semibold text-3xl sm:text-4xl md:text-5xl text-darkPurple">Common Questions</h2>
          <p className="mt-2 text-sm sm:text-base text-gray-600">Find quick answers to the most common questions about resume building.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((f) => {
            const isOpen = openId === f.id;
            return (
              <div
                key={f.id}
                className={`relative bg-white rounded-2xl border-b-darkPurple border-b p-4 sm:p-6 shadow-card transition-all `}
              >
                <button
                  onClick={() => toggle(f.id)}
                  aria-expanded={isOpen}
                  aria-controls={`panel-${f.id}`}
                  className="w-full flex items-start gap-4 text-left"
                >
                  <div className="shrink-0 mt-1">
                    <div className="w-10 h-10 rounded-full bg-lightPurple flex items-center justify-center text-darkPurple">
                      <RiQuestionLine className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm sm:text-base font-semibold text-darkPurple">{f.question}</h3>
                      <span className="ml-4">
                        {isOpen ? <FiChevronDown className="w-5 h-5 text-darkPurple" /> : <FiChevronRight className="w-5 h-5 text-gray-400" />}
                      </span>
                    </div>

                    {/* answer panel */}
                    <div
                      id={`panel-${f.id}`}
                      className={`mt-3 text-sm text-gray-600 overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                    >
                      <p>{f.answer}</p>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
