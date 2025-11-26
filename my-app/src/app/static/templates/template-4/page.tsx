'use client';

import React from 'react';
import { toSvg } from 'html-to-image';

type ExperienceItem = {
  id: string;
  company: string;
  title?: string;
  range?: string;
  bullets?: string[];
};

type EducationItem = { years?: string; school?: string; details?: string };

type ResumeData = {
  name: string;
  title?: string;
  profile?: string;
  contact?: { phone?: string; email?: string; address?: string; website?: string };
  experience?: ExperienceItem[];
  education?: EducationItem[];
  skills?: string[];
  languages?: string[];
};

export default function ResumeCanvaExact({ data }: { data?: ResumeData }) {
  const d: ResumeData =
     data ?? {
      name: 'ZIJA YASEEN',
      title: 'Marketing Coordinator',
      profile:
        'Business Administration student focusing on marketing and campaign execution. Practical experience leading campus promotions, improving customer communications, and supporting small marketing projects. Strong at content creation, data backed campaign adjustments, and cross functional teamwork. Ready to contribute to marketing operations or entry level campaign roles.',
      contact: {
        phone: '123 456 7890',
        email: 'zija.yaseen@email.com',
        address: '123 Anywhere St. Any City',
      },
      experience: [
        {
          id: '1',
          company: 'Borcelle',
          title: 'Customer Support and Marketing Assistant',
          range: '2021-2022',
          bullets: [
            'Managed customer inquiries and improved response consistency by creating reusable reply templates and a simple FAQ knowledge base.',
            'Collaborated with the marketing team to collect customer feedback that informed messaging changes and improved campaign relevance.',
            'Prepared weekly reports using spreadsheets to track common issues and customer sentiment for product and marketing teams.',
          ],
        },
        {
          id: '2',
          company: 'City University Campus Marketing Project',
          title: 'Marketing Team Lead',
          range: '2022-2023',
          bullets: [
            'Led a four member team to plan and run a campus product awareness campaign, increasing event sign ups by 30 percent through targeted social posts and on campus activations.',
            'Designed promotional creatives using Canva, scheduled posts, tracked engagement metrics, and iterated messaging to improve click through rates.',
          ],
        },
      ],
      education: [{ years: '2017 to 2021', school: 'Borcelle School', details: 'High School Diploma' }],
      skills: [
        'Social media management',
        'Google Workspace',
        'Canva',
        'Basic Excel formulas and reporting',
        'Google Analytics basic knowledge',
        'Mailchimp and similar email tools',
      ],
      languages: ['English (Native)', 'Spanish (Advanced)'],
    };

  const handleDownloadSvg = async () => {
    const node = document.getElementById('resume-canva-exact-root');
    if (!node) return;
    try {
      const dataUrl = await toSvg(node, { cacheBust: true });
      const link = document.createElement('a');
      link.download = 'zija-resume-4.svg';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
      alert('SVG export failed — check console for details');
    }
  };

  return (
    <div className="flex flex-col items-center py-8 px-4 bg-gray-50">
      <div
        id="resume-canva-exact-root"
        className="w-[794px] bg-white text-gray-900 font-sans shadow-lg print:shadow-none"
        style={{ boxSizing: 'border-box' }}
      >
        {/* Top heading block with beige band like template */}
        <header className="bg-[#f5efe8] py-10 border-b border-[#e6dfd6]">
          <div className="max-w-[720px] mx-auto text-center">
            <h1 className="text-5xl font-extrabold tracking-tight" style={{ letterSpacing: '-0.5px' }}>
              {d.name}
            </h1>
            <div className="mt-3 text-sm uppercase font-medium tracking-widest text-gray-700">{d.title}</div>
          </div>
        </header>

        {/* Main two-column layout */}
        <div className="flex">
          {/* Left narrow column with borders and light background */}
          <aside className="w-1/3 p-8">
            <div className="max-w-[240px] mx-auto">
              {/* Contact box */}
              <div className="text-sm text-gray-700">
                <div className="mb-6">
                  <div className="text-lg tracking-wider font-semibold mb-3">CONTACT</div>
                  <div className="space-y-2 text-xs text-gray-600">
                    <div className="flex items-start gap-3">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1">
                        <path d="M21 16.5V19a2 2 0 0 1-2 2 19 19 0 0 1-8-2.5A19 19 0 0 1 3 8a2 2 0 0 1 2-2h2.5" stroke="#666" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div>{d.contact?.phone}</div>
                    </div>

                    <div className="flex items-start gap-3">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1">
                        <path d="M3 8l9 6 9-6" stroke="#666" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        <rect x="3" y="4" width="18" height="16" rx="2" stroke="#666" strokeWidth="1.2" />
                      </svg>
                      <div>{d.contact?.email}</div>
                    </div>

                    <div className="flex items-start gap-3">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1">
                        <path d="M21 10c0 7-9 11-9 11s-9-4-9-11a9 9 0 1 1 18 0z" stroke="#666" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        <circle cx="12" cy="10" r="3" stroke="#666" strokeWidth="1.2" />
                      </svg>
                      <div>{d.contact?.address}</div>
                    </div>

                    {d.contact?.website && (
                      <div className="flex items-start gap-3">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="mt-1">
                          <path d="M12 2v20" stroke="#666" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M2 12h20" stroke="#666" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <div>{d.contact.website}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="mb-6">
                  <div className="text-lg tracking-wider font-semibold mb-3">SKILLS</div>
                  <ul className="text-xs text-gray-600 space-y-2 list-none">
                    {d.skills?.map((s, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1 h-1 bg-gray-600 rounded mt-2" />
                        <div>{s}</div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Education small */}
                <div>
                  <div className="text-lg tracking-wider font-semibold mb-3">EDUCATION</div>
                  <div className="text-xs text-gray-600 space-y-3">
                    {d.education?.map((ed, i) => (
                      <div key={i}>
                        <div className="font-semibold text-xs text-gray-700">{ed.school}</div>
                        <div className="text-xs text-gray-600">{ed.years}</div>
                        {ed.details && <div className="text-xs text-gray-600">{ed.details}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Vertical dividing rule */}
          <div className="w-px bg-[#e6dfd6]" />

          {/* Right column with pale background boxes like template */}
          <main className="w-2/3 p-8">
            <div className="max-w-[420px] mx-auto">
              {/* Profile block with subtle background */}
              <div className="bg-[#fbf8f5] border border-[#efe7dd] p-6 mb-6">
                <div className="text-lg tracking-wider font-semibold text-gray-700 mb-2">PROFILE</div>
                <div className="text-sm text-gray-700">{d.profile}</div>
              </div>

              {/* Experience section */}
              <div>
                <div className="text-lg tracking-wider font-semibold text-gray-700 mb-4">EXPERIENCE</div>

                <div className="space-y-6">
                  {d.experience?.map((exp) => (
                    <div key={exp.id} className="flex justify-between items-start">
                      <div className="max-w-full">
                        <div className="font-semibold text-sm text-gray-800">{exp.company}</div>
                        <div className="text-xs text-gray-500">{exp.range}</div>
                        <div className="text-xs text-gray-600 mt-1">{exp.title}</div>
                        {exp.bullets && (
                          <ul className="mt-2 text-xs text-gray-600 list-disc list-inside space-y-1">
                            {exp.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </main>
        </div>

        <div className="h-8" />
      </div>

      <div className="mt-6">
        <button
          onClick={handleDownloadSvg}
          className="bg-[#2b3b47] hover:bg-[#1f2a31] text-white font-semibold py-2 px-6 rounded shadow"
        >
          Download as SVG
        </button>
      </div>
    </div>
  );
}
