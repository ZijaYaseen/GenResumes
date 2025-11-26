// WhyChooseSection.tsx
// Place this file in `components/WhyChooseSection.tsx` (Next 16 app dir, TypeScript)

'use client';

import React from 'react';
import { FaSearchengin } from "react-icons/fa6";
import { BsPaletteFill } from "react-icons/bs";
import { HiLightBulb } from "react-icons/hi";
import { FaCloudDownloadAlt } from "react-icons/fa";

type Feature = {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
};

const FEATURES: Feature[] = [
  {
    id: 'ai-opt',
    title: 'AI-Powered Optimization',
    description: 'Pass Applicant Tracking Systems with smart keyword suggestions',
    icon: (
      <FaSearchengin size={28}/>
    ),
  },
  {
    id: 'custom',
    title: 'Customizable Templates',
    description: 'Tailor every design element to match your personal brand',
    icon: (
      <BsPaletteFill size={28}/>
    ),
  },
  {
    id: 'tips',
    title: 'Expert Content Tips',
    description: "Overcome writer's block with intelligent, contextual writing prompts",
    icon: (
      <HiLightBulb size={28}/>
    
    ),
  },
  {
    id: 'cloud',
    title: 'Cloud Storage & Access',
    description: 'Securely save and edit your resumes anytime, anywhere, on any device',
    icon: (
      <FaCloudDownloadAlt size={28}/>
    ),
  },
];

export default function WhyChooseSection() {
  return (
    <section className="w-full flex justify-center px-6 py-16">
      <div className="max-w-6xl w-full">
        <div className="text-center mb-10 px-2">
          <h2 className="font-body font-semibold text-3xl sm:text-4xl md:text-5xl leading-tight text-darkPurple">
            Why Choose Us?
          </h2>
          <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-300">
            Unlock your potential with our powerful, AI-driven features
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8">
          {FEATURES.map((f) => (
            <article
              key={f.id}
              className="flex flex-row gap-4 items-start bg-white rounded-2xl md:p-6 p-2 shadow-card transition-transform hover:-translate-y-1"
            >
              <div className="shrink-0 flex items-center justify-center w-14 h-14 rounded-lg bg-lightPurple text-darkPurple">
                {f.icon}
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-semibold text-darkPurple">{f.title}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{f.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

