// app/components/ThreeStepsSection.tsx
'use client';

import Link from 'next/link';

export default function ThreeStepsSection() {
  return (
    <section className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-6">
        {/* Intro */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <p className="font-body text-sm text-darkPurple/80 uppercase tracking-wider">Your Path to a Professional Resume</p>
          <h2 className="font-body font-semibold text-3xl md:text-5xl text-darkPurple mt-3 leading-tight">
            It’s as Easy as <span className="text-darkPurple/95">3 Simple Steps!</span>
          </h2>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-8">
          {/* Card 1 */}
          <article className="bg-white rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow duration-200 border border-white/60">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-lg border border-darkPurple/10 flex items-center justify-center bg-white">
                {/* icon: stack of pages */}
                <svg className="w-8 h-8 text-darkPurple" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M3 6h13v12H3z" />
                  <path d="M7 2h13v12H7z" transform="translate(0 2)" />
                  <rect x="16" y="16" width="5" height="5" rx="1" />
                </svg>
              </div>

              <div className="flex-1">
                <h3 className="font-heading text-lg text-darkPurple font-semibold">1. Choose a Template</h3>
                <p className="font-body text-sm text-gray-600 mt-2">Select from our diverse library of ATS-friendly designs.</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end">
              <button aria-label="Choose Template" className="text-darkPurple hover:text-darkPurple/80">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </article>

          {/* Card 2 */}
          <article className="bg-white rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow duration-200 border border-white/60">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-lg border border-darkPurple/10 flex items-center justify-center bg-white">
                {/* icon: edit/pencil on paper */}
                <svg className="w-8 h-8 text-darkPurple" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5l4 4L8 20l-4 0 0-4L16.5 3.5z" />
                </svg>
              </div>

              <div className="flex-1">
                <h3 className="font-heading text-lg text-darkPurple font-semibold">2. Fill In Your Info</h3>
                <p className="font-body text-sm text-gray-600 mt-2">Our guided builder makes adding experience, skills and education simple.</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end">
              <button aria-label="Fill Info" className="text-darkPurple hover:text-darkPurple/80">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </article>

          {/* Card 3 */}
          <article className="bg-white rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-xl transition-shadow duration-200 border border-white/60">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-lg border border-darkPurple/10 flex items-center justify-center bg-white">
                {/* icon: download */}
                <svg className="w-8 h-8 text-darkPurple" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <path d="M7 10l5 5 5-5" />
                  <path d="M12 15V3" />
                </svg>
              </div>

              <div className="flex-1">
                <h3 className="font-heading text-lg text-darkPurple font-semibold">3. Download & Apply</h3>
                <p className="font-body text-sm text-gray-600 mt-2">Instantly get your resume PDF and start applying with confidence.</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end">
              <button aria-label="Download Resume" className="text-darkPurple hover:text-darkPurple/80">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14" />
                  <path d="M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </article>
        </div>

        {/* CTA */}
        <div className="mt-10 flex justify-center">
          <Link
            href="/build-resume/guides"
            className="inline-flex items-center justify-center px-8 py-3 rounded-full text-white font-medium bg-linear-to-b bg-darkPurple  shadow-lg hover:opacity-95 transition"
            aria-label="Start my free resume"
          >
            Start My Free Resume
          </Link>
        </div>
      </div>
    </section>
  );
}
