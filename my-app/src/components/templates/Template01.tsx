// === Template01.tsx ===

'use client';
import useResumeData, { ResumeData as HookResumeData } from '@/src/hooks/useResumeData';

type ExperienceItem = {
  id?: string;
  company?: string;
  title?: string;
  startMonth?: string;
  startYear?: string;
  endMonth?: string;
  endYear?: string;
  currentlyWorking?: boolean;
  bullets?: string[];
};

type EducationItemUnion = {
  years?: string;
  school?: string;
  details?: string;
  schoolName?: string;
  // schoolLocation intentionally omitted from display per request
  degree?: string; // normalized single degree string (we write this in the editor)
  otherDegree?: string;
  fieldOfStudy?: string;
  startYear?: string;
  endYear?: string;
  currentlyStudying?: boolean;
  from?: string;
  to?: string;
};

export type ResumeData = {
  name?: string;
  summary?: string;
  contact?: {
    name?: string;
    surname?: string;
    fullName?: string;
    title?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    country?: string;
  };
  experience?: ExperienceItem[];
  education?: EducationItemUnion[];
  skills?: string[];
  // typed languages: name required, level optional
  languages?: Array<{ name: string; level?: string }>;
};

export default function Template01({ data }: { data?: HookResumeData | ResumeData }) {
  const hook = useResumeData();
  const d: ResumeData = (data as ResumeData) ?? hook.data ?? {};

  const renderOrDash = (val?: string) => (val && val.trim() ? val : '—');

  const name =
    d.contact?.fullName ||
    `${d.contact?.name || ''} ${d.contact?.surname || ''}`.trim() ||
    d.name ||
    'Your Name';

  return (
    <div className="flex flex-col items-center">
      <div id="resume" className="bg-white text-gray-800 font-sans shadow-lg print:shadow-none">
        <header className="bg-slate-900 text-white py-8">
          <div className="max-w-full mx-auto text-center">
            <h1 className="text-4xl tracking-wider font-extrabold">{renderOrDash(name)}</h1>
            <div className="mt-2 text-lg text-slate-100">{renderOrDash(d.contact?.title)}</div>
          </div>
        </header>

        <div className="flex flex-row">
          <aside className="w-1/3 bg-white p-8 border-b-0 border-r border-slate-200">
            <section className="mb-6">
              <h3 className="text-gray-700 font-bold text-lg mb-3">CONTACT</h3>
              <ul className="text-sm text-slate-700 space-y-2">
                <li><strong>Phone:</strong> <span>{renderOrDash(d.contact?.phone)}</span></li>
                <li><strong>Email:</strong> <span>{renderOrDash(d.contact?.email)}</span></li>
                <li><strong>Address:</strong> <span>{renderOrDash(d.contact?.address)}</span></li>
              </ul>
            </section>

            <section className="mb-6">
              <h3 className="text-gray-700 font-bold text-lg mb-3">EDUCATION</h3>
              <div className="text-sm text-slate-700 space-y-4">
                {d.education?.length ? (
                  d.education.map((ed, idx) => {
                    const years =
                      (ed.from && ed.from.trim()) ||
                      (ed.startYear
                        ? (ed.currentlyStudying ? `${ed.startYear} - Present` : (ed.endYear ? `${ed.startYear} - ${ed.endYear}` : ed.startYear))
                        : (ed.years ?? ''));

                    const school = (ed as any).schoolName ?? (ed as any).school ?? '';

                    // degree: we store a normalized `degree` in editor. fallback to otherDegree if present
                    const degreeDisplay = ed.degree && ed.degree.trim() ? ed.degree : (ed.otherDegree ?? '');

                    const detailsParts = [
                      degreeDisplay,
                      (ed as any).fieldOfStudy,
                      (ed as any).details,
                    ].filter(Boolean);
                    const details = detailsParts.join(' • ');

                    return (
                      <div key={idx}>
                        <div className="font-semibold">{years || ''}</div>
                        <div className="font-bold">{school || ''}</div>
                        <div className="mt-1 text-gray-600 text-sm">{details || ''}</div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-sm text-gray-500">No education added yet.</div>
                )}
              </div>
            </section>

            {/* SKILLS */}
            <section className="mb-6">
              <h3 className="text-gray-700 font-bold text-lg mb-3">SKILLS</h3>
              {d.skills?.length ? (
                <ul className="list-disc list-inside text-sm text-slate-700 space-y-1">{d.skills.map((s, i) => <li key={i}>{s}</li>)}</ul>
              ) : (<div className="text-sm text-gray-500">No skills added yet.</div>)}
            </section>

            {/* LANGUAGES - show name and optional level */}
            <section>
              <h3 className="text-gray-700 font-bold text-lg mb-3">LANGUAGES</h3>
              {d.languages?.length ? (
                <ul className="text-sm text-slate-700 space-y-1">
                  {d.languages.map((l, i) => (
                    <li key={i}>
                      {l?.name || '—'}
                      {l?.level ? <span className="text-sm text-slate-500"> — {l.level}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm text-gray-500">No languages added yet.</div>
              )}
            </section>
          </aside>

          <main className="w-full md:w-2/3 p-8">
            <div>
              <h4 className="text-gray-700 font-bold text-lg">PROFILE</h4>
              <p className="mt-2 text-sm text-slate-700 pr-2">{d.summary}</p>
            </div>

            <hr className="my-6 border-slate-200" />

            <section>
              <h3 className="text-gray-700 font-bold text-lg mb-4">WORK EXPERIENCE</h3>
              <div className="space-y-6">
                {d.experience?.length ? (
                  d.experience.map((exp) => (
                    <div key={exp.id+"1"} className="flex justify-between items-start">
                      <div className="max-w-full">
                        <div className='flex justify-between'>
                          <div className="font-semibold text-slate-800">{exp.company ?? ''}</div>
                          <div className="text-sm text-slate-500 text-right px-10">
                            {exp.startMonth && exp.startYear ? (
                              <>
                                {exp.startMonth}/{exp.startYear}{' - '}
                                {exp.currentlyWorking ? 'Present' : exp.endMonth && exp.endYear ? `${exp.endMonth}/${exp.endYear}` : ''}
                              </>
                            ) : '—'}
                          </div>
                        </div>

                        <div className="text-sm text-slate-700 font-medium">{exp.title ?? ""}</div>

                        {exp.bullets?.length ? (
                          <ul className="list-disc list-inside mt-2 text-sm text-slate-700 space-y-1">
                            {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                          </ul>
                        ) : null}
                      </div>
                    </div>
                  ))
                ) : (<div className="text-sm text-gray-500">No work experience added yet.</div>)}
              </div>
            </section>
          </main>
        </div>

        <div className="h-8" />
      </div>
    </div>
  );
}
