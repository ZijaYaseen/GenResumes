'use client';

import React from 'react';
import { toSvg } from 'html-to-image';

type ExperienceItem = {
  id: string;
  company: string;
  title?: string;
  start?: string;
  end?: string;
  bullets?: string[];
};

type EducationItem = { years?: string; school?: string; details?: string };

type ResumeData = {
  name: string;
  title?: string;
  profile?: string;
  contact?: { phone?: string; email?: string; address?: string };
  experience?: ExperienceItem[];
  education?: EducationItem[];
  skills?: string[];
  languages?: string[];
};

export default function BlackWhiteResume({ data }: { data?: ResumeData }) {
  const d: ResumeData =
    data ?? {
      name: 'ZIJA YASEEN',
      title: 'Marketing Coordinator',
      profile:
        'Business Administration student focusing on marketing and campaign execution. Practical experience leading campus promotions, improving customer communications, and supporting small marketing projects. Strong at content creation, data-backed campaign adjustments, and cross-functional teamwork. Ready to contribute to marketing operations or entry-level campaign roles.',
      contact: {
        phone: '123 456 7890',
        email: 'zija.yaseen@email.com',
        address: '123 Anywhere St. Any City',
      },
      experience: [
        {
          id: '1',
          company: 'Borcelle',
          title: 'Customer Support & Marketing Assistant',
          start: '2021',
          end: '2022',
          bullets: [
            'Managed customer inquiries and improved response consistency by creating reusable reply templates and a simple FAQ knowledge base.',
            'Collaborated with the marketing team to collect customer feedback that informed messaging changes and improved campaign relevance.',
            'Prepared weekly reports using spreadsheets to track common issues and customer sentiment for product and marketing teams.',
          ],
        },
        {
          id: '2',
          company: 'City University — Campus Marketing Project',
          title: 'Marketing Team Lead',
          start: '2022',
          end: '2023',
          bullets: [
            'Led a four-member team to plan and run a campus product awareness campaign, increasing event sign-ups by 30% through targeted social posts and on-campus activations.',
            'Designed promotional creatives using Canva, scheduled posts, tracked engagement metrics, and iterated messaging to improve CTR.',
          ],
        },
      ],
      education: [
        { years: '2017 - 2021', school: 'Borcelle School', details: 'High School Diploma' },
        { years: '2023 - Present', school: 'City University', details: 'BBA (in progress)' },
      ],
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
    const node = document.getElementById('bw-resume-root');
    if (!node) return alert('Resume element not found');

    try {
      const dataUrl = await toSvg(node, { cacheBust: true });
      const link = document.createElement('a');
      link.download = 'zija-resume-5.svg';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('SVG export failed', err);
      alert('SVG export failed — check console');
    }
  };

  return (
    <div className="flex flex-col items-center py-8 px-4 bg-gray-50">
      <div
        id="bw-resume-root"
        className="w-[794px] bg-white text-gray-900 font-sans shadow print:shadow-none"
        style={{ boxSizing: 'border-box' }}
      >
        {/* Top header: name, title and contact */}
        <div className="px-12 pt-12">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-800">{d.name}</h1>
          <div className="mt-2 text-xl font-semibold text-gray-700">{d.title}</div>
          <div className="mt-2 text-sm text-gray-600">{d.contact?.address} | {d.contact?.email} | {d.contact?.phone}</div>
        </div>

        {/* Section pill helper */}
        <div className="px-12 pt-6">
          <div className="bg-gray-200 rounded-full px-4 py-2 w-full max-w-none inline-block">
            <span className="italic font-semibold text-gray-700 text-sm">SUMMARY</span>
          </div>
          <p className="mt-4 text-sm text-gray-700 leading-relaxed">{d.profile}</p>
        </div>

        {/* Technical skills pill */}
        <div className="px-12 pt-6">
          <div className="bg-gray-200 rounded-full px-4 py-2 inline-block">
            <span className="italic font-semibold text-gray-700 text-sm">TECHNICAL SKILLS</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-4 text-sm text-gray-700">
            {d.skills?.map((s, i) => (
              <div key={i}>{s}</div>
            ))}
          </div>
        </div>

        {/* Experience pill */}
        <div className="px-12 pt-8">
          <div className="bg-gray-200 rounded-full px-4 py-2 inline-block">
            <span className="italic font-semibold text-gray-700 text-sm">PROFESSIONAL EXPERIENCE</span>
          </div>

          <div className="mt-6 space-y-6">
            {d.experience?.map((exp) => (
              <div key={exp.id} className="flex justify-between items-start">
                <div className="max-w-[85%]">
                  <div className="font-semibold text-gray-800">{exp.company}</div>
                  <div className="text-sm font-semibold text-gray-700 mt-1">{exp.title}</div>
                  {exp.bullets && (
                    <ul className="mt-2 list-disc list-inside text-sm text-gray-700 space-y-1">
                      {exp.bullets.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="text-sm text-gray-600 font-semibold">{exp.start} - {exp.end}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Education pill */}
        <div className="px-12 pt-8">
          <div className="bg-gray-200 rounded-full px-4 py-2 inline-block">
            <span className="italic font-semibold text-gray-700 text-sm">EDUCATION</span>
          </div>

          <div className="mt-4 space-y-4 text-sm text-gray-700">
            {d.education?.map((ed, i) => (
              <div key={i} className="flex justify-between items-start">
                <div>
                  <div className="font-semibold text-gray-800">{ed.school}</div>
                  {ed.details && <div className="text-sm text-gray-700">{ed.details}</div>}
                </div>
                <div className="text-sm text-gray-600">{ed.years}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Additional Information pill */}
        <div className="px-12 pt-8 pb-12">
          <div className="bg-gray-200 rounded-full px-4 py-2 inline-block">
            <span className="italic font-semibold text-gray-700 text-sm">ADDITIONAL INFORMATION</span>
          </div>

          <ul className="mt-4 text-sm text-gray-700 list-disc list-inside space-y-2">
            <li><strong>Languages:</strong> {d.languages?.join(', ')}</li>
          </ul>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={handleDownloadSvg}
          className="bg-gray-800 hover:bg-gray-900 text-white font-semibold py-2 px-6 rounded shadow"
        >
          Download as SVG
        </button>
      </div>
    </div>
  );
}
