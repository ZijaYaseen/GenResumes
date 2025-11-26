// components/TemplateSection.tsx
// Next 16 app dir, TypeScript
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { FaSearchengin } from 'react-icons/fa6';

type Template = {
  id: string;
  title: string;
  image?: string;
};

const TEMPLATES: Template[] = [
  { id: 'modern', title: 'Modern Pro', image: '/templates/zija-resume-1.svg' },
  { id: 'classic', title: 'Classic', image: '/templates/zija-resume-2.svg' },
  { id: 'executive', title: 'Executive', image: '/templates/zija-resume-3.svg' },
  { id: 'creative', title: 'Creative', image: '/templates/zija-resume-5.svg' },
];

export default function TemplateSection() {
  return (
    <section className="w-full flex justify-center md:px-6 px-2 py-16 bg-purple-50">
      <div>
        {/* Heading */}
        <header className="text-center mb-8">
          <h2 className="font-body font-semibold text-3xl sm:text-4xl md:text-5xl leading-tight text-darkPurple">
            Explore Our Stunning, AI-Optimized Templates
          </h2>
          <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-300">
            Browse a hand-picked collection, modern, ATS-friendly designs to kickstart your career
          </p>
        </header>

        {/* Template previews */}
        <div className="grid grid-cols-2 lg:grid-cols-4 md:gap-4 gap-2 items-end justify-items-center mb-8 max-w-6xl mx-auto">
          {TEMPLATES.map((t) => (
            <article
              key={t.id}
              className="transform hover:-translate-y-1 transition-all duration-200"
            >
              {/* preview box: fixed height + overflow-hidden so bottom gets cropped */}
              <div className="w-full md:h-92 h-56 bg-white flex items-start justify-center overflow-hidden shadow-sm">
                {t.image ? (
                  <Image
                    src={t.image}
                    alt={`${t.title} preview`}
                    // intrinsic dims for optimization — actual rendering controlled by style below
                    width={900}
                    height={1200}
                    sizes="(max-width: 768px) 90vw, 240px"
                    style={{
                      width: '100%',        // always fill the preview width
                      height: 'auto',       // keep aspect ratio
                      objectPosition: 'top' // show top part of the image
                    }}
                    priority={false}
                  />
                ) : (
                  <div className="text-sm text-gray-500 p-4">Preview</div>
                )}
              </div>

              <h3 className="mt-3 text-center text-sm font-medium">{t.title}</h3>
            </article>
          ))}
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/build-resume/select-template"
            className="inline-flex items-center justify-center min-w-[220px] px-6 py-3 rounded-md shadow-sm font-medium transition-all duration-200 bg-linear-to-r from-darkPurple to-[#3b1f79] text-white"
            aria-label="Browse all templates"
          >
            Browse All Templates
          </Link>

          <Link href={"/build-resume/guides"}
            className="inline-flex items-center justify-center min-w-[220px] px-6 py-3 rounded-md border-2 border-darkPurple font-medium transition-all duration-200 hover:shadow-md"
            aria-label="Get AI template match"
          >
            <span className="mr-2">Get AI Template Match!</span>
            <FaSearchengin size={20} />
          </Link>
        </div>
      </div>
    </section>
  );
}
