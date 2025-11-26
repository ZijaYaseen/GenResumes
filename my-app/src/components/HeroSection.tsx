'use client';

import Image from 'next/image';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

const resumeImages = [
  '/templates/zija-resume-1.svg',
  '/templates/zija-resume-2.svg',
  '/templates/zija-resume-3.svg',
  '/templates/zija-resume-4.svg',
  '/templates/zija-resume-5.svg',
];

const HeroSection: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  // Auto slide every 2 seconds (keeps swapping)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % resumeImages.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // detect mobile (responsive) - adjust breakpoint if you want
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)'); // change 768px if you prefer smaller/bigger mobile breakpoint
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);

    // modern + fallback
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);

    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, []);

  // Utility to compute visual position
  const computeVisual = (i: number) => {
    const n = resumeImages.length;
    // relative index in range 0..n-1 where 0 is current
    const rel = (i - currentIndex + n) % n;

    // amount to reduce width/height on mobile
    const reducePx = isMobile ? 100 : 0;

    // helper to safely subtract but keep a sensible min
    const sub = (v: number) => Math.max(120, v - reducePx);

    // center (current)
    if (rel === 0) {
      return {
        transform: 'translateX(0px) scale(1)',
        zIndex: 30,
        opacity: 1,
        width: sub(360),
        height: sub(500),
      };
    }
    // immediate next (peek on right)
    if (rel === 1) {
      return {
        transform: 'translateX(120px) scale(0.95)',
        zIndex: 20,
        opacity: 0.95,
        width: sub(300),
        height: sub(460),
      };
    }
    // immediate prev (peek on left)
    if (rel === n - 1) {
      return {
        transform: 'translateX(-120px) scale(0.95)',
        zIndex: 20,
        opacity: 0.95,
        width: sub(300),
        height: sub(460),
      };
    }
    // all others: hide behind
    return {
      transform: 'translateY(20px) scale(0.9)',
      zIndex: 10,
      opacity: 0,
      width: sub(260),
      height: sub(420),
    };
  };

  return (
    <section className="relative overflow-hidden bg-purple-50 md:mt-[70px] mt-[30px]">
      <div
        aria-hidden="true"
        className="absolute top-0 right-0 z-0 pointer-events-none 
               w-40 h-40 md:w-52 md:h-52 transform rotate-180 -translate-y-9 translate-x-4
               bg-no-repeat bg-right"
        style={{ backgroundImage: "url('/backgraound-curve.png')", backgroundSize: 'contain' }}
      />

      <div className="relative z-10 max-w-7xl mx-auto md:px-6 px-2 py-14 grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl font-body md:text-6xl font-bold text-gray-800 md:text-left text-center">
            Build Your Dream Career with a{' '}
            <span className="text-purple-900">Stunning Resume</span>
          </h1>

          <p className="text-gray-600 text-lg max-w-xl text-center md:text-left">
            Create a professional resume in minutes. Choose a modern template,
            add your experience and skills, and download a polished PDF optimized
            for applicant tracking systems. Get helpful tips, sample phrases,
            and layout suggestions tailored to your field.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center md:justify-start">
            <Link
              href="/build-resume/guides"
              aria-label="Create your resume"
              className="inline-block bg-purple-900 text-white text-center px-6  py-3 rounded-lg text-lg shadow
                         transform transition-all duration-200 hover:scale-105 hover:bg-purple-800 hover:shadow-lg
                         focus:outline-none focus:ring-2 focus:ring-purple-300"
            >
              Create My Free Resume
            </Link>

            <Link
              href="/build-resume"
              aria-label="View resume writing guidelines"
              className="inline-block border border-purple-900 text-purple-900 hover:bg-purple-900 hover:text-white
                         md:px-5 px-2 py-3 rounded-lg text-lg text-center transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-purple-200"
            >
              View Guidelines
            </Link>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center">
          <div
            className="
              relative
              w-full
              max-w-[420px]
              h-[430px]
              sm:h-[340px]
              md:h-[450px]
              flex items-center justify-center
            "
          >
            {resumeImages.map((src, idx) => {
              const visual = computeVisual(idx);

              return (
                <div
                  key={src}
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-in-out"
                  style={{
                    width: visual.width,
                    height: visual.height,
                    zIndex: visual.zIndex,
                    opacity: visual.opacity,
                    transform: `${visual.transform} translateY(-0px)`,
                    pointerEvents: visual.opacity > 0 ? 'auto' : 'none',
                  }}
                >
                  <div className="w-full h-full bg-white overflow-hidden shadow-md">
                    <Image
                      src={src}
                      alt={`Resume ${idx + 1}`}
                      width={1200}
                      height={1600}
                      sizes="(max-width: 768px) 90vw, 360px"
                      style={{
                        width: '100%',
                        height: 'auto',
                        objectPosition: 'top',
                      }}
                      priority={idx === currentIndex}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
