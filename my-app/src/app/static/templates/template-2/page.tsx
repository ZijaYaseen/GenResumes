// src/templates/student/index.tsx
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
  skills?: string[]; // general skills
  languages?: string[];
};

export default function StudentTemplate({ data }: { data?: ResumeData }) {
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
        {
          id: '3',
          company: 'Local Startup (Freelance)',
          title: 'Marketing Intern',
          range: '2024',
          bullets: [
            'Assisted with social media scheduling, basic ad setup, and performance tracking using spreadsheets and simple analytics.',
            'Supported a short email campaign that achieved a 12 percent open rate and provided recommendations for subject line testing.',
            'Produced weekly performance summaries and recommended optimizations to increase reach and engagement.',
          ],
        },
      ],
      education: [
        { years: '2017 to 2021', school: 'Borcelle School', details: 'High School Diploma' },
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
    const node = document.getElementById('resume-svg-root');
    if (!node) return alert('Resume element not found.');

    try {
      const dataUrl = await toSvg(node, { cacheBust: true });
      const link = document.createElement('a');
      link.download = `zija-resume-2.svg`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('SVG download failed', err);
      alert('SVG download failed — check console for details.');
    }
  };

  return (
    <div className="flex flex-col items-center py-8 px-4">
      <div
        id="resume-svg-root"
        className="w-[794px] bg-white text-gray-800 font-sans shadow-lg print:shadow-none"
        style={{ boxSizing: 'border-box' }}
      >
        {/* header */}
        <header className="bg-gray-100 py-10 text-center">
          <div className="max-w-[720px] mx-auto">
            <h1 className="text-4xl font-extrabold tracking-wide text-gray-800">{d.name}</h1>
            <div className="mt-2 text-lg text-gray-700">{d.title}</div>
          </div>
        </header>

        {/* body */}
        <div className="flex">
          {/* left column */}
          <aside className="w-1/3 bg-gray-50 p-8 border-r border-gray-200">
            <section className="mb-6">
              <h3 className="text-sm font-bold text-gray-700 tracking-wider mb-3">PROFILE</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{d.profile}</p>
            </section>

            <div className="my-6 flex justify-center">
              <div className="h-0.5 w-32 bg-gray-300 rounded" />
            </div>

            <section className="mb-6">
              <h3 className="text-sm font-bold text-gray-700 tracking-wider mb-3">CONTACT</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>
                  <strong>Phone:</strong> <span>{d.contact?.phone}</span>
                </li>
                <li>
                  <strong>Email:</strong> <span>{d.contact?.email}</span>
                </li>
                <li>
                  <strong>Address:</strong> <span>{d.contact?.address}</span>
                </li>
              </ul>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-bold text-gray-700 tracking-wider mb-3">EDUCATION</h3>
              <div className="text-sm text-gray-700 space-y-4">
                {d.education?.map((ed, i) => (
                  <div key={i}>
                    <div className="font-semibold">{ed.school}</div>
                    <div className="italic text-gray-600">{ed.years}</div>
                    <div className="mt-1 text-gray-600">{ed.details}</div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-6">
              <h3 className="text-sm font-bold text-gray-700 tracking-wider mb-3">SKILLS</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                {d.skills?.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-sm font-bold text-gray-700 tracking-wider mb-3">LANGUAGES</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                {d.languages?.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </section>
          </aside>

          {/* right column */}
          <main className="w-2/3 p-8">
            {/* Work Experience */}
            <section className="mb-8">
              <h2 className="flex items-center gap-3 text-gray-700 font-semibold tracking-wide mb-4">
                <span className="w-3 h-3 bg-gray-700 inline-block rotate-45" />
                WORK EXPERIENCE
              </h2>

              <div className="space-y-6">
                {d.experience?.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-semibold text-gray-800">{exp.company}</div>
                        <div className="text-sm text-gray-700 mt-1">{exp.title}</div>
                        {exp.bullets && exp.bullets.length > 0 && (
                          <ul className="list-disc list-inside mt-2 text-sm text-gray-600 space-y-1">
                            {exp.bullets.map((b, i) => (
                              <li key={i}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="text-sm text-gray-500">{exp.range}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Certifications, Projects and Volunteer sections removed to keep the template professional */}

          </main>
        </div>
      </div>

      {/* Download button */}
      <div className="mt-6">
        <button
          onClick={handleDownloadSvg}
          className="bg-gray-800 hover:bg-gray-900 text-white font-semibold py-2 px-5 rounded shadow"
        >
          Download as SVG
        </button>
      </div>
    </div>
  );
}
