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
  contact?: { phone?: string; email?: string; address?: string };
  experience?: ExperienceItem[];
  education?: EducationItem[];
  skills?: string[];
  languages?: string[];
};

export default function ResumeCanva({ data }: { data?: ResumeData }) {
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
          range: '2021',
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
          range: '2022',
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
    const node = document.getElementById('resume-canva-root');
    if (!node) return;
    try {
      const dataUrl = await toSvg(node, { cacheBust: true });
      const link = document.createElement('a');
      link.download = 'zija-resume-3.svg';
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('SVG download failed', err);
      alert('SVG download failed — see console for details.');
    }
  };

  return (
    <div className="flex flex-col items-center py-8 px-4">
      <div
        id="resume-canva-root"
        className="w-[794px] bg-white text-slate-900 font-sans shadow-lg print:shadow-none"
        style={{ boxSizing: 'border-box' }}
      >
        {/* Header similar to the Canva template */}
        <header className="bg-[#2f4758] text-white py-8 rounded-t-md">
          <div className="max-w-[720px] mx-auto text-center">
            <h1 className="text-4xl tracking-wider font-extrabold uppercase" style={{ letterSpacing: '1px' }}>
              {d.name}
            </h1>
            <div className="mt-2 text-lg text-slate-200">{d.title}</div>
          </div>
        </header>

        <div className="flex">
          {/* Left column */}
          <aside className="w-1/3 bg-white p-8 border-r border-slate-200">
            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-3 tracking-wider">CONTACT</h3>
              <div className="text-sm text-slate-700 space-y-2">
                <div>
                  <strong>Phone:</strong> <span>{d.contact?.phone}</span>
                </div>
                <div>
                  <strong>Email:</strong> <span>{d.contact?.email}</span>
                </div>
                <div>
                  <strong>Address:</strong> <span>{d.contact?.address}</span>
                </div>
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-3 tracking-wider">EDUCATION</h3>
              <div className="text-sm text-slate-700 space-y-4">
                {d.education?.map((ed, i) => (
                  <div key={i}>
                    <div className="font-semibold">{ed.years}</div>
                    <div className="font-bold">{ed.school}</div>
                    <div className="mt-1 text-gray-600 text-sm">{ed.details}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-semibold text-slate-700 mb-3 tracking-wider">SKILLS</h3>
              <ul className="text-sm text-slate-700 space-y-1 list-disc list-inside">
                {d.skills?.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-semibold text-slate-700 mb-3 tracking-wider">LANGUAGES</h3>
              <ul className="text-sm text-slate-700 space-y-1">
                {d.languages?.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </section>
          </aside>

          {/* Right column */}
          <main className="w-2/3 p-8">
            <div>
              <h4 className="text-sm font-semibold text-slate-700 tracking-wider">PROFILE</h4>
              <p className="mt-2 text-sm text-slate-700">{d.profile}</p>
            </div>

            <div className="my-6 border-t border-slate-200" />

            <section>
              <h3 className="text-sm font-semibold text-slate-700 tracking-wider mb-4">WORK EXPERIENCE</h3>
              <div className="space-y-6">
                {d.experience?.map((exp) => (
                  <div key={exp.id} className="flex justify-between items-start">
                    <div className="max-w-[68%]">
                      <div className="font-semibold text-slate-800">{exp.company}</div>
                      <div className="text-sm text-slate-700 font-medium">{exp.title}</div>

                      {exp.bullets && exp.bullets.length > 0 && (
                        <ul className="list-disc list-inside mt-2 text-sm text-slate-700 space-y-1">
                          {exp.bullets.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="text-sm text-slate-500">{exp.range}</div>
                  </div>
                ))}
              </div>
            </section>
          </main>
        </div>

        <div className="h-8" />
      </div>

      <div className="mt-6">
        <button
          onClick={handleDownloadSvg}
          className="bg-[#2f4758] hover:bg-[#253845] text-white font-semibold py-2 px-6 rounded shadow"
        >
          Download as SVG
        </button>
      </div>
    </div>
  );
}
