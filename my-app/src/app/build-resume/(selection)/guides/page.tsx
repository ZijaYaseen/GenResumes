'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FiChevronRight } from 'react-icons/fi';
import { RiCheckLine } from 'react-icons/ri';
import React from 'react';

const STORAGE_KEY = 'resume:onboard';

export default function BuildResumePage() {
  const router = useRouter();

  // Start button: if any onboard data exists -> go to select-template,
  // otherwise go to experience step.
  function handleStart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw && raw.trim().length > 0) {
        // some onboard data exists (even if incomplete) -> skip to template selection
        router.push('/build-resume/select-template');
      } else {
        // no onboard data -> begin onboarding
        router.push('/build-resume/experience-level');
      }
    } catch (err) {
      // safe fallback
      router.push('/build-resume/experience-level');
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-white md:p-6 pt-[50px]">
      <div className="w-full max-w-6xl py-8 px-4" aria-labelledby="build-resume-head">
        <div className="relative rounded-2xl bg-white overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" aria-hidden>
            <div className="hidden md:block absolute -left-32 -top-24 w-72 h-72" />
          </div>

          <div className="md:p-10 lg:p-12">
            <div className="w-full flex justify-center md:mb-4 mb-2">
              <div className="text-xs sm:text-sm text-darkPurple font-medium inline-flex items-center gap-3">
                <span id="build-resume-head">Step 1 of 3: Get Started</span>
              </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <div className="flex-1">
                <div className="flex flex-col gap-6">
                  <div>
                    <h1 className="font-body font-semibold text-2xl sm:text-4xl md:text-5xl text-darkPurple leading-tight">
                      Build Your Professional Resume in Minutes
                    </h1>
                    <p className="mt-3 text-gray-600 max-w-xl">
                      Quick, focused workflow. Answer a few questions and we’ll recommend the best template
                      and pre-fill helpful examples for you.
                    </p>
                  </div>

                  <div className="mt-1 grid gap-4">
                    <Step
                      num="1"
                      title="Choose a Template"
                      desc="Pick a clean, ATS-friendly layout we suggest for your experience."
                    />
                    <Step
                      num="2"
                      title="Fill In Your Info"
                      desc="Use our smart tips and examples to write strong bullets and keywords."
                    />
                    <Step
                      num="3"
                      title="Download & Apply"
                      desc="Export a print-ready PDF and apply with confidence."
                    />
                  </div>

                  <div className="mt-4 flex items-center md:gap-4 gap-2">
                    <button
                      onClick={handleStart}
                      className="inline-flex items-center gap-3 md:px-6 px-3 cursor-pointer py-3 rounded-full bg-linear-to-r from-darkPurple to-[#3b1f79] text-white font-semibold shadow-lg hover:scale-[1.01] transition-transform focus:outline-none focus-visible:ring-4 focus-visible:ring-[rgba(86,46,150,0.16)]"
                      aria-label="Start building my resume"
                    >
                      Build My Resume
                    </button>

                    <button
                      onClick={() => router.push('/build-resume/select-template')}
                      className="inline-flex cursor-pointer items-center gap-2 text-sm text-darkPurple underline hover:opacity-90"
                    >
                      Browse Templates
                      <FiChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-6 grid gap-6">
                    <div>
                      <h4 className="text-lg font-semibold text-darkPurple">Guidelines for Success</h4>
                      <ul className="mt-2 text-sm text-gray-600 space-y-1">
                        <li className="flex items-start gap-2">
                          <RiCheckLine className="text-darkPurple mt-0.5" />
                          Use keywords from the job description and clear headings.
                        </li>
                        <li className="flex items-start gap-2">
                          <RiCheckLine className="text-darkPurple mt-0.5" />
                          Keep it concise. 1 page is ideal for most early-career roles.
                        </li>
                        <li className="flex items-start gap-2">
                          <RiCheckLine className="text-darkPurple mt-0.5" />
                          Proofread and export as PDF for consistent formatting.
                        </li>
                      </ul>
                    </div>

                    <div>
                      <div className="text-xs text-gray-500 mb-2">Our customers work at:</div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center">
                        <TrustLogo name="Amazon" />
                        <TrustLogo name="Microsoft" />
                        <TrustLogo name="Meta" />
                        <TrustLogo name="Stripe" />
                      </div>
                      <div className="ml-auto text-sm text-gray-600 mt-5">Join 500,000+ happy job seekers!</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="shrink-0 flex items-center justify-center w-full lg:w-auto">
                <div className="w-full max-w-[520px]">
                  <Image
                    src="/resume-build.png"
                    alt="resume mockup"
                    width={720}
                    height={720}
                    className="object-contain select-none w-full sm:h-[420px]"
                    priority
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div> 
    </main>
  );
}

/* ---------- small sub-components ---------- */

function Step({ num, title, desc }: { num: string; title: string; desc: string }) {
  return (
    <div className="flex gap-4 items-center">
      <div className="shrink-0">
        <div className="w-12 h-12 rounded-lg bg-linear-to-br from-lightPurple to-white/40 flex items-center justify-center text-darkPurple font-bold text-lg shadow-sm ring-1 ring-white/60">
          {num}
        </div>
      </div>
      <div className="min-w-0">
        <div className="text-lg font-semibold text-darkPurple">{title}</div>
        <div className="mt-1 text-sm text-gray-600">{desc}</div>
      </div>
    </div>
  );
}

function TrustLogo({ name }: { name: string }) {
  const logos: Record<string, string> = {
    Amazon: "/logos/amazon.png",
    Microsoft: "/logos/microsoft.png",
    Meta: "/logos/meta.png",
    Stripe: "/logos/stripe.png",
  };

  const src = logos[name];

  return (
    <div className="group relative w-full max-w-[140px] flex flex-col items-center text-center">
      {/* Circular logo container with subtle border + shadow */}
      <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center overflow-hidden shadow-sm border border-gray-100 transition-transform transform group-hover:scale-105">
        {src ? (
          <Image
            src={src}
            alt={`${name} logo`}
            width={56}
            height={56}
            className="object-contain w-12 h-12 rounded-full"
            unoptimized={false}
          />
        ) : (
          <div className="w-10 h-10 bg-violet-100 text-violet-700 font-semibold flex items-center justify-center rounded-full">
            {name.charAt(0)}
          </div>
        )}
      </div>

      {/* Label shown on sm+ screens. On very small screens it's hidden to keep UI compact. */}
      <div className="mt-2 text-sm font-medium text-gray-700">{name}</div>

      {/* Accessible tooltip that appears on hover/focus for all screen sizes */}
      <div className="absolute bottom-full mb-3 left-1/2 transform -translate-x-1/2 opacity-0 pointer-events-none group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
        <div className="px-3 py-1 rounded-md bg-gray-800 text-xs text-white shadow">{name}</div>
      </div>
    </div>
  );
}
